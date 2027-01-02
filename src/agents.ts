/**
 * The wiki for AI agents, written beside the HTML of each language when the site is built: every page as
 * Markdown (`/scores.md` for `/scores`), `llms.txt`, the list of them (https://llmstxt.org), and
 * `llms-full.txt`, all of them in one file. Nothing of it exists on the development server.
 */
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, posix} from 'node:path';
import type {LoadContext, Plugin} from '@docusaurus/types';
import {markdownOf} from './markdownOf.ts';

type Words = Record<string, string>;
type Doc = {id: string; title: string; description: string; source: string; permalink: string; frontMatter: {platforms?: string[]}};
type Item = {type: string; id?: string; label?: string; items?: Item[]};

const PLATFORMS = ['ios', 'mac', 'android', 'fdroid'];

/** What the components say in Traditional Chinese, by the ids code.json translates them with. */
const SAID: Words = {
  'platform.ios': 'iPhone／iPad',
  'platform.mac': 'Mac',
  'platform.android': 'Android',
  'platform.fdroid': 'Android（F-Droid）',
  'mark.yes': '有',
  'mark.partly': '部分',
  'mark.no': '沒有',
  'notice.unsupported': '{platform} 沒有這個功能。',
  'notice.untranslated': '這一頁尚未翻譯，先顯示繁體中文。',
  'theme.admonition.info': '補充',
  'theme.admonition.tip': '提示',
  'theme.admonition.warning': '注意',
  'theme.admonition.danger': '危險',
};

/** What only these files say. */
const WORDS: Record<string, Words> = {
  'zh-Hant': {
    and: '、',
    colon: '：',
    reason: '（$）',
    page: '網頁',
    versions: '適用版本',
    index: '所有頁面的索引',
    platforms: '以平台名稱開頭的引用區塊，只適用該平台。',
    about:
      'TigerDuck 是國立臺灣科技大學（臺科大，NTUST）的學生開發的開源校園 App，支援 iPhone、iPad、Mac、Apple Watch、Android 和 Wear OS，不是學校的官方服務。這裡是它的使用說明和開發文件。',
    each: '下面每一頁都是 Markdown。去掉網址結尾的 `.md` 就是給人看的網頁，引用時請使用網頁的網址。',
    full: '全部頁面的內容',
    site: '官網',
    languages: '其他語言',
    developers: '開發者',
  },
  'zh-Hans': {
    and: '、',
    colon: '：',
    reason: '（$）',
    page: '网页',
    versions: '适用版本',
    index: '所有页面的索引',
    platforms: '以平台名称开头的引用区块，只适用该平台。',
    about:
      'TigerDuck 是国立台湾科技大学（台科大，NTUST）的学生开发的开源校园 App，支持 iPhone、iPad、Mac、Apple Watch、Android 和 Wear OS，不是学校的官方服务。这里是它的使用说明和开发文档。',
    each: '下面每一页都是 Markdown。去掉网址结尾的 `.md` 就是给人看的网页，引用时请使用网页的网址。',
    full: '全部页面的内容',
    site: '官网',
    languages: '其他语言',
    developers: '开发者',
  },
  en: {
    and: ', ',
    colon: ': ',
    reason: ' ($)',
    page: 'Web page',
    versions: 'Describes',
    index: 'Index of all pages',
    platforms: 'A quote that starts with the name of a platform applies to that platform only.',
    about:
      'TigerDuck is an open-source campus app made by students of the National Taiwan University of Science and Technology (NTUST, Taiwan Tech) for iPhone, iPad, Mac, Apple Watch, Android and Wear OS. It is not an official service of the university. This is its user guide and developer documentation.',
    each: 'Each page below is Markdown. Its address without `.md` is the web page for people: cite that one.',
    full: 'The text of all pages',
    site: 'Website',
    languages: 'Other languages',
    developers: 'Developers',
  },
};

/** The last line of the block of code that begins at line `at`, if one does: the same mark, as long or longer. */
function codeEnd(lines: string[], at: number): number | undefined {
  const mark = lines[at].match(/^\s*(`{3,}|~{3,})/)?.[1];
  if (!mark) return undefined;
  const closes = new RegExp(`^\\s*${mark[0]}{${mark.length},}\\s*$`);
  const end = lines.findIndex((text, next) => next > at && closes.test(text));
  if (end < 0) throw new Error(`Nothing closes the code: ${lines[at]}`);
  return end;
}

/** The line that closes what line `from` opens, past the same kind nested in it. */
function closing(lines: string[], from: number, opens: RegExp, closes: RegExp): number {
  for (let at = from + 1, depth = 1; at < lines.length; at++) {
    at = codeEnd(lines, at) ?? at;
    if (closes.test(lines[at]) && --depth === 0) return at;
    if (opens.test(lines[at])) depth++;
  }
  throw new Error(`Nothing closes line ${from + 1}: ${lines[from]}`);
}

/** The body of one of this wiki's MDX pages as plain Markdown. `address` gives the full address of a link. */
export function toMarkdown(mdx: string, words: Words, address: (link: string) => string): string {
  const values: Words = {};
  let level = 1;

  const mark = (name: string, reason?: string) =>
    words[`mark.${name.toLowerCase()}`] + (reason ? words.reason.replace('$', () => reason) : '');
  const prose = (text: string) => {
    const out = text
      .replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all)
      .replace(/<(Yes|Partly|No) \/>/g, (_, name) => mark(name))
      .replace(/<(Partly|No)>(.*?)<\/\1>/g, (_, name, reason) => mark(name, reason))
      .replace(/<\/?kbd>|<(span|div) className="[^"]*">|<\/(span|div)>/g, '')
      .replace(/\]\(([^)\s]+)\)/g, (_, link) => `](${address(link)})`);
    if (/^\s*:::|<\/?[A-Za-z]|\{\/\*/.test(out)) throw new Error(`No Markdown for: ${text}`);
    return out;
  };
  /** Code, between as many backticks at its end as at its start, stays as it is. */
  const inline = (text: string) =>
    text.replace(/(`+)(?!`).*?(?<!`)\1(?!`)|[^`]+/g, (part, ticks) => (ticks ? part : prose(part)));

  function render(lines: string[]): string[] {
    const out: string[] = [];
    for (let at = 0; at < lines.length; at++) {
      const line = lines[at];
      const indent = line.match(/^\s*/)![0];
      /** What is inside the block that opens here, rendered; `at` moves to its end. */
      const inside = (opens: RegExp, closes: RegExp) => {
        const end = closing(lines, at, opens, closes);
        const inner = lines.slice(at + 1, end).map((text) => (text.startsWith(indent) ? text.slice(indent.length) : text));
        at = end;
        return inner;
      };
      const quote = (title: string, inner: string[]) =>
        out.push(...[`**${title}**`, '', ...trim(render(inner))].map((text) => `${indent}> ${text}`.trimEnd()));

      const end = codeEnd(lines, at);
      if (end) {
        out.push(...lines.slice(at, end + 1));
        at = end;
        continue;
      }
      const value = line.match(/^export const (\w+) = "(.*)";$/);
      const platform = line.match(/^\s*<Platform is="([^"]+)">$/);
      const notice = line.match(/^\s*:::(\w+)(?:\[(.*)\])?$/);
      const heading = line.match(/^(#+) (.*?)(?: \{\/\* #([\w-]+) \*\/\})?$/);
      if (value) {
        values[value[1]] = value[2];
      } else if (platform) {
        const names = platform[1].split(' ').map((id) => words[`platform.${id}`]);
        quote(names.join(words.and), inside(/^\s*<Platform /, /^\s*<\/Platform>$/));
      } else if (notice) {
        const [, kind, title] = notice;
        const inner = inside(/^\s*:::\w/, /^\s*:::$/);
        if (kind === 'steps') out.push(...render(inner).map((text) => (text ? indent + text : text)));
        // A question is one step below the section it is in, and does not count as a section.
        else if (kind === 'qa') out.push(`${'#'.repeat(level + 1)} ${inline(title)}`, '', ...trim(render(inner)));
        else quote(inline(title ?? words[`theme.admonition.${kind}`]), inner);
      } else if (/^<Card /.test(line)) {
        const [link, ...text] = inside(/^(?!)/, /^<\/Card>$/).filter(Boolean);
        out.push(`- ${inline(link)}${words.colon}${inline(text.join(' '))}`);
      } else if (heading) {
        level = heading[1].length;
        out.push(`${heading[1]} ${inline(heading[2])}${heading[3] ? ` {#${heading[3]}}` : ''}`);
      } else if (!/^<(\/?(Hero|Cards)|Simulator .*\/)>$/.test(line)) {
        out.push(inline(line).trimEnd());
      }
    }
    return out;
  }

  const body = mdx.replace(/^---\n[\s\S]*?\n---\n/, '');
  return `${trim(render(body.split('\n'))).join('\n')}\n`;
}

/** Without blank lines at its ends, and with one at most between two lines, except in code. */
function trim(lines: string[]): string[] {
  const kept: string[] = [];
  for (let at = 0; at < lines.length; at++) {
    const end = codeEnd(lines, at) ?? at;
    if (end > at || lines[at] || kept.at(-1)) kept.push(...lines.slice(at, end + 1));
    at = end;
  }
  while (kept.length && !kept.at(-1)) kept.pop();
  return kept;
}

/** The path of a page inside docs/, whichever language's file it is. */
const inDocs = (source: string) => source.replace(/^@site\/(docs|i18n\/[^/]+\/docusaurus-plugin-content-docs\/current)\//, '');

export default function agents({siteDir, siteConfig, i18n, codeTranslations}: LoadContext, {versions}: {versions: string[]}): Plugin {
  const {url, baseUrl} = siteConfig;
  const words: Words = {...SAID, ...codeTranslations, ...WORDS[i18n.currentLocale]};
  let docs: Doc[] = [];
  let sidebars: Record<string, Item[]> = {};

  /** One page: what it is about and applies to, then its text. */
  function page(doc: Doc, permalinks: Map<string, string>): string {
    const mdx = readFileSync(doc.source.replace('@site', siteDir), 'utf8');
    const folder = posix.dirname(inDocs(doc.source));
    const body = toMarkdown(mdx, words, (link) => {
      if (link.startsWith('#')) return url + doc.permalink + link;
      if (link.startsWith('/')) return url + link; // A picture of this site.
      const [path, hash] = link.split('#');
      if (!path.endsWith('.mdx')) return link;
      const permalink = permalinks.get(posix.join(folder, path));
      if (!permalink) throw new Error(`${doc.source}: no page for the link ${link}`);
      return url + permalink + (hash ? `#${hash}` : '');
    });
    const missing = PLATFORMS.filter((id) => !(doc.frontMatter.platforms ?? PLATFORMS).includes(id));
    const facts = [
      `${words.page}${words.colon}${url}${doc.permalink}`,
      ...(doc.id.startsWith('dev/') ? [] : [`${words.versions}${words.colon}${versions.join(words.and)}`]),
      `${words.index}${words.colon}${url}${baseUrl}llms.txt`,
      // As src/theme/DocItem/Content says it.
      ...(i18n.currentLocale !== i18n.defaultLocale && doc.source.startsWith('@site/docs/') ? [words['notice.untranslated']] : []),
      ...missing.map((id) => words['notice.unsupported'].replace('{platform}', words[`platform.${id}`])),
      ...(mdx.includes('<Platform ') ? [words.platforms] : []),
    ];
    return `# ${doc.title}\n\n> ${doc.description}\n\n${facts.map((fact) => `- ${fact}`).join('\n')}\n\n${body.replace(/^# .*\n+/, '')}`;
  }

  return {
    name: 'agents',
    allContentLoaded({allContent}) {
      const {loadedVersions} = allContent['docusaurus-plugin-content-docs'].default as {
        loadedVersions: {docs: Doc[]; sidebars: Record<string, Item[]>}[];
      };
      [{docs, sidebars}] = loadedVersions;
    },
    postBuild({outDir}) {
      const write = (path: string, text: string) => {
        const file = join(outDir, path);
        mkdirSync(dirname(file), {recursive: true});
        writeFileSync(file, text);
      };
      const permalinks = new Map(docs.map((doc) => [inDocs(doc.source), doc.permalink]));
      const pages = new Map(docs.map((doc) => [doc.id, {doc, text: page(doc, permalinks)}]));
      for (const {doc, text} of pages.values()) write(markdownOf(doc.permalink).slice(baseUrl.length), text);

      const flat = (items: Item[]): string[] => items.flatMap((item) => (item.items ? flat(item.items) : [item.id!]));
      const list = (ids: string[]) =>
        ids.map((id) => {
          const {doc} = pages.get(id)!;
          return `- [${doc.title}](${url}${markdownOf(doc.permalink)}): ${doc.description}`;
        });
      const loose = (items: Item[]) => flat(items.filter((item) => !item.items));
      const others = i18n.locales.filter((locale) => locale !== i18n.currentLocale);
      write(
        'llms.txt',
        [
          `# ${siteConfig.title}`,
          '',
          `> ${words.about}`,
          '',
          words.each,
          '',
          `- ${words.versions}${words.colon}${versions.join(words.and)}`,
          `- ${words.full}${words.colon}${url}${baseUrl}llms-full.txt`,
          `- ${words.site}${words.colon}https://tigerduck.app`,
          `- ${words.languages}${words.colon}${others
            .map((locale) => `[${i18n.localeConfigs[locale].label}](${url}${locale === i18n.defaultLocale ? '/' : `/${locale}/`}llms.txt)`)
            .join(words.and)}`,
          ...Object.entries(sidebars).flatMap(([name, items]) => [
            '',
            `## ${name === 'dev' ? words.developers : pages.get('index')!.doc.title}`,
            '',
            ...list(loose(items)),
            ...items.flatMap((item) => (item.items ? ['', `## ${item.label}`, '', ...list(flat(item.items))] : [])),
          ]),
          '',
        ].join('\n'),
      );
      write('llms-full.txt', Object.values(sidebars).flatMap(flat).map((id) => pages.get(id)!.text).join('\n---\n\n'));
    },
  };
}
