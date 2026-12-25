// The shared shell reader (ADR 0041 A12): the files a line writes and the branch it makes.
//   node --test skills/gather-facts/shell.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { commands, newBranch, stripHeredocs, writeTargets, writes } from './shell.mjs';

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
      ['a -> b', ['b']], // bash writes b here
      ['echo x >& all.log', ['all.log']],
      ['echo x > one two; echo > "$D"/f', ['one', '$D/f']],
      ['(echo>q)', ['q']],
    ], writeTargets);
  });

  // Free / happy
  it('should name no file when a line writes none', () => {
    same([
      'node -e "x => x" 2>&1', 'cat < a', 'grep ">" a', "echo 'a > b'", 'ls -l >&2', 'sed s/a/b/ f', 'perl -e "print 1" f', 'cp a', 'echo x > /dev/null', 'cat <<< "a > b"',
      'x <<EOF\n> src/a.js\nEOF', "x <<-'END'\n> a\n\tEND", "ls # it's > z", '# a > b', '', 'cat f | sort',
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

  // Free / edge
  it('should name no file when a sign that looks like a redirect is a comparison, quoted, or closes a stream', () => {
    same([
      '(( n > 3 ))', '((n>3)) && true', 'if (( n > 3 )); then ls; fi', '[[ a > b ]]', 'while [[ $x > b ]]; do ls; done', 'x=$((1 > 2))', 'echo $((1 << 2))', 'echo \\> b', 'echo "say \\"a > b\\" now"', 'echo "${x:->}"',
      'exec 3>&-', 'ls 2>&1-', 'x < a <> b', "echo $'a > b'", 'f() { ls; }', 'a=(x y)', 'touch -d now', 'touch -r a', 'command -v tee f', 'dd if=a', 'find', 'find . -name a', 'find . -exec', 'cp -t', 'cp -t dir', 'timeout 5', 'cat <(sort a)',
    ].map(line => [line, []]), writeTargets);
  });

  // Parser / edge
  it('should see the write when it stands behind a keyword, a wrapper or another program', () => {
    same([
      ['if true; then sed -i s/a/b/ f; else touch g; fi', ['f', 'g']],
      ['for x in a b; do tee f; done > log', ['f', 'log']],
      ['while ! touch f; do { touch g; }; done', ['f', 'g']],
      ['timeout 5 tee f', ['f']], ['timeout -k 1 5 tee f', ['f']], ['timeout --foreground 5 tee f', ['f']],
      ['sudo -u me tee f', ['f']], ['sudo -n tee f', ['f']], ['env -u X -i A=1 tee f', ['f']], ['nice -n 5 nohup tee f', ['f']], ['exec -a x tee f', ['f']], ['time -p tee f', ['f']], ['stdbuf -o L tee f', ['f']], ['command tee f', ['f']], ['command -p tee f', ['f']],
      ['ls | xargs -n 1 -I X cp X dst', ['dst']],
      ["find src -name '*.js' -exec sed -i s/a/b/ {} +", ['src/*.js']],
      ["find -iname a -execdir touch {} \\; -ok tee z ';'", ['a', 'z']],
      ['find ! -path x -exec touch {} +', ['*']],
      ['find /r -exec touch {}/new', ['/r/*/new']],
      ["eval 'echo > f' '; touch g'", ['f', 'g']],
      ['bash -c "bash -c \\"echo > f\\""', ['f']],
      ['bash -c "bash -c \\"bash -c \'echo > f\'\\""', []],
      ['bash x.sh -c', []],
    ], writeTargets);
  });

  // Parser / edge
  it('should name the file when a copy, perl, dd or touch has options with values', () => {
    same([
      ['cp -t dir a b/c', ['dir/']], ['cp --target-directory dir a', ['dir/']], ['mv --target-directory=dir a', ['dir/']], ['install -tdir a', ['dir/']], ['ln -s a b', ['b']],
      ['perl -0pi -e s/a/b/ f', ['f']], ['perl -i.bak -pe s/a/b/ f', ['f']], ['perl -pi.bak s.pl f', ['f']], ['sed -ni p f', ['f']],
      ['sed -i -f s.sed f', ['f']], ['sed -i --file=s.sed f g', ['f', 'g']],
      ['dd if=a of=b bs=1', ['b']], ['touch -d now -r a f', ['f']], ['touch -cr a f', ['f']],
    ], writeTargets);
    assert.deepEqual(writes('cp -t dir a b/c'), [{ path: 'dir/', from: ['a', 'b/c'] }]);
  });

  // Parser / edge
  it('should read on after quotes, heredocs and substitutions when a write follows them', () => {
    same([
      ['echo "a \\" # b" > f', ['f']], ["echo it\\'s > f", ['f']], ['echo "a\\nb" > f', ['f']], ['echo a\\\n > f', ['f']], ["echo 'a\\' > f", ['f']],
      ['cat <<< text > f\necho > g', ['f', 'g']], ['x=$((1<<n))\necho > f', ['f']], ['(( x = 1 << n ))\necho > f', ['f']],
      ['cat <<A <<B > f\n> 1\nA\n> 2\nB\necho > g', ['f', 'g']], ["cat <<'E F'\n> 1\nE F\necho > g", ['g']], ['cat <<E\n> 1\n E\n> 2', []], ['cat <<-E\n> 1\n\t\tE\necho > g', ['g']], ['cat << "E" | tee f\n> 1\nE', ['f']],
      ['echo "$(echo > f)" > g', ['f', 'g']], ['echo `echo > f` > g', ['f', 'g']], ['echo "`echo \\`echo > f\\``"', ['f']], ['diff <(tee f) >(tee g)', ['f', 'g']], ['echo ${x} > f', ['f']], ['echo "${x}" > "a b"', ['a b']],
      ['a=(1 2) && touch f', ['f']], ['f() { touch f; }', ['f']], ['[[ a > b ]] && touch f', ['f']], ['((n>3)) || touch f', ['f']], ['echo 2>e 12>g a1>h', ['e', 'g', 'h']], ['ls 2>&1 > f', ['f']], ['ls >&2 && echo >f', ['f']], ['echo >&2x', ['2x']], ['ls&&echo>f&', ['f']],
      ["echo $'a\\'b > z' > $'f g'", ['f g']], ["echo $'a\\", []], ["echo \"$'\" > f", ['f']],
      ['echo "a > f', []], ["echo 'a > f", []], ['echo $(tee f', ['f']], ['echo `tee f', ['f']], ['echo ${a > f', []], ['((a > f', []], ['[[ a > f', []], ['echo > f \\', ['f']], ['>', []],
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
  it('should stay in the folder when the cd runs in a pipe or in the background, or popd goes back', () => {
    same([
      ['cd a & touch c', ['c']], ['cd a | cat; touch c', ['c']], ['cat | cd a; touch c', ['c']], ['cat |& cd a; touch c', ['c']], ['cat |\ncd a; touch c', ['c']], ['cd a &&\ntouch b & touch c', ['a/b', 'c']], ['cd a\n\ntouch b & touch c', ['a/b', 'a/c']], ['cd a && ls\ntouch b & touch c', ['a/b', 'a/c']], ['cd a && sleep 1 & touch c', ['c']], ['cd a\ncd b && touch d & touch c', ['a/b/d', 'a/c']], ['cd a; cd b && touch d & touch c', ['a/b/d', 'a/c']], ['touch b & cd a && touch c & touch d', ['b', 'a/c', 'd']], ['cat || cd a; touch c', ['a/c']], ['ls | cat; cd a; touch c', ['a/c']],
      ['pushd a; popd; touch c', ['c']], ['pushd a; pushd b; popd; touch c', ['a/c']], ['cd a; popd; touch c', ['a/c']],
    ], writeTargets);
  });

  // Parser / edge
  it('should find the end of arithmetic, a parameter and a heredoc when brackets or quotes stand inside', () => {
    same([
      ['(( (a+(b)) > 2 )) && touch f', ['f']], ['echo $(( (a+(b)) > 2 )) > f', ['f']], ["echo ${x%'}'} > f", ['f']], ['echo ${x%"}"} > f', ['f']], ['echo ${x%"\\"}"} > f', ['f']], ['echo ${x%\\}} > f', ['f']], ['echo ${x:-${y}>z} > f', ['f']], ['echo ${x:-{} > f', ['f']],
      ['(cat <<EOF) > f\na > b\nEOF\ntouch g', ['f', 'g']], ["x=$(cat <<EOF)\nit's\nEOF\ntouch g", ['g']],
      ["echo ${x%''} > f", ['f']], ['echo ${x%"\\""} > f', ['f']], ['echo `echo \\`` > f', ['f']], ['echo $(("1")) > f', ['f']], ['(("1">2)); touch f', ['f']],
      ['echo > a\\\nb', ['ab']], ['touch a &> l b', ['l', 'a', 'b']], ['case a in a) touch f;; esac; touch g', ['f', 'g']], ['f () { touch g; }', ['g']], ['function f touch g', ['g']],
      ['find . -name d -exec cd {} \\; ; touch f', ['f']], ['find a -exec touch f', ['f']], ['perl -i -0e s/a/b/ -e s/c/d/ f', ['f']],
      ['echo `cd a \\``; touch f', ['f']], ['[[ a >b]]', []], ['[[ a ]]>f', ['f']],
      ["echo ${y//$'\\''/} > f", ['f']], ["echo ${y//$'\\\\'/} > f", ['f']], ["echo ${y//$'a}'/} > f", ['f']], ['echo "${MSG:-don\'t}" > f', ['f']], ['echo "${MSG:-$\'t}" > f', ['f']],
      ['cat <<E; a=(x\n> z\nE\ny)\ntouch f', ['f']], ['cat <<EOF && (\na > b\nEOF\necho > f)', ['f']], ["cat <<'EOF' | (\nit's > b\nEOF\ncat > f)\ntouch g", ['f', 'g']],
      ['cat <<EOF "$(cat <<B\nx > y\nB\n)"\nq > r\nEOF\ntouch g', ['g']],
      ['function f { cp a g.js; }', ['g.js']], ['coproc cp a f', ['f']], ['find -L src -name a.js -exec sed -i s/a/b/ {} +', ['src/a.js']], ['find -O3 -H src -exec touch {} +', ['src/*']],
    ], writeTargets);
  });

  // Parser / edge
  it('should name the sources when a line copies files', () => {
    assert.deepEqual(writes('cp a/x.md b/y.md .'), [{ path: '.', from: ['a/x.md', 'b/y.md'] }]);
    assert.deepEqual(writes('echo > a'), [{ path: 'a', from: [] }]);
  });
});

// Parser / happy
it('should give each command with its words and its folder when a line has several', () => {
  assert.deepEqual(commands('A=1 sudo -u me npm test > log; cd x && ls "a b"'), [{ words: ['npm', 'test'], redirects: ['log'], dir: null }, { words: ['cd', 'x'], redirects: [], dir: null }, { words: ['ls', 'a b'], redirects: [], dir: 'x' }]);
});

// Parser / edge
it('should take the bodies out and keep the lines after them when a line has heredocs', () => {
  assert.equal(stripHeredocs("a <<A <<-'B'\n1\nA\n2\n\tB\nb"), "a <<A <<-'B'\nb");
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
      ['git checkout -qb n1', { name: 'n1', dir: null }],
      ['git switch -qc n1', { name: 'n1', dir: null }],
      ['git switch --create n1', { name: 'n1', dir: null }],
      ['git checkout --orphan n1', { name: 'n1', dir: null }],
      ['git branch n1 && git switch n1', { name: 'n1', dir: null }],
      ['git branch n1 main; git checkout -q n1', { name: 'n1', dir: null }],
      ['if true; then git switch -c n1; fi', { name: 'n1', dir: null }],
      ['git switch -c n1 && git switch main', { name: 'n1', dir: null }],
      ['git worktree add --force ../w feat', { name: 'feat', dir: '../w' }],
    ], newBranch);
  });

  // Remind / fail
  it('should give null when a line makes no branch', () => {
    same(['git checkout main', 'git checkout -b', 'git worktree list', 'git worktree add', 'git branch x', 'git branch -d x && git switch x', 'git branch x && git switch y', 'echo git switch -c x', 'git', 'git -C', 'git commit -m "git switch -c x"', 'git toString'].map(l => [l, null]), newBranch);
  });
});
