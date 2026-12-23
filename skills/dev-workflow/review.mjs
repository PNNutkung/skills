// The review record of the step review (ADR 0034): parse RUN/review.json and decide what still needs a review. Pure: branch.mjs reads git, io.mjs the files.
// commits = [{ sha, parents, files }], oldest first: only the commits of this branch, a merge with only the files that were changed by hand in it.

export const REVIEW_FILE = 'review.json';
const WHERE = `RUN/${REVIEW_FILE}`;
export const NOT_NEEDED = 'review: not needed (only docs and tests changed)';
export const NO_COMMITS = 'review: not needed (this branch has no commit that is not on the default branch)';
const NOT_HERE = 'is not a commit of this branch (a rebase changes the shas; a commit that is already on the default branch needs no round or fix here)';
/** A path of a test, as the mutation skill's TEST has it. */
export const TEST_FILE = /(^|\/)(tests?|__tests__|specs?|e2e|cypress|playwright)\/|(^|\/)(test_|conftest)[^/]*$|[_.](test|spec)\.\w+$/i;
const DOC_FILE = /^docs\/|(^|\/)(readme|changelog|license)((\.[a-z]{2,3}(-[a-z]+)?)?\.(md|markdown|txt|rst|adoc))?$/i;
const SEVERITIES = ['critical', 'high', 'medium', 'low'];
const STATES = ['fixed', 'accepted', 'kept', 'refuted'];
const ROUND_KEYS = ['commit', 'reviewer', 'findings', 'noFindings', 'skipped'];
const FINDING_KEYS = ['id', 'severity', 'title', 'state', 'commits', 'answer', 'reason'];
const SHA_RE = /^[0-9a-f]{7,40}$/;
const ANSWER_RE = /^A\d+$/;
const REASON_MIN_WORDS = 2;
const SHORT = 7;

const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const filled = x => typeof x === 'string' && x.trim() !== '';
const isSha = x => typeof x === 'string' && SHA_RE.test(x);
const unknownKeys = (o, known, where) => Object.keys(o).filter(k => !known.includes(k)).map(k => `${where}: unknown key "${k}"`);
const short = sha => sha.slice(0, SHORT);

/** Product code (A13): not a test, and not docs/, README, CHANGELOG or LICENSE. SKILL.md and settings files count. */
export const isProduct = path => !TEST_FILE.test(path) && !DOC_FILE.test(path);

function findingErrors(f, where, seen) {
  if (!isObject(f)) return [`${where}: a finding is an object`];
  if (!filled(f.id)) return [`${where}: a finding has no id`];
  const at = `${where}, ${f.id}`;
  const errors = unknownKeys(f, FINDING_KEYS, at);
  if (seen.has(f.id)) errors.push(`${at}: the id is used twice`);
  seen.add(f.id);
  if (!filled(f.title)) errors.push(`${at}: no title`);
  if (!SEVERITIES.includes(f.severity)) errors.push(`${at}: severity must be ${SEVERITIES.join(', ')}`);
  if (!STATES.includes(f.state)) return [...errors, `${at}: state must be ${STATES.join(', ')}: fix it, or save the user's answer`];
  if (f.state === 'fixed' && !(Array.isArray(f.commits) && f.commits.length && f.commits.every(isSha))) errors.push(`${at}: fixed needs commits: the shas (7 or more characters) of the fix`);
  if (f.state === 'accepted' && !(typeof f.answer === 'string' && ANSWER_RE.test(f.answer))) errors.push(`${at}: accepted needs answer: the id of the user's saved answer (A<n>)`);
  if (f.state === 'kept' && f.severity !== 'low') errors.push(`${at}: only a low finding can be kept: fix it, or save the user's answer`);
  if (['kept', 'refuted'].includes(f.state) && !filled(f.reason)) errors.push(`${at}: ${f.state} needs a reason`);
  return errors;
}

function roundErrors(r, where, seen) {
  if (!isObject(r)) return [`${where}: a round is an object`];
  const errors = unknownKeys(r, ROUND_KEYS, where);
  if (!isSha(r.commit)) errors.push(`${where}: commit must be the reviewed sha (7 or more characters)`);
  if ('skipped' in r) {
    if (!(typeof r.skipped === 'string' && ANSWER_RE.test(r.skipped))) errors.push(`${where}: skipped must be the id of the user's saved answer (A<n>)`);
    if (['reviewer', 'findings', 'noFindings'].some(k => k in r)) errors.push(`${where}: skipped stands alone, with no reviewer and no findings`);
    return errors;
  }
  if (!filled(r.reviewer)) errors.push(`${where}: no reviewer`);
  if (!Array.isArray(r.findings)) return [...errors, `${where}: findings must be a list`];
  if ('noFindings' in r && r.noFindings !== true) errors.push(`${where}: noFindings can only be true`);
  if (!r.findings.length && r.noFindings !== true) errors.push(`${where}: no findings: say so with noFindings: true`);
  if (r.findings.length && r.noFindings === true) errors.push(`${where}: noFindings is true but there are findings`);
  return [...errors, ...r.findings.flatMap(f => findingErrors(f, where, seen))];
}

/** The text of review.json (null: no file) -> { reviews, errors }; reviews is [] when there is an error. */
export function parseReview(text) {
  if (text === null || text === undefined) return { reviews: [], errors: [`review: ${WHERE} is missing: have another agent review the branch, then write it`] };
  let doc;
  try { doc = JSON.parse(text); } catch (e) { return { reviews: [], errors: [`review: ${WHERE} is not JSON: ${e.message}`] }; }
  if (!isObject(doc)) return { reviews: [], errors: [`review: ${WHERE} must be an object with reviews`] };
  const errors = unknownKeys(doc, ['reviews'], `review: ${WHERE}`);
  if (!Array.isArray(doc.reviews) || !doc.reviews.length) errors.push(`review: ${WHERE} has no reviews`);
  else {
    const seen = new Set();
    doc.reviews.forEach((r, i) => errors.push(...roundErrors(r, `review: round ${i + 1}`, seen)));
  }
  return errors.length ? { reviews: [], errors } : { reviews: doc.reviews, errors };
}

/** Lookups over the branch: find(prefix) -> sha or null (none, or more than one), upTo(sha) -> Set of sha and its ancestors on the branch. */
function branchIndex(commits) {
  const bySha = new Map(commits.map(c => [c.sha, c]));
  const find = prefix => {
    const hits = commits.filter(c => c.sha.startsWith(prefix));
    return hits.length === 1 ? hits[0].sha : null;
  };
  const upTo = sha => {
    const seen = new Set(), todo = [sha];
    while (todo.length) {
      const s = todo.pop();
      if (seen.has(s) || !bySha.has(s)) continue;
      seen.add(s);
      todo.push(...bySha.get(s).parents);
    }
    return seen;
  };
  return { find, upTo };
}

/**
 * Is each product change of the branch reviewed, and each finding closed? reviews: from parseReview, with no errors. answers: { A20: 'text' }.
 * A commit is reviewed when the last reviewed commit holds it, or when a finding lists it as its fix (A2). -> { ok, errors, notes }
 */
export function judgeReview({ reviews, commits, answers }) {
  const product = commits.map(c => ({ sha: c.sha, files: c.files.filter(isProduct) })).filter(c => c.files.length);
  if (!commits.length) return { ok: true, errors: [], notes: [NO_COMMITS] };
  if (!product.length) return { ok: true, errors: [], notes: [NOT_NEEDED] };
  if (!reviews.length) return { ok: false, errors: [`review: ${WHERE} has no reviews`], notes: [] };
  const { find, upTo } = branchIndex(commits);
  const errors = [], fixes = new Set();
  let last = null;
  reviews.forEach((r, i) => {
    const where = `review: round ${i + 1}`;
    const sha = find(r.commit);
    if (!sha) { errors.push(`${where}: commit ${r.commit} ${NOT_HERE}`); return; }
    if (last && !upTo(sha).has(last)) errors.push(`${where}: commit ${r.commit} does not come after the commit of the round before it`);
    last = sha;
    if (r.skipped && String(answers?.[r.skipped] ?? '').trim().split(/\s+/).filter(Boolean).length < REASON_MIN_WORDS) errors.push(`${where}: ${r.skipped} is not in answers.md with a reason: only the user's own answer skips a review`);
    for (const f of r.findings ?? []) {
      if (f.state === 'accepted' && !filled(answers?.[f.answer])) errors.push(`${where}, ${f.id}: ${f.answer} is not in answers.md`);
      if (f.state !== 'fixed') continue;
      for (const c of f.commits) {
        const fix = find(c);
        if (!fix) errors.push(`${where}, ${f.id}: fix commit ${c} ${NOT_HERE}`);
        else if (fix === sha || !upTo(fix).has(sha)) errors.push(`${where}, ${f.id}: fix commit ${c} does not come after the reviewed commit ${r.commit}`);
        else if (!commits.find(x => x.sha === fix).files.length) errors.push(`${where}, ${f.id}: fix commit ${c} changes no file`);
        else fixes.add(fix);
      }
    }
  });
  if (last) {
    const reviewed = upTo(last);
    for (const c of product) {
      if (!reviewed.has(c.sha) && !fixes.has(c.sha)) errors.push(`review: commit ${short(c.sha)} changes ${c.files.join(', ')} and nobody reviewed it: review ${short(last)}..HEAD and add a round to ${WHERE}`);
    }
  }
  return { ok: !errors.length, errors, notes: [] };
}
