import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import test from 'node:test';
import {LOCALES, pages} from './translations.mjs';

test('every page has a share picture in every language', () => {
  const missing = ['zh-Hant', ...LOCALES]
    .flatMap((locale) => pages().map((page) => `static/img/og/${locale}/${page.replace(/\.mdx$/, '.jpg')}`))
    .filter((path) => !existsSync(path));
  assert.deepEqual(missing, [], 'draw them with `bun run og <page>`');
});
