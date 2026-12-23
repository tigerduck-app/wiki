// Lists the pages each language lacks, or has from an older source than docs/.
//   bun run translations                      the list, in Markdown
//   bun run translations stamp <page>...      records that these translations match the source now
// A translation's front matter names its source's git blob, so what changed since is
//   git diff <source> HEAD:docs/<page>
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const LOCALES = ['zh-Hans', 'en'];
const STAMP = /^source: (\w+)$/m;

export const pages = () =>
  readdirSync(join(ROOT, 'docs'), {recursive: true}).filter((file) => file.endsWith('.mdx')).sort();

export const sourcePath = (page) => join(ROOT, 'docs', page);
export const translationPath = (locale, page) =>
  join(ROOT, 'i18n', locale, 'docusaurus-plugin-content-docs/current', page);

/** The id `git hash-object` gives, shortened. */
export function blob(content) {
  const bytes = Buffer.from(content);
  return createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex').slice(0, 12);
}

export function state(locale, page) {
  const path = translationPath(locale, page);
  if (!existsSync(path)) return {state: 'missing'};
  const from = readFileSync(path, 'utf8').match(STAMP)?.[1];
  return from === blob(readFileSync(sourcePath(page))) ? {state: 'current'} : {state: 'outdated', from};
}

export function stamp(path, page) {
  const line = `source: ${blob(readFileSync(sourcePath(page)))}`;
  const text = readFileSync(path, 'utf8');
  writeFileSync(path, STAMP.test(text) ? text.replace(STAMP, line) : text.replace(/\n---\n/, `\n${line}\n---\n`));
}

function list() {
  for (const locale of LOCALES) {
    const rows = pages().map((page) => ({page, ...state(locale, page)})).filter((row) => row.state !== 'current');
    console.log(`\n## ${locale}: ${rows.length ? `${rows.length} to translate` : 'up to date'}\n`);
    for (const {page, state: is, from} of rows) {
      console.log(`- ${page}: ${is}${from ? `, \`git diff ${from} HEAD:docs/${page}\`` : ''}`);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, ...files] = process.argv.slice(2);
  if (command === 'stamp') {
    for (const file of files) stamp(file, file.split('/current/')[1]);
  } else {
    list();
  }
}
