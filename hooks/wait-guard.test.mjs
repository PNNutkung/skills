// Unit and fuzz tests for the wait guard (ADR 0030): findWaits() reads a Bash command with the zero-trust parser and lists each fixed wait;
// respond() turns a PreToolUse payload and the environment into '' (allow) or one deny line. The hook as a process is in wait-guard.e2e.test.mjs.
//   node --test hooks/wait-guard.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closeSync, mkdtempSync, openSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { findWaits, readInput, respond } from './wait-guard.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const forms = command => findWaits(command).map(h => h.form);
const payload = (command, tool = 'Bash') => JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { command }, cwd: ROOT });
const decision = out => (out ? JSON.parse(out).hookSpecificOutput : null);

describe('a shell sleep command word', () => {
  // Deny / happy
  it('should find a sleep when sleep is the whole command or joined by an operator', () => {
    for (const c of ['sleep 5', 'cd x && sleep 5', 'sleep 5; ls', 'false || sleep 5', 'ls | sleep 5', 'sleep 5 &', 'sleep 5 & wait', 'make\nsleep 300\ngh api x'])
      assert.deepEqual(forms(c), ['sleep'], c);
  });

  // Deny / happy
  it('should keep the words of the sleep segment as the text when it finds one', () => {
    assert.deepEqual(findWaits('cd x && sleep 300 && gh api y'), [{ form: 'sleep', text: 'sleep 300' }]);
  });

  // Deny / edge
  it('should find a sleep when it is inside a loop body, a group, $( ) or backticks', () => {
    for (const c of ['until test -f x; do sleep 2; done', 'while true; do sleep 1; done', 'for i in 1 2; do sleep 1; done', 'if true; then sleep 1; fi',
      '{ sleep 1; }', '( sleep 1 )', 'x=$(sleep 5)', 'echo `sleep 5`', 'cat <(sleep 1)', '! sleep 1'])
      assert.deepEqual(forms(c), ['sleep'], c);
  });

  // Deny / edge
  it('should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options', () => {
    for (const c of ['timeout 60 sleep 5', 'timeout -k 5 -s KILL 60 sleep 5', 'timeout --signal=TERM 1m sleep 5', 'nice sleep 5', 'nice -n 10 sleep 5', 'nice -5 sleep 5',
      'env sleep 5', 'env -i A=1 sleep 5', 'env -u HOME sleep 5', 'command sleep 5', 'exec sleep 5', 'exec -a name sleep 5', 'nohup sleep 5', 'time sleep 5',
      'A=1 sleep 5', 'nohup nice timeout 9 sleep 5', '/bin/sleep 5', 'env -- sleep 5', 'timeout -v 5 sleep 1', 'env -v sleep 5', 'timeout --verbose 5 sleep 1'])
      assert.deepEqual(forms(c), ['sleep'], c);
  });

  // Deny / edge
  it('should find a sleep when coproc, sudo, doas or xargs runs it, with their options', () => {
    for (const c of ['coproc sleep 5', 'coproc NAME { sleep 5; }','sudo sleep 5', 'sudo -u bob -E sleep 5', 'sudo -- sleep 5', 'doas sleep 5', 'doas -u bob sleep 5', 'xargs sleep',
      'echo 5 | xargs sleep', 'xargs -n 1 -P 2 sleep', 'xargs -I{} sleep {}', 'sudo nohup sleep 5', 'sudo --user=bob sleep 5', 'sudo -g wheel sleep 5'])
      assert.deepEqual(forms(c), ['sleep'], c);
  });

  // Deny / edge
  it('should find a sleep when it is inside a function body', () => {
    for (const c of ['function f { sleep 5; }; f', 'f() { sleep 5; }; f', 'function f() { sleep 5; }', 'f() ( sleep 5 )', 'function f {\nsleep 5\n}'])
      assert.deepEqual(forms(c), ['sleep'], c);
  });

  // Deny / edge
  it('should find a nested sleep when eval runs the words and stop at the depth limit', () => {
    for (const c of ['eval sleep 5', "eval 'sleep 5'", 'eval "cd x && sleep 5"', 'eval eval eval sleep 1'])
      assert.deepEqual(forms(c), ['nested'], c);
    assert.deepEqual(findWaits("eval 'ls;' sleep 7"), [{ form: 'nested', text: 'sleep 7' }]);
    assert.deepEqual(forms('eval eval eval eval sleep 1'), []);
    assert.deepEqual(forms("eval 'echo sleep'"), []);
  });

  // Deny / edge
  it('should find a sleep of any length when the number is 0, a fraction or has a unit', () => {
    for (const c of ['sleep 0', 'sleep 0.1', 'sleep 1m', 'sleep', 'sleep infinity']) assert.deepEqual(forms(c), ['sleep'], c);
  });

  // Deny / happy
  it('should find one hit for each sleep when the command has several', () => {
    assert.deepEqual(forms('sleep 1; sleep 2 && $(sleep 3)'), ['sleep', 'sleep', 'sleep']);
  });

  // Deny / fail
  it('should find nothing when the command runs no sleep', () => {
    for (const c of ['ls -la', 'gh api repos/x/y', 'node --test a.test.mjs', 'timeout 60 node x.mjs', 'command -v sleep', 'type sleep', 'which sleep', ''])
      assert.deepEqual(forms(c), [], c);
  });
});

describe('a shell string run by bash -c, sh -c or zsh -c', () => {
  // Deny / happy
  it('should find a nested sleep when a bash -c, sh -c or zsh -c string runs one', () => {
    for (const c of ["bash -c 'sleep 5'", 'sh -c "cd x && sleep 5"', "zsh -c 'sleep 1'", "bash -lc 'sleep 5'", "/bin/bash -c 'sleep 5'", "timeout 9 bash -c 'sleep 5'",
      "bash -x -c 'sleep 5'", "bash --norc -e -c 'sleep 5'", "bash -c -- 'sleep 5'", "sh -ec -- 'sleep 5'"])
      assert.deepEqual(forms(c), ['nested'], c);
  });

  // Deny / happy
  it('should give the inner sleep words as the text when the sleep is nested', () => {
    assert.deepEqual(findWaits("bash -c 'ls; sleep 7'"), [{ form: 'nested', text: 'sleep 7' }]);
  });

  // Deny / edge
  it('should find a sleep when the shell strings nest three deep and nothing when they nest four deep', () => {
    assert.deepEqual(forms(`bash -c "sh -c 'zsh -c \\"sleep 1\\"'"`), ['nested']);
    const four = "bash -c 'bash -c \"bash -c \\\"bash -c sleep\\\"\"'";
    assert.equal(findWaits(four).length, 0);
  });

  // Deny / fail
  it('should find nothing when the shell string runs no sleep', () => {
    for (const c of ["bash -c 'ls'", "sh -c 'echo sleep 5'", 'bash script.sh', 'bash -c', "bash -e 'setTimeout(1)'"]) assert.deepEqual(forms(c), [], c);
  });

  // Deny / edge
  it('should still find the sleep after a bash -c that has no string when the line goes on', () => {
    assert.deepEqual(forms('bash -c && sleep 5'), ['sleep']);
    assert.deepEqual(forms("node -e && sleep 5; python3 -c"), ['sleep']);
  });

  // Deny / edge
  it('should parse only the first -c string of a shell when more words follow it', () => {
    assert.deepEqual(forms("bash -c 'ls' -c 'sleep 5'"), []);
  });
});

describe('inline code after -c or -e', () => {
  // Inline / happy
  it('should find time.sleep( or setTimeout( when a -c or -e code string holds it', () => {
    for (const c of ["python3 -c 'import time; time.sleep(5)'", 'python -c "import time;time.sleep(1)"', "node -e 'setTimeout(() => {}, 5000)'",
      "node --input-type=module -e 'await new Promise(r => setTimeout(r, 1))'", "timeout 9 node -e 'setTimeout(f, 1)'", "ruby -e 'setTimeout(1)'"])
      assert.deepEqual(forms(c), ['inline'], c);
  });

  // Inline / happy
  it('should keep the code string as the text when it finds an inline wait', () => {
    assert.deepEqual(findWaits("node -e 'setTimeout(f, 9)'"), [{ form: 'inline', text: 'setTimeout(f, 9)' }]);
  });

  // Inline / edge
  it('should find an inline wait when a bash -c string runs the code', () => {
    assert.deepEqual(forms(`bash -c "python3 -c 'import time; time.sleep(2)'"`), ['nested']);
  });

  // Inline / fail
  it('should find nothing when the code string has no time.sleep( or setTimeout(', () => {
    for (const c of ["python3 -c 'print(1)'", "node -e 'console.log(1)'", "node -e 'clearTimeout(t)'", "python3 -c 'import time; time.time()'", 'node -e', "node x.js 'setTimeout('"])
      assert.deepEqual(forms(c), [], c);
  });

  // Inline / edge
  it('should find nothing when a search tool gets the words as its -e pattern', () => {
    for (const c of ["grep -e 'setTimeout(' x.mjs", "rg -e 'time.sleep(' .", "git -c core.x='setTimeout(' log", "sed -e 's/setTimeout(/x(/' f"])
      assert.deepEqual(forms(c), [], c);
  });
});

describe('sleep as text', () => {
  // NoFalse / happy
  it('should find nothing when sleep is only a quoted argument of another command', () => {
    for (const c of ['echo "sleep 5"', "echo 'sleep 5'", 'grep sleep file.txt', 'git commit -m "no sleep"', 'printf "%s" "sleep 300"', 'gh pr comment -b "sleep 5 && x"'])
      assert.deepEqual(forms(c), [], c);
  });

  // NoFalse / edge
  it('should find nothing when sleep is part of a longer word or a file name', () => {
    for (const c of ['sleepy 5', 'cat sleep.log', 'ls ./sleep', 'my-sleep 5', 'node sleep.mjs', 'rm -f sleep', 'echo sleep'])
      assert.deepEqual(forms(c), [], c);
  });

  // NoFalse / edge
  it('should find nothing when sleep is only in a comment or a quoted heredoc body', () => {
    assert.deepEqual(forms('ls # then sleep 5'), []);
    assert.deepEqual(forms("cat > f <<'EOF'\nsleep 5\nEOF"), []);
  });

  // NoFalse / edge
  it('should find nothing when sleep is a word of an array assignment', () => {
    for (const c of ['declare -a cmds=(sleep wake)', 'a=(sleep 5)', 'a+=(sleep 1)', 'local -a x=(sleep 1) y=(sleep 2)', 'a[0]=(sleep)', 'a=(\nsleep 5\n); ls'])
      assert.deepEqual(forms(c), [], c);
  });

  // NoFalse / fail
  it('should still find the sleep when an array assignment runs one or a sleep follows it', () => {
    for (const c of ['a=(x $(sleep 5))', 'a=(sleep 1); sleep 5', 'a=; (sleep 5)', 'a=\n(sleep 5)', 'a= (sleep 5)', 'a=(); (sleep 5)',
      '(\u0001 x; sleep 5)'])
      assert.deepEqual(forms(c), ['sleep'], c);
  });

  // NoFalse / fail
  it('should still find the sleep when a quoted sleep text sits next to a real one', () => {
    assert.deepEqual(forms('echo "sleep 5" && sleep 5'), ['sleep']);
  });
});

describe('a marker comment', () => {
  // NoEscape / happy
  it('should still find the sleep when the line ends with a # wait-ok comment', () => {
    for (const c of ['sleep 5 # wait-ok', 'sleep 5 # wait-ok: the API asks for a pause', '# wait-ok\nsleep 5']) assert.deepEqual(forms(c), ['sleep'], c);
  });

  // NoEscape / fail
  it('should deny the call when a wait-ok comment follows the sleep', () => {
    assert.equal(decision(respond(payload('sleep 30 # wait-ok'), {})).permissionDecision, 'deny');
  });

  // NoEscape / edge
  it('should find nothing when the marker comment is there but no sleep runs', () => {
    assert.deepEqual(forms('ls # wait-ok sleep 5'), []);
  });
});

describe('a parse error', () => {
  // Fuzz / edge
  it('should return an empty list and not throw when the input is not a string or cannot be parsed', () => {
    for (const c of [null, undefined, 42, {}, '$(', '`', "'", '"', '((', '$((1+', ')))', '<<', 'a <<EOF']) assert.ok(Array.isArray(findWaits(c)), String(c));
    assert.deepEqual(findWaits(null), []);
    // the parser runs out of stack on deep arithmetic: node 22 runs out at about 8000 levels; 12000 keeps a margin and costs about 3 s (the parse is quadratic in the depth)
    assert.deepEqual(findWaits(`sleep 1; echo ${'$(( '.repeat(12000)}1${' ))'.repeat(12000)}`), []);
  });
});

describe('random shell lines', () => {
  const WORDS = ['sleep', '5', '0', 'bash', 'sh', '-c', '-e', 'node', 'python3', 'time.sleep(1)', 'setTimeout(f,1)', 'timeout', 'nice', '-n', 'env', 'A=1', 'echo',
    'grep', '#', 'wait-ok', '&&', '||', ';', '|', '&', '$(', ')', '`', '(', '{', '}', "'", '"', '\\', '<<', 'EOF', '\n', 'do', 'done', 'while', 'for', '$((', '>', '2>&1'];
  let seed = 30;
  const rand = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const line = () => Array.from({ length: 1 + rand(14) }, () => WORDS[rand(WORDS.length)]).join(rand(3) ? ' ' : '');

  // Fuzz / happy
  it('should return a list of hits with a known form and text when it reads any random line', () => {
    for (let i = 0; i < 3000; i++) {
      const c = line();
      const hits = findWaits(c);
      assert.ok(Array.isArray(hits), c);
      for (const h of hits) { assert.ok(['sleep', 'inline', 'nested'].includes(h.form), c); assert.equal(typeof h.text, 'string', c); }
    }
  });

  // Fuzz / fail
  it('should give allow or one deny line and never throw when respond reads a random line', () => {
    for (let i = 0; i < 1000; i++) {
      const out = respond(payload(line()), {});
      assert.ok(out === '' || decision(out).permissionDecision === 'deny');
    }
  });

  // Fuzz / edge
  it('should find the sleep when a random line ends with a plain sleep command', () => {
    let checked = 0;
    for (let i = 0; i < 300; i++) {
      const c = `${line()}\nsleep 1`;
      if (/<<|['"`\\({]/.test(c)) continue; // an open quote, heredoc or group can swallow the next line
      checked++;
      assert.ok(findWaits(c).some(h => h.form === 'sleep' && h.text === 'sleep 1'), c);
    }
    assert.ok(checked > 50, `only ${checked} lines checked`);
  });
});

describe('respond to a PreToolUse payload', () => {
  // Next / happy
  it('should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps', () => {
    const out = decision(respond(payload('sleep 300 && gh api x'), {}));
    assert.equal(out.hookEventName, 'PreToolUse');
    assert.equal(out.permissionDecision, 'deny');
    assert.equal(out.permissionDecisionReason, `wait-guard: a fixed sleep waits after the work ends (ADR 0030). Wait on the state instead: run node ${join(ROOT, 'lib', 'wait-for', 'wait-for.mjs')} --ci <sha> | --file <path> | --pid <n> | --cmd '<test>' --timeout <s> in the background (Bash run_in_background), or use the Monitor tool with an until-loop. WAIT_GUARD_ENABLED=false turns this check off.`);
  });

  // Next / edge
  it('should give the same next step when the wait is inline code or a nested shell', () => {
    for (const c of ["node -e 'setTimeout(f, 9)'", "bash -c 'sleep 1'"]) assert.match(decision(respond(payload(c), {})).permissionDecisionReason, /wait-for\.mjs --ci <sha>.*Monitor tool/, c);
  });

  // Next / fail
  it('should print nothing when the command has no wait', () => {
    assert.equal(respond(payload('git status && node --test'), {}), '');
  });

  // Next / edge
  it('should print exactly one JSON line when the command has several waits', () => {
    const out = respond(payload('sleep 1; sleep 2'), {});
    assert.equal(out.trim().split('\n').length, 1);
    assert.equal(decision(out).permissionDecision, 'deny');
  });

  // BashOnly / happy
  it('should allow a Monitor call or another tool when its input has a sleep', () => {
    for (const tool of ['Monitor', 'Edit', 'Write', 'mcp__x__run', 'Agent']) assert.equal(respond(payload('until x; do sleep 2; done', tool), {}), '', tool);
  });

  // BashOnly / fail
  it('should deny a Bash call when its command has the same sleep', () => {
    assert.equal(decision(respond(payload('until x; do sleep 2; done'), {})).permissionDecision, 'deny');
  });

  // BashOnly / edge
  it('should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command', () => {
    for (const raw of ['', 'not json', '{', 'null', '[]', JSON.stringify({ tool_name: 'Bash' }), JSON.stringify({ tool_name: 'Bash', tool_input: { command: 5 } })])
      assert.equal(respond(raw, {}), '', raw);
    const dir = mkdtempSync(join(tmpdir(), 'wait-guard-'));
    try {
      writeFileSync(join(dir, 'p.json'), payload('sleep 1'));
      const fd = openSync(join(dir, 'p.json'), 'r');
      assert.equal(decision(respond(readInput(fd), {})).permissionDecision, 'deny');
      closeSync(fd);
      assert.equal(respond(readInput(fd), {}), '');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  // Flag / happy
  it('should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true', () => {
    for (const env of [{}, { WAIT_GUARD_ENABLED: '' }, { WAIT_GUARD_ENABLED: 'true' }]) assert.equal(decision(respond(payload('sleep 5'), env)).permissionDecision, 'deny', JSON.stringify(env));
  });

  // Flag / happy
  it('should allow every call when WAIT_GUARD_ENABLED is false', () => {
    for (const c of ['sleep 5', "bash -c 'sleep 1'", "node -e 'setTimeout(f, 1)'"]) assert.equal(respond(payload(c), { WAIT_GUARD_ENABLED: 'false' }), '', c);
  });

  // Flag / fail
  it('should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false', () => {
    for (const v of ['1', 'yes', 'TRUE', 'off']) {
      const out = decision(respond(payload('ls'), { WAIT_GUARD_ENABLED: v }));
      assert.equal(out.permissionDecision, 'deny', v);
      assert.match(out.permissionDecisionReason, /set WAIT_GUARD_ENABLED to true or false/, v);
      assert.ok(out.permissionDecisionReason.includes(`WAIT_GUARD_ENABLED=${v}`), v);
    }
  });

  // Flag / edge
  it('should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid', () => {
    assert.equal(respond(payload('ls', 'Edit'), { WAIT_GUARD_ENABLED: '1' }), '');
  });
});
