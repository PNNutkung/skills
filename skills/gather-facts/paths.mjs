// Paths that a hook compares (rules/paths.md): both sides are real paths, also for a file that is not there yet.
import { existsSync, realpathSync } from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';

/** realpath of a path that may not exist yet: the nearest existing ancestor, resolved, plus the missing tail. */
export function realPathLoose(p) {
  let dir = resolve(p), tail = '';
  while (!existsSync(dir)) { // it ends at / at the latest
    tail = tail ? join(basename(dir), tail) : basename(dir);
    dir = dirname(dir);
  }
  return tail ? join(realpathSync(dir), tail) : realpathSync(dir);
}
/** Both are real paths. */
export const isInside = (child, parent) => child === parent || child.startsWith(parent.endsWith(sep) ? parent : parent + sep);
