import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {SCREENS} from '../src/screens.ts';
import {sourcePath} from './translations.mjs';

for (const [page, phones] of Object.entries(SCREENS)) {
  test(`the screens of ${page} belong to headings it has`, () => {
    const path = sourcePath(`${page}.mdx`);
    assert.ok(existsSync(path), `docs/${page}.mdx`);
    const ids = [...readFileSync(path, 'utf8').matchAll(/^###? .*\{\/\* #([\w-]+) \*\/\}$/gm)].map((match) => match[1]);
    for (const {sections = {}} of Object.values(phones)) assert.deepEqual(Object.keys(sections).filter((id) => !ids.includes(id)), []);
  });
}
