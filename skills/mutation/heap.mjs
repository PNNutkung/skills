// The heap cap of a node run the gates start many times (a mutant run of this engine and of test-quality's kill stage), in one place (retro P1). It lives in
// the mutation skill, not in lib/: a skill installed alone has no lib/ folder, and the kill stage needs this skill anyway (proc.mjs re-exports it).
// A shell profile may set NODE_OPTIONS=--max-old-space-size=8192 for every node; one mutant that allocates without end then fills the machine and kills the
// whole run. With the cap it fails alone in about HEAP_MB.
export const HEAP_MB = 2048;
const SIZE = /--max-old-space-size=(\d+)/;

/** NODE_OPTIONS text with --max-old-space-size at most HEAP_MB: lowered when larger, kept when smaller; add: true also adds the cap when none is set. */
export function capOptions(opts = '', { add = true } = {}) {
  const cap = `--max-old-space-size=${HEAP_MB}`, m = SIZE.exec(opts);
  if (!m) return add ? (opts ? `${opts} ${cap}` : cap) : opts;
  return Number(m[1]) > HEAP_MB ? opts.replace(m[0], cap) : opts;
}

/** env (an object) with NODE_OPTIONS capped by capOptions; the object itself when nothing changes. */
export const capHeap = (env, { add = true } = {}) => {
  const opts = env.NODE_OPTIONS ?? '', next = capOptions(opts, { add });
  return next === opts ? env : { ...env, NODE_OPTIONS: next };
};
