import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {LOCALES, blob, pages, sourcePath, state, translationPath} from './translations.mjs';

/** What a line is, without its words: a translation has the same lines as its source, in the same order. */
function shape(line) {
  const links = [...line.matchAll(/\]\(([^)]+)\)/g)].map(([, to]) => (to.startsWith('http') ? 'http' : to)).sort();
  const kind =
    line.match(/^#+ |^:::\w*|^\s*<\/?\w+( (is|screen|icon)="[^"]*")?|^\s*(-|\d+\.) |^\s*```\w*/)?.[0] ??
    (line.startsWith('|') ? `${line.split('|').length} cells` : line.trim() && 'text');
  return [kind, line.match(/\{\/\* #[\w-]+ \*\/\}/)?.[0], ...links].filter(Boolean).join(' ');
}

const body = (path) => readFileSync(path, 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '').trimEnd().split('\n');

test('a stamp is the id git gives the source', () => {
  assert.equal(blob('test content\n'), 'd670460b4b4a');
});

for (const locale of LOCALES) {
  for (const page of pages().filter((name) => state(locale, name).state === 'current')) {
    test(`${locale}/${page} has every part of its source`, () => {
      assert.deepEqual(body(translationPath(locale, page)).map(shape), body(sourcePath(page)).map(shape));
    });
  }
}
