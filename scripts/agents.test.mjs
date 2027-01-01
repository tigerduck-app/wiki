import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import test from 'node:test';
import {toMarkdown} from '../src/agents.ts';
import {LOCALES, pages, sourcePath, translationPath} from './translations.mjs';

const WORDS = {
  'platform.ios': 'iPhone',
  'platform.mac': 'Mac',
  'platform.android': 'Android',
  'platform.fdroid': 'F-Droid',
  'mark.yes': 'yes',
  'mark.partly': 'partly',
  'mark.no': 'no',
  'theme.admonition.info': 'Note',
  and: ', ',
  colon: ': ',
  reason: ' ($)',
};
const convert = (mdx, address = (link) => link) => toMarkdown(mdx, WORDS, address);

test('a platform and a notice become quotes that start with their names, also inside each other', () => {
  const mdx = '---\ntitle: T\n---\n\n<Platform is="ios mac">\n\n:::tip[Why so]\n\nBecause.\n\n:::\n\n</Platform>\n\n:::info\n\nMore.\n\n:::\n';
  assert.equal(convert(mdx), '> **iPhone, Mac**\n>\n> > **Why so**\n> >\n> > Because.\n\n> **Note**\n>\n> More.\n');
});

test('steps are their list, and a question is a heading below its section', () => {
  const mdx = '## FAQ {/* #faq */}\n\n:::qa[Why?]\n\nSo.\n\n:::\n\n:::qa[And?]\n\nYes.\n\n:::\n\n:::steps\n\n1. **One**\n\n   Do it.\n\n:::\n';
  assert.equal(convert(mdx), '## FAQ {#faq}\n\n### Why?\n\nSo.\n\n### And?\n\nYes.\n\n1. **One**\n\n   Do it.\n');
});

test('the marks of a table say what they mean, with their reasons', () => {
  const mdx = 'export const watch = "No watch";\n\n| A | <Yes /> | <No>{watch}</No> | <Partly>Half</Partly> | <No /> |\n';
  assert.equal(convert(mdx), '| A | yes | no (No watch) | partly (Half) | no |\n');
});

test('a card is an item of a list, and code stays as it is', () => {
  const mdx = '<Cards>\n\n<Card icon="bell">\n\n[Home](./home.mdx)\n\nWhat is next\n\n</Card>\n\n</Cards>\n\n```bash\ngit clone <Repo> # {name}\n\n# [x](./y.mdx)\n```\n';
  assert.equal(
    convert(mdx, (link) => `https://x/${link}`),
    '- [Home](https://x/./home.mdx): What is next\n\n```bash\ngit clone <Repo> # {name}\n\n# [x](./y.mdx)\n```\n',
  );
});

test('a link inside code stays as it is', () => {
  assert.equal(convert('`[a](./a.mdx)` and [`b`](./b.mdx)\n', (link) => `https://x/${link}`), '`[a](./a.mdx)` and [`b`](https://x/./b.mdx)\n');
});

test('code ends at its fence, also with a space after it, and has to end', () => {
  assert.equal(convert('```bash\nls\n``` \n\nDone.\n'), '```bash\nls\n``` \n\nDone.\n');
  assert.throws(() => convert('```bash\nls\n'), /Nothing closes the code/);
});

test('code of any length and mark stays as it is, blank lines too', () => {
  const code = '````md\n```bash\n:::\n```\n\n\n<Repo>\n````\n\n~~~\n</Platform>\n\n\n{x}\n~~~\n';
  assert.equal(convert(code), code);
  assert.equal(convert(`<Platform is="mac">\n\n${code}\n</Platform>\n`), `> **Mac**\n>\n${code.trimEnd().replace(/^/gm, '> ').replace(/ $/gm, '')}\n`);
  assert.equal(convert('``[x](./a.mdx) ` <b>`` and [y](./b.mdx)\n', (link) => `https://x/${link}`), '``[x](./a.mdx) ` <b>`` and [y](https://x/./b.mdx)\n');
});

test('a component without a Markdown form stops the build', () => {
  assert.throws(() => convert('<Video src="x" />\n'), /No Markdown for/);
  assert.throws(() => convert('<span data-for="mac">Mac only</span>\n'), /No Markdown for/);
  assert.throws(() => convert('<Platform is="ios">\n\nNever closed.\n'), /Nothing closes line 1/);
});

for (const [language, pathOf] of [['zh-Hant', sourcePath], ...LOCALES.map((locale) => [locale, (page) => translationPath(locale, page)])]) {
  test(`${language}: every page has a Markdown form that keeps its headings, tables and questions`, () => {
    for (const page of pages().filter((page) => existsSync(pathOf(page)))) {
      const mdx = readFileSync(pathOf(page), 'utf8');
      const markdown = convert(mdx);
      const count = (text, pattern) => (text.match(pattern) ?? []).length;
      assert.equal(count(markdown, /^#+ .*\{#[\w-]+\}$/gm), count(mdx, /\{\/\* #[\w-]+ \*\/\}$/gm), `${page}: headings`);
      assert.equal(count(markdown, /^[> ]*\|/gm), count(mdx, /^ *\|/gm), `${page}: table rows`);
      assert.equal(count(markdown, /^[> ]*#+ /gm), count(mdx, /^(#+ |:::qa\[)/gm), `${page}: questions`);
      assert.doesNotMatch(markdown.replace(/(`{3,}|~{3,})[\s\S]*?\1|(`+)(?!`).*?(?<!`)\2(?!`)/g, ''), /undefined|<\/?[A-Za-z]|^[> ]*:::/m, page);
    }
  });
}
