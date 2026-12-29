// The Kigou layout in the reply-style rule and its hook (docs/adr/0037-kigou-style.md, Rule and Hook).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkRepo } from '../rules/checks/skill-size.mjs';
import * as hook from './reply-style.mjs';

// A namespace import, so a missing export fails its own tests instead of the whole file.
const { handle, withoutKigou } = hook;
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const RULE = readFileSync(join(ROOT, 'rules', 'reply-style.md'), 'utf8');
const CLEAN_ENV = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(REPLY_|BRANCH_SUMMARY_)/.test(k))), REVIEW_PAGE_LANGUAGE: 'en' };
const START = { hook_event_name: 'SessionStart', source: 'startup' };
const THREE = "Format your writing for easy scanning. Use kigou (e.g. hishigata, shikaku, yajirushi, komejirushi, marusuuji), jisage and futoji. Don't pack multiple things in one line just to save vertical space.";

/** The text that the hook puts into a session. */
const injected = (env = {}) => handle(START, env).stdout?.hookSpecificOutput.additionalContext;
/** The Kigou section of that text, without its rule-id comments. */
function section() {
  const text = injected();
  const at = text.search(/^## Layout \(Kigou\)$/m);
  assert.ok(at >= 0, 'the session has a "## Layout (Kigou)" section');
  const rest = text.slice(at), end = rest.slice(3).search(/^## /m);
  return (end < 0 ? rest : rest.slice(0, end + 3)).replace(/[ \t]*<!--[\s\S]*?-->/g, '');
}
const lineWith = (...wants) => section().split('\n').find(l => wants.every(w => w.test(l)));

describe('the rule text in a session', () => {
  // Rule / happy
  it('should open with the 3 original sentences when the Kigou section is read', () => {
    const first = section().split('\n').slice(1).join('\n').trim().replace(/^- /, '');
    assert.equal(first.slice(0, THREE.length), THREE);
  });

  // Rule / edge
  it('should give each symbol its one meaning when the symbols are listed', () => {
    const line = lineWith(/◆/, /※/);
    assert.ok(line, 'one line lists the symbols');
    for (const want of [/■[^◆→※①]*sub-topic/i, /◆[^■→※①]*main point/i, /→[^■◆※①]*result[^■◆※①]*detail/i, /※[^■◆→①]*side note/i, /①[^■◆→※]*step/i, /bold/i, /U\+3000/]) assert.match(line, want);
  });

  // Rule / fail
  it('should lose the 3 sentences and the symbols when the section is left out', () => {
    const rest = injected({ REPLY_STYLE_KIGOU_ENABLED: 'false' });
    assert.ok(!rest.includes(THREE));
    assert.doesNotMatch(rest, /[■◆※]/);
  });

  // Scope / happy
  it('should name only the places that keep line breaks when the section says where the layout applies', () => {
    const line = lineWith(/^- Use this layout/) ?? '';
    for (const want of [/chat replies/i, /question pages/i]) assert.match(line, want);
    assert.doesNotMatch(line, /ticket|pull request|merge request|summar|ADR/i);
  });

  // Scope / fail
  it('should name the texts that stay as they are when the section says where the layout does not apply', () => {
    const not = /\b(?:not|never|no)\b[^\n]*code comments[^\n]*/i.exec(section())?.[0] ?? '';
    for (const want of [/commit messages/i, /files for agents/i, /lines that code writes/i]) assert.match(not, want);
  });

  // Scope / edge
  it('should keep a line that a tool reads free of symbols when the section lists the fixed lines', () => {
    for (const want of ['unknown:', 'env:', '**Branch**:']) assert.ok(section().includes(want), want);
  });

  // Heading / edge
  it('should say that a heading stays plain when the section speaks of headings', () => {
    assert.ok(lineWith(/heading/i, /plain/i));
  });

  // Phrase / happy
  it('should ask for a full short sentence when a line is a reason, a result or an instruction', () => {
    assert.ok(lineWith(/reason/i, /result/i, /instruction/i, /full short sentence/i));
  });

  // Phrase / edge
  it('should allow a phrase when a line is a label and a value', () => {
    assert.ok(lineWith(/label: value/, /phrase/i));
  });

  // MdFile / happy
  it('should ask for normal Markdown and no symbols when the text goes to GitHub or GitLab', () => {
    const line = lineWith(/GitLab/, /GitHub/, /joins/i, /no symbols/i) ?? '';
    for (const want of [/issue/i, /pull or merge request description/i, /comment/i, /ADR/, /README/, /`- `/, /`1\. `/, /`### `/]) assert.match(line, want);
  });

  // MdFile / edge
  it('should show a Markdown example with no symbol next to the Kigou one when the section is read', () => {
    const blocks = [...section().matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)].map(m => ({ lang: m[1], text: m[2] }));
    assert.deepEqual(blocks.map(b => b.lang), ['', 'markdown']);
    assert.match(blocks[0].text, /◆/);
    assert.match(blocks[1].text, /^- .*\n {2}- /m);
    assert.doesNotMatch(blocks[1].text, /[■□◆◇→※①-⑳\u3000]/);
  });

  // MdFile / fail
  it('should not speak of joined lines or label lines when the section is left out', () => {
    const rest = injected({ REPLY_STYLE_KIGOU_ENABLED: 'false' });
    assert.doesNotMatch(rest, /joins the lines/i);
    assert.doesNotMatch(rest, /label: value/);
  });

  // Phrase / fail
  it('should keep the short-sentence rules when the section is left out', () => {
    const rest = injected({ REPLY_STYLE_KIGOU_ENABLED: 'false' });
    assert.doesNotMatch(rest, /full short sentence/i);
    assert.match(rest, /20 words/);
  });
});

describe('leaving the Kigou section out', () => {
  const FIXTURE = '# Rule\n\nintro\n\n## Layout (Kigou)\n\nthree sentences\n\n### Part\n\n```\n■ x\n```\n\n## Next\n\ntext\n';

  // Flag / happy
  it('should drop only the section up to the next heading of level 2 when the text has one', () => {
    assert.equal(withoutKigou(FIXTURE), '# Rule\n\nintro\n\n## Next\n\ntext\n');
  });

  // Flag / edge
  it('should drop the section to the end when no heading follows it', () => {
    assert.equal(withoutKigou('# Rule\n\nintro\n\n## Layout (Kigou)\n\na\n\nb\n').trimEnd(), '# Rule\n\nintro');
  });

  // Compat / edge
  it('should return the text unchanged when it has no such section', () => {
    for (const text of ['', '# Rule\n\n## Layout\n\nx\n', 'See "## Layout (Kigou)" here.\n\n## Next\n', '### Layout (Kigou)\n\nx\n']) assert.equal(withoutKigou(text), text);
  });

  // Flag / edge
  it('should keep every other line of the real rule when the section is dropped', () => {
    const cut = withoutKigou(RULE);
    const at = RULE.indexOf('## Layout (Kigou)');
    const next = RULE.indexOf('\n## ', at) + 1;
    assert.ok(at > 0 && next > at, 'the section is between two others');
    assert.equal(cut, RULE.slice(0, at) + RULE.slice(next));
  });
});

describe('setting the two flags of the hook', () => {
  // Flag / happy
  it('should inject the whole rule when the Kigou flag is true in any case, or blank', () => {
    for (const v of ['true', 'TRUE', 'True', '']) assert.equal(injected({ REPLY_STYLE_KIGOU_ENABLED: v }), RULE, v);
  });

  // Flag / happy
  it('should inject the rule without the section when the Kigou flag is false in any case', () => {
    for (const v of ['false', 'FALSE', 'False']) {
      const text = injected({ REPLY_STYLE_KIGOU_ENABLED: v });
      assert.equal(text, withoutKigou(RULE), v);
      assert.doesNotMatch(text, /^## Layout \(Kigou\)/m, v);
      assert.match(text, /ASD-STE100/, v);
    }
  });

  // Flag / fail
  it('should exit 2 and name the flag, the value and the fix when either flag is not valid', () => {
    for (const [name, other] of [['REPLY_STYLE_KIGOU_ENABLED', 'REPLY_STYLE_ENABLED'], ['REPLY_STYLE_ENABLED', 'REPLY_STYLE_KIGOU_ENABLED']]) {
      for (const env of [{ [name]: 'maybe' }, { [name]: 'maybe', [other]: 'false' }]) {
        const r = handle(START, env);
        assert.equal(r.code, 2, JSON.stringify(env));
        assert.equal(r.stdout, undefined);
        assert.match(r.stderr, new RegExp(`\\b${name}\\b.*maybe.*true or false`), JSON.stringify(env));
      }
    }
  });

  // allow: Kill Compat
  // Compat / happy
  it('should add nothing when the reply-style flag is false whatever the Kigou flag says', () => {
    for (const v of [undefined, 'true', 'false']) assert.deepEqual(handle(START, { REPLY_STYLE_ENABLED: 'false', REPLY_STYLE_KIGOU_ENABLED: v }), { code: 0 }, String(v));
  });

  // allow: Kill Compat
  // Compat / fail
  it('should ignore a bad Kigou flag when the event is not a session start', () => {
    assert.deepEqual(handle({ hook_event_name: 'PreToolUse' }, { REPLY_STYLE_KIGOU_ENABLED: 'maybe' }), { code: 0 });
  });

  // Flag / edge
  it('should read the Kigou flag from the environment when the hook runs as a process', () => {
    const r = spawnSync(process.execPath, [join(HERE, 'reply-style.mjs')], { input: JSON.stringify(START), env: { ...CLEAN_ENV, REPLY_STYLE_KIGOU_ENABLED: 'false' }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stderr, '');
    assert.equal(JSON.parse(r.stdout).hookSpecificOutput.additionalContext, withoutKigou(RULE));
  });
});

describe('the links to the layout', () => {
  // The name comes from the section that the hook injects, so the skills and the rule use one word.
  const layoutName = () => /^## Layout \((\w+)\)$/m.exec(injected())?.[1] ?? assert.fail('the session has no layout section');
  const skillText = s => readFileSync(join(ROOT, 'skills', s, 'SKILL.md'), 'utf8');

  // Links / happy
  it('should name the Kigou layout on the reply-style line when a SKILL.md is read', () => {
    const name = layoutName();
    const skills = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
    const missing = skills.filter(s => !skillText(s).split('\n').some(l => /Reply style/i.test(l) && l.includes('rules/reply-style.md') && l.includes(name)));
    assert.deepEqual(missing, []);
    assert.ok(skills.length > 0);
  });

  // Links / fail
  it('should link the rule in every SKILL.md when the file names the layout', () => {
    const name = layoutName();
    const unlinked = readdirSync(join(ROOT, 'skills')).filter(s => skillText(s).includes(name) && !skillText(s).includes('](../../rules/reply-style.md)'));
    assert.deepEqual(unlinked, []);
  });

  // Links / edge
  it('should keep every SKILL.md under its size cap when the layout is named in it', () => {
    const { errors, checked } = checkRepo(ROOT);
    assert.deepEqual(errors, []);
    assert.ok(checked);
  });

  // Flag / happy
  it('should have a row with the values and the default when the README flags table is read', () => {
    const name = layoutName();
    const row = readFileSync(join(ROOT, 'README.md'), 'utf8').split('\n').find(l => l.startsWith('| `REPLY_STYLE_KIGOU_ENABLED` |')) ?? '';
    assert.match(row, /^\| `REPLY_STYLE_KIGOU_ENABLED` \| `true` \\\| `false` \| `true` \|/);
    assert.ok(row.includes(name));
  });
});
