// The shared shell reader (ADR 0041 A12): the files a line writes and the branch it makes.
//   node --test skills/gather-facts/shell.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { newBranch, writeTargets, writes } from './shell.mjs';

const same = (table, f) => { for (const [line, want] of table) assert.deepEqual(f(line), want, line); };

describe('writeTargets', () => {
  // Parser / happy
  it('should name each file when a line writes with redirects, tee, touch, copies or an in-place edit', () => {
    same([
      ['a > b; c >> "d e" | tee f g; sed -i s/x/y/ h', ['b', 'd e', 'f', 'g', 'h']],
      ['echo x &> l', ['l']],
      ['echo x &>> l', ['l']],
      ['echo x >| k', ['k']],
      ['make 2> err.log', ['err.log']],
      ['tee -a f', ['f']],
      ['touch a b', ['a', 'b']],
      ['mv x src/b.js', ['src/b.js']],
      ['sudo cp -r a b dst', ['dst']],
      ['/usr/bin/tee f', ['f']],
      ['X=1 env tee f', ['f']],
      ['sed -i -e s/a/b/ f', ['f']],
      ['sed --in-place --expression=s/a/b/ f', ['f']],
      ['sed -i --expression s/a/b/ f', ['f']],
      ["sed -i '' s/a/b/ f g", ['f', 'g']],
      ["perl -pi -e 's/a/b/' f", ['f']],
      ['x $(cat <a) > y', ['y']],
      ['(echo>q)', ['q']],
    ], writeTargets);
  });

  // Free / happy
  it('should name no file when a line writes none', () => {
    same([
      'node -e "x => x" 2>&1', 'cat < a', 'grep ">" a', "echo 'a > b'", 'ls -l >&2', 'sed s/a/b/ f', 'perl -e "print 1" f', 'cp a', 'echo x > /dev/null', 'cat <<< "a > b"',
      'x <<EOF\n> src/a.js\nEOF', "x <<-'END'\n> a\n\tEND", "ls # it's > z", '# a > b', 'a -> b', '', 'cat f | sort',
    ].map(line => [line, []]), writeTargets);
  });

  // Parser / edge
  it('should keep the real target when a line also has a redirect, a comment sign or a heredoc', () => {
    same([
      ['cp a b > log 2>/dev/null', ['log', 'b']],
      ['tee f >/dev/null', ['f']],
      ['echo "a # b" > c', ['c']],
      ["cat > a <<'EOF'\ntext > b\nEOF\necho > c", ['a', 'c']],
      ['echo a#b > c', ['c']],
    ], writeTargets);
  });

  // Parser / edge
  it('should give the path in its own folder when the line changes the folder first', () => {
    same([
      ['cd /tmp && echo x > a.js', ['/tmp/a.js']],
      ['cd sub; echo > a; cd ..; echo > b', ['sub/a', 'b']],
      ['pushd sub && tee /abs/x', ['/abs/x']],
      ['(cd /tmp; echo > q); echo > b', ['/tmp/q', 'b']],
      ['x=$(cd /tmp && ls) && echo > b', ['b']],
      ['cd && echo > a', ['~/a']],
      ['cd - && echo > a', ['$OLDPWD/a']],
      ['cd $DIR && echo > a', ['$DIR/a']],
      ['cd x && echo > ~/a', ['~/a']],
      ["bash -c 'cd s && echo > m'", ['s/m']],
      ["cd t && bash -lc 'echo > m'", ['t/m']],
      [')', []],
    ], writeTargets);
  });

  // Parser / edge
  it('should name the sources when a line copies files', () => {
    assert.deepEqual(writes('cp a/x.md b/y.md .'), [{ path: '.', from: ['a/x.md', 'b/y.md'] }]);
    assert.deepEqual(writes('echo > a'), [{ path: 'a', from: [] }]);
  });
});

describe('newBranch', () => {
  // Remind / happy
  it('should name the branch and its folder when a line makes one', () => {
    same([
      ['git checkout -b a/b origin/main', { name: 'a/b', dir: null }],
      ['git checkout -B x', { name: 'x', dir: null }],
      ['git switch -c x', { name: 'x', dir: null }],
      ['git switch --create=z', { name: 'z', dir: null }],
      ['git switch --force-create z', { name: 'z', dir: null }],
      ['git fetch && cd /r && git -c a.b=c switch -c x', { name: 'x', dir: '/r' }],
      ['git -C /q worktree add -b n ../w main', { name: 'n', dir: '/w' }],
      ['git worktree add ../w -b n', { name: 'n', dir: '../w' }],
      ['git worktree add ../hot', { name: 'hot', dir: '../hot' }],
      ['git worktree add --force ../w feat', { name: 'feat', dir: '../w' }],
    ], newBranch);
  });

  // Remind / fail
  it('should give null when a line makes no branch', () => {
    same(['git checkout main', 'git checkout -b', 'git worktree list', 'git worktree add', 'git branch x', 'echo git switch -c x', 'git', 'git -C', 'git commit -m "git switch -c x"', 'git toString'].map(l => [l, null]), newBranch);
  });
});
