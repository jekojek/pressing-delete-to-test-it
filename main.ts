// Self-Incriminating Bug Lines — make.fun program/v1.
// One bug-report subject line whose reporter is obviously the
// culprit: the app deletes exactly the photos he has been
// pressing delete on, to test it, for a month. The blunder is
// unmistakable to any reader, tech or not. Deterministic output.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const LINE =
  "App deletes every photo I mark 'do not delete' — wait, I have been " +
  'pressing delete to test it for a month.';

function fail(message: string): never {
  console.error(`gate fail: ${message}`);
  process.exit(1);
}

function checkLine(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 200) fail(`entry is ${chars} characters, gate is 1..200`);
  if (text.includes('\n')) fail('entry must be a single line');
  if (text.trim().length === 0) fail('entry must not be blank');
  if (text !== text.trim()) fail('entry must not carry edge whitespace');
  if (text.includes('  ')) fail('entry must not carry double spaces');
  if (/[\u0000-\u001f\u007f]/.test(text)) fail('entry contains control characters');
  // Complaint, self-catch, confession — blunder unmistakable.
  const beats = ['App deletes every photo', "'do not delete' — wait,",
    'I have been pressing delete to test it', 'for a month.'];
  let at = -1;
  for (const beat of beats) {
    const found = text.indexOf(beat);
    if (found < 0) fail(`line is missing beat: ${beat}`);
    if (found <= at) fail(`beat out of order: ${beat}`);
    at = found;
  }
  return chars;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, LINE + '\n', 'utf8');

const written = readFileSync(outPath, 'utf8');
if (!written.endsWith('\n')) fail('entry.txt must end with a newline');
const text = written.slice(0, -1);
const chars = checkLine(text);
console.log(`entry.txt written: ${chars}/200 characters`);
console.log(text);
