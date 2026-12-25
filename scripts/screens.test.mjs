import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {SCREENS, screenOf} from '../src/screens.ts';
import {sourcePath} from './translations.mjs';

for (const [page, {sections = {}}] of Object.entries(SCREENS)) {
  test(`the screens of ${page} belong to headings it has`, () => {
    const path = sourcePath(`${page}.mdx`);
    assert.ok(existsSync(path), `docs/${page}.mdx`);
    const ids = [...readFileSync(path, 'utf8').matchAll(/^###? .*\{\/\* #([\w-]+) \*\/\}$/gm)].map((match) => match[1]);
    assert.deepEqual(Object.keys(sections).filter((id) => !ids.includes(id)), []);
  });
}

test('a section without a screen keeps the one it is in, or the page\'s', () => {
  assert.equal(screenOf('mail', ['search', 'read']), 'mail-search-results');
  assert.equal(screenOf('mail', ['flag', 'organize']), 'mail-swipe-actions');
  assert.equal(screenOf('mail', ['faq', undefined]), 'mail');
  assert.equal(screenOf('mail', [undefined, undefined]), 'mail');
  assert.equal(screenOf('widgets', ['add', undefined]), undefined);
});
