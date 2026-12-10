// Pure rules for image items (ADR 0027): the plan entry (want, kinds), the seen text and the Read record. No I/O.
export const BARE_WORDS = ['ok', 'okay', 'fine', 'good', 'looks good', 'looks ok', 'pass', 'passed', 'done', 'correct', 'as expected', 'yes'];
export const SEEN_MIN = 20;
export const SEEN_FIX = 'open <image> with the Read tool while the plugin hook verify-read is on, then run seen again; or set VERIFY_IMAGE_SEEN_ENABLED=false for the old behaviour';
const KIND_NAME = { accept: 'accepted' };

/** SEEN_FIX with the image path in place of <image>. */
export const seenFix = image => SEEN_FIX.replace('<image>', String(image));

const oneLineText = v => typeof v === 'string' && v.trim() !== '' && !/[\r\n]/.test(v);
// case, runs of spaces and end punctuation do not make a word less bare
const plain = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[\s.!?,;:]+$/, '');

/** -> errors[] for a plan entry with image (A2, A8): kind must be run (perf entries are run), and want one non-empty line. */
export function checkImageEntry(entry, kind) {
  if (entry?.image === undefined) return [];
  const id = entry.id, errors = [];
  if (kind !== 'run') errors.push(`${id}: image is only for run entries (this one is ${KIND_NAME[kind] ?? kind}): copy the image into the repo with a run entry`);
  if (!oneLineText(entry.want)) errors.push(`${id}: image needs want: what the image must show (one line), written before the run`);
  return errors;
}

/** -> errors[] for the seen text (A7): not empty, one line, not a bare word, SEEN_MIN characters or more, not the want. */
export function checkSeenText(text, want) {
  if (typeof text !== 'string' || text.trim() === '') return ['seen is empty: write what the image shows'];
  if (/[\r\n]/.test(text)) return ['seen must be one line'];
  const t = text.trim();
  if (BARE_WORDS.includes(plain(t))) return [`seen "${t}" is a bare word: write what the image shows (numbers, labels, layout)`];
  const errors = [];
  if (t.length < SEEN_MIN) errors.push(`seen has fewer than ${SEEN_MIN} characters: write what the image shows (numbers, labels, layout)`);
  if (typeof want === 'string' && plain(t).replace(/\s/g, '') === plain(want).replace(/\s/g, '')) errors.push('seen is the same as want: write what the image really shows, not what it must show');
  return errors;
}

/** true when one record has this session, this repo-relative path and this hash (A5, A9). */
export function readOk(reads, { session, path, sha256 } = {}) {
  if (!Array.isArray(reads) || !session || !path || !sha256) return false;
  return reads.some(r => r && r.session === session && r.path === path && r.sha256 === sha256);
}
