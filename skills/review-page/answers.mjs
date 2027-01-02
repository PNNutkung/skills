// The answers of a question file (ADR 0033): the line the user copies from the page -> answers.md, which definition-of-done, qa-sweep
// and dev-workflow read (`A<n>: text`, then `time:`). A changed answer keeps the old one under it as `was:` (A21).
// A changed decision (`D3 B`, ADR 0049) goes into a file of its own next to it, as `D3: B`: those readers would take it as a part of the answer above.
import { randomUUID } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';

const LOCK_STALE_MS = 10_000; // a save takes milliseconds: an older lock was left by a run that died
const WAIT_MS = 5000, AGAIN_MS = 5; // how long a save waits for the lock of another one, and how often it looks
const PART = /(?:^|[,;\n])[ \t]*(?=[Qq]\d+\b)/, PART_D = /(?:^|[,;\n])[ \t]*(?=[QqDd]\d+\b)/;
const NO_PICK = /^\?[ \t]*(?::\s*|$)/; // the page writes ? when no option is picked: what follows is a note, also when it starts with a letter (one letter alone is a pick)
const RANGE = /^[-\u2013][ \t]*[QqDd]?\d/;

/**
 * The text of one answer -> { pick, note, clear }. isOption(letter): is it one of the question's letters. noteOf: how the text after the
 * colon becomes the note; a saved answer keeps it as it is, a pasted line takes off the page's quotes.
 */
function readAnswer(t, isOption, noteOf = s => s) {
  if (NO_PICK.test(t)) return { pick: '', note: noteOf(t.replace(NO_PICK, '')), clear: false };
  const colon = /^([A-Za-z]?)[ \t]*:([\s\S]*)$/.exec(t);
  const letter = (colon ? colon[1] : /^[A-Za-z]$/.test(t) ? t : '').toUpperCase();
  if (letter && isOption(letter)) return { pick: letter, note: colon ? noteOf(colon[2].trim()) : '', clear: true };
  const loose = /^([A-Z])\s+(\S[\s\S]*)$/.exec(t);
  if (loose && isOption(loose[1])) return { pick: loose[1], note: loose[2], clear: false };
  return { pick: '', note: t, clear: false };
}

/** The page writes a note that holds `, Q3` or `, D3`, or starts with a quote, as a JSON string (answerLine in page.mjs), so it is not read as a new answer. */
function unquote(note) {
  if (!note.startsWith('"')) return note;
  try {
    const s = JSON.parse(note);
    return typeof s === 'string' && QUOTED.test(s) ? s : note;
  } catch { return note; }
}
const QUOTED = /^"|[,;\r\n][ \t]*[QqDd]\d/;

/** Splits the line at each `Q<n>` (and `D<n>`, only when the file has decisions: before, it was a part of the note) after a comma, a semicolon or a new line, but not inside a quoted note. -> [head, ...parts] */
function split(text, part) {
  const held = [];
  const safe = text.replace(/((?:^|[,;\n])[ \t]*[QqDd]\d+[ \t]*[A-Za-z?]?[ \t]*:[ \t]*)("(?:[^"\\\n]|\\.)*")(?=[ \t]*(?:[,;\n]|$))/g, (all, start, q) => {
    if (unquote(q) === q) return all;
    held.push(q);
    return `${start}\0${held.length - 1}\0`;
  });
  return safe.split(part).map(p => p.replace(/\0(\d+)\0/g, (_, n) => held[Number(n)]));
}

/** The pasted line -> { answers: [{ id, pick, note, clear }], errors }; any error means no answer at all (A22). */
export function parseLine(text, questions, decisions = []) {
  const byId = new Map([...questions, ...decisions].map(q => [q.id, q]));
  const errors = [], answers = [], seen = new Set();
  const [head, ...rest] = split(String(text).replace(/\0/g, '').replace(/\r\n?/g, '\n').trim(), decisions.length ? PART_D : PART);
  const parts = (decisions.length ? /^[QqDd]\d/ : /^[Qq]\d/).test(head) ? [head, ...rest] : rest;
  if (!parts.length) return { answers: [], errors: ['no answer found: write a line such as Q1 A, Q2 B: note'] };
  if (parts.length === rest.length && head.trim()) errors.push(`text before the first answer: ${JSON.stringify(head.trim())}`);
  for (const part of parts) {
    const [, kind, n, body] = /^([QqDd])(\d+)([\s\S]*)$/.exec(part);
    const id = `${kind.toUpperCase()}${n}`, q = byId.get(id);
    if (RANGE.test(body)) { errors.push(`a range is not read, write each question: ${JSON.stringify(part.trim())}`); continue; }
    if (!q) { errors.push(`${id} is not a ${id.startsWith('D') ? 'decision' : 'question'} in this file`); continue; }
    if (seen.has(id)) { errors.push(`${id} is there twice in the line`); continue; }
    seen.add(id);
    const known = q.options.map(o => o.letter);
    const said = body.trim().replace(/^\?[ \t]*:\s*(?=[A-Za-z]$)/, '').replace(/^:\s*/, ''), isOption = l => known.includes(l);
    const a = readAnswer(unquote(said), isOption, unquote);
    const other = /^([A-Z])[ \t]*(?::|$)/.exec(said);
    if (other && !a.pick) errors.push(`${id} has no option ${other[1]} (${known.join(', ')})`);
    else if (!a.pick && !a.note) errors.push(`${id} has no answer`);
    else answers.push({ id, ...a, ...(!a.pick && (NO_PICK.test(a.note) || readAnswer(a.note, isOption).pick) ? { words: true } : {}) });
  }
  return errors.length ? { answers: [], errors } : { answers, errors };
}

const BLOCK = { A: /(?<![^\n])(?=A\d+: )/, D: /(?<![^\n])(?=D\d+: )/ }; // only \n ends a line here: with the m flag ^ also matches after U+2028, inside a note
const idOf = { A: 'Q', D: 'D' }; // the id of the block's question or decision
const oneLine = s => s.replace(/\s*\n\s*/g, ' ');
/** The answer as it is saved. Words that only start with a letter ("A and B together") stay as the user wrote them (A22); words: the user picked nothing, and without the ? the note would be read as a pick. */
const textOf = ({ pick, note, clear, words }) => [words ? '?' : pick, note].filter(Boolean).join(clear === false ? ' ' : ': ').replace(/\r\n?|[\u2028\u2029]/g, '\n');

/** One block of answers.md -> { n, text, time, was, tail }; tail: other lines after the answer, kept as they are. */
function readBlock(block) {
  const [first, ...rest] = block.replace(/\r\n?/g, '\n').split('\n');
  const [, n, start] = /^[AD](\d+): ([^]*)$/.exec(first);
  const out = { n, text: [start], time: '', was: [], tail: [] };
  for (const l of rest) {
    const m = /^(time|was): ?([^]*)$/.exec(l);
    if (m?.[1] === 'time' && !out.time) out.time = m[2].trim();
    else if (m) { const w = /^([\s\S]*?)(?: \((\d{4}-[^()]*)\))?$/.exec(m[2]); out.was.push({ text: w[1], time: w[2] ?? '' }); }
    else (out.time ? out.tail : out.text).push(l);
  }
  out.text = out.text.map((l, i) => (i ? l.replace(/^ {2}/, '') : l)).join('\n').trim();
  return out;
}

const blocks = (md, kind) => md.split(BLOCK[kind]).map(text => ({ text, id: text.startsWith(kind) ? /^.(\d+): /.exec(text)?.[1] : undefined }));

/** answers.md -> Map 'Q4' -> { pick, note, time, was: [{ text, time }] }; kind 'D': answers.decided.md -> Map 'D4' -> the same. */
export function readAnswers(md, questions, kind = 'A') {
  const byId = new Map(questions.map(q => [q.id, q.options.map(o => o.letter)]));
  const out = new Map();
  for (const b of blocks(md, kind)) {
    const id = `${idOf[kind]}${b.id}`;
    if (!b.id || out.has(id)) continue;
    const { text, time, was } = readBlock(b.text), known = byId.get(id);
    const { pick, note } = readAnswer(text, l => !known || known.includes(l));
    out.set(id, { pick, note, time, was });
  }
  return out;
}

/** New answers into the text of answers.md, or of answers.decided.md for kind 'D' (pure) -> { md, saved: [{ id, pick, note, was? }] }. */
export function mergeAnswers(md, answers, time, kind = 'A') {
  const list = blocks(md, kind), saved = [];
  for (const { id, pick, note, clear, words } of answers) {
    const text = textOf({ pick, note, clear: words ? true : clear, words }), n = id.slice(1);
    const lines = (stamp, was, tail = []) => [`${kind}${n}: ${text.replace(/\n/g, '\n  ')}`, `time: ${stamp}`, ...was.map(w => `was: ${oneLine(w.text)}${w.time ? ` (${w.time})` : ''}`), ...tail].join('\n');
    const at = list.find(b => b.id === n);
    const old = at && readBlock(at.text);
    if (!at) {
      const last = list[list.length - 1];
      last.text = last.text.trimEnd() ? `${last.text.trimEnd()}\n\n` : '';
      list.push({ id: n, text: `${lines(time, [])}\n` });
      saved.push({ id, pick, note });
    } else if (old.text === text) {
      saved.push({ id, pick, note });
    } else {
      const end = /\s*$/.exec(at.text)[0];
      at.text = lines(time, [{ text: old.text, time: old.time }, ...old.was], old.tail).trimEnd() + end;
      saved.push({ id, pick, note, was: oneLine(old.text) });
    }
  }
  return { md: list.map(b => b.text).join(''), saved };
}

/** Is it a lock that a dead run left? The lock itself counts, not what a link points to; a lock that is gone is not old. */
export function isOld(lock, now = Date.now()) {
  try { return now - lstatSync(lock).mtimeMs > LOCK_STALE_MS; } catch { /* gone */ }
}

const clearingOf = lock => `${lock}.clear`;
const drop = file => { try { unlinkSync(file); } catch { /* gone already */ } };

/**
 * Removes a lock that a dead run left. One session at a time looks at the lock and removes it (`<lock>.clear` says who), so a lock that another
 * session has just made is never taken away: without that, a third session could save while the second one still writes, and one answer was lost.
 */
export function clearOld(lock, old = isOld) {
  if (!old(lock)) return;
  const clearing = clearingOf(lock);
  try { writeFileSync(clearing, '', { flag: 'wx', mode: 0o600 }); } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    return; // another session does it
  }
  try { if (old(lock)) drop(lock); } finally { drop(clearing); }
}

/** Where the changed decisions of an answers file are: answers.md -> answers.decided.md. */
export const decidedFile = file => `${file.replace(/\.md$/i, '')}.decided.md`;

/**
 * Merges the answers into the file, and the decisions into decidedFile(file), under one lock and through temp files: no half file after a crash, no
 * lost answer when two sessions save. While another session holds the lock it looks again until waitMs is over (ADR 0054). -> { saved, decided? } or { error }
 */
export function saveAnswers(file, answers, time, { waitMs = WAIT_MS } = {}) {
  const lock = `${file}.lock`, mine = randomUUID(), parts = [{ kind: 'D', to: decidedFile(file) }, { kind: 'A', to: file }].map(p => ({ ...p, tmp: `${p.to}.${mine}.tmp` }));
  const busy = { error: `another session is saving answers to ${file}: run the command again` };
  const held = () => { try { return readFileSync(lock, 'utf8') === mine; } catch { /* gone: not ours */ } };
  for (const end = performance.now() + waitMs; ;) {
    clearOld(lock);
    try { writeFileSync(lock, mine, { flag: 'wx', mode: 0o600 }); break; } catch (e) { if (e.code !== 'EEXIST') throw e; }
    if (isOld(lock) && isOld(clearingOf(lock))) return { error: `a run died while it removed an old lock: delete ${clearingOf(lock)}, then run the command again` };
    if (performance.now() >= end) return busy;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, AGAIN_MS);
  }
  try {
    const all = [...answers], saved = { A: [] }, made = parts.filter(({ kind }) => all.some(a => a.id.startsWith(idOf[kind])));
    for (const { kind, to, tmp } of made) {
      // throws here, before any change, when a file cannot be read
      const r = mergeAnswers(existsSync(to) ? readFileSync(to, 'utf8') : '', all.filter(a => a.id.startsWith(idOf[kind])), time, kind);
      writeFileSync(tmp, r.md, { mode: 0o600 });
      saved[kind] = r.saved;
    }
    if (!held()) return busy;
    for (const { to, tmp } of made) renameSync(tmp, to);
    return { saved: saved.A, ...(saved.D ? { decided: saved.D } : {}) };
  } finally {
    for (const { tmp } of parts) drop(tmp);
    if (held()) drop(lock);
  }
}
