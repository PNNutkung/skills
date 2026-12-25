// The reader of shell lines against the real bash (retro of PR #145): random lines run in an empty folder, and the files that bash makes must be the files
// that writeTargets names. The seed is fixed, so a failure repeats; the message holds the line. Only pieces that bash 3.2 (macOS) reads too.
//   node --test skills/gather-facts/shell.bash.test.mjs
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeTargets } from './shell.mjs';

const RUNS = 300;
function random(seed) { // mulberry32
  let a = seed;
  const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = n => Math.floor(next() * n);
  return { int, pick: list => list[int(list.length)] };
}
// Each piece ends with exit code 0, so what stands behind its && runs too. f is a new file name.
const PIECES = [
  f => `echo x > ${f}`, f => `echo "a > b" >> '${f}'`, f => `touch ${f}`, () => 'true 2>&1', f => `(echo > ${f})`, f => `{ touch ${f}; }`, f => `x=$(echo y > ${f})`,
  () => '[[ b > a ]]', () => '(( 3 > 2 ))', () => 'echo \\> z', f => `echo "q \\" > z" > ${f}`, f => `cat <<E > ${f}\n> z\n$(true)\nE\ntrue`,
  f => `cat <<'E' | tee ${f}\n"unclosed > z\nE\ntrue`, () => 'cat <<< "a > z"', f => `echo it\\'s > ${f}`, f => `if true; then echo > ${f}; fi`,
  f => `for i in 1; do touch ${f}; done > ${f}.log`, f => `bash -c "echo > ${f}"`, f => `echo $'a\\'b > z' > ${f}`, f => `echo "\${x:-a > b}" > ${f}`,
  f => `case a in a) touch ${f};; esac`, f => `g() { touch ${f}; }; g`, f => `arr=(a b); echo "\${#arr[@]}" > ${f}`, f => `echo a#b > ${f} # > z`,
  f => `echo \`echo > ${f}\``, f => `echo "$(echo ")" > ${f})"`, f => `echo $((1<<2)) > ${f}`, f => `true &> ${f}`, f => `true >& ${f}`, f => `echo a -> ${f}`,
  f => `(cd d && touch ${f})`, f => `env A=1 touch ${f}`, f => `eval "touch ${f}"`, () => 'echo "$((2 > 1))"',
  // kinds of line that the reviews of PR #145 found
  f => `echo \${x:-"'"} > ${f}`, f => `echo $(( (1 + 2) * 3 )) > ${f}`, f => `(cat <<E) > ${f}\n> z\nE\ntrue`, f => `(cat <<E\n> z\nE\n) > ${f}\ntrue`,
  f => `cd d & wait; touch ${f}`, f => `true &&\ncd d & wait; touch ${f}`, f => `function h { touch ${f}; }; h`,
];

// Parser / edge
it('should name the files that the real bash makes when random commands stand on one line', () => {
  const r = random(44), root = mkdtempSync(join(tmpdir(), 'shell-bash-'));
  let made = 0;
  try {
    for (let i = 0; i < RUNS; i++) {
      const dir = join(root, `r${i}`), pieces = Array.from({ length: 1 + r.int(4) }, (_, n) => r.pick(PIECES)(`f${n}`));
      mkdirSync(join(dir, 'd'), { recursive: true });
      const line = pieces.reduce((all, p) => all + (/\n|# /.test(all) ? '\n' : r.pick(['; ', ' && ', '\n'])) + p);
      const { status, stderr } = spawnSync('bash', ['-c', line], { cwd: dir, encoding: 'utf8', timeout: 10_000 });
      assert.equal(status, 0, JSON.stringify([line, stderr]));
      const real = readdirSync(dir, { recursive: true }).filter(f => f !== 'd').sort();
      assert.deepEqual([...new Set(writeTargets(line))].sort(), real, JSON.stringify(line));
      made += real.length;
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
  assert.ok(made > RUNS, `bash made only ${made} files: the lines write too little to compare`);
});
