/**
 * Draws the picture a shared link shows, for every page in every language:
 *
 *     bun run og                    every page
 *     bun run og library dev/index  only the named ones
 *
 * Writes static/img/og/<locale>/<page>.jpg, 1200x630. A page shows its title beside the picture or icon
 * of its card on the overview; EXTRA has the pages without a card. Needs Google Chrome, and macOS for its fonts.
 */
import {existsSync, mkdirSync, readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {chromium} from 'playwright-core';
import {pages, translationPath} from './translations.mjs';

const EXTRA: Record<string, {screen?: string; icon?: string}> = {
  index: {screen: 'home'},
  'getting-started': {icon: 'download'},
  tips: {icon: 'bulb'},
  platforms: {icon: 'devices'},
  'dev/index': {icon: 'git-pull-request'},
  'dev/architecture': {icon: 'sitemap'},
  'dev/features': {icon: 'list-details'},
  'dev/conventions': {icon: 'book-2'},
};
const CARD = /<Card (screen|icon)="([\w-]+)">\s+\[[^\]]+\]\(\.\/([\w/-]+)\.mdx\)/g;
const cards = Object.fromEntries(
  [...readFileSync('docs/index.mdx', 'utf8').matchAll(CARD)].map(([, kind, name, page]) => [page, {[kind]: name}]),
);

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const dataUrl = (path: string, type: string) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const logo = dataUrl('static/img/app-icons/TigerDuck.webp', 'image/webp');
const jua = dataUrl('static/fonts/jua-tigerduck.woff2', 'font/woff2');
const wordmark = '<span class="wordmark">TigerDuck</span>';

function section(locale: string, page: string) {
  const label = page.startsWith('dev/') ? '開發者' : '使用說明';
  if (locale === 'zh-Hant') return label;
  return read(`i18n/${locale}/docusaurus-theme-classic/navbar.json`)[`item.label.${label}`].message;
}

function html(locale: string, page: string) {
  const translated = translationPath(locale, `${page}.mdx`);
  const source = existsSync(translated) ? translated : `docs/${page}.mdx`;
  const title = readFileSync(source, 'utf8').match(/^title: (.+)$/m)![1];
  const {screen, icon} = {icon: 'brand-github', ...cards[page], ...EXTRA[page]} as {screen?: string; icon: string};
  const visual = screen
    ? `<img class="phone" src="${dataUrl(`static/img/screens/${locale === 'en' ? 'en' : 'zh'}/ios/${screen}-light.webp`, 'image/webp')}">`
    : `<div class="tile">${readFileSync(`src/icons/${icon}.svg`, 'utf8')}</div>`;
  return `<!doctype html>
<html lang="${locale}">
<meta charset="utf-8">
<style>
  * { margin: 0; box-sizing: border-box; }
  body {
    position: relative; width: 1200px; height: 630px; overflow: hidden; color: #1c1c1e;
    font-family: -apple-system, 'PingFang TC'; -webkit-font-smoothing: antialiased;
    background: radial-gradient(circle at 78% 42%, #ffe48a, #fff3c9 38%, #fffdf6 72%);
  }
  @font-face { font-family: Jua; src: url(${jua}); }
  .wordmark { font-family: Jua; font-size: 1.15em; font-weight: 400; line-height: 1; }
  :lang(zh-Hans) body { font-family: -apple-system, 'PingFang SC'; }
  .words { position: absolute; inset: 72px auto 72px 80px; display: flex; flex-direction: column; width: 640px; }
  .brand { display: flex; align-items: center; gap: 18px; font-size: 30px; font-weight: 600; }
  .brand img { width: 60px; height: 60px; }
  .section { margin-top: auto; color: #8a6a00; font-size: 32px; font-weight: 600; }
  h1 { margin: 10px 0 auto; font-size: 104px; font-weight: 800; line-height: 1.14; text-wrap: balance; }
  .url { color: #6b6b70; font-size: 27px; font-weight: 500; }
  .phone {
    position: absolute; top: 74px; right: 88px; width: 356px; rotate: 5deg;
    border: 9px solid #1c1c1e; border-radius: 58px; box-shadow: 0 30px 70px rgb(90 66 0 / 0.3);
  }
  .tile {
    position: absolute; top: 155px; right: 100px; display: grid; place-items: center; width: 320px; height: 320px;
    background: #fc0; border-radius: 76px; box-shadow: 0 30px 70px rgb(90 66 0 / 0.25);
  }
  .tile svg { width: 184px; height: 184px; stroke-width: 1.6; }
</style>
<div class="words">
  <div class="brand"><img src="${logo}"><span>${wordmark} Wiki</span></div>
  <div class="section">${page === 'index' ? '' : escape(section(locale, page))}</div>
  <h1>${escape(title).replaceAll('-', '-<wbr>').replace(/^TigerDuck/, wordmark)}</h1>
  <div class="url">wiki.tigerduck.app</div>
</div>
${visual}`;
}

const all = pages().map((file) => String(file).replace(/\.mdx$/, ''));
const named = process.argv.slice(2);
const unknown = named.filter((name) => !all.includes(name));
if (unknown.length) throw new Error(`No page named ${unknown.join(', ')}`);

const browser = await chromium.launch({channel: 'chrome'});

async function draw(locale: string) {
  const tab = await browser.newPage({viewport: {width: 1200, height: 630}});
  for (const page of named.length ? named : all) {
    await tab.setContent(html(locale, page), {waitUntil: 'load'});
    // One line if the title fits at 84px or more, else two, as large as fits.
    await tab.evaluate(async () => {
      await document.fonts.ready;
      const title = document.querySelector('h1')!;
      const fits = (size: number, lines: number) => {
        title.style.fontSize = `${size}px`;
        return title.scrollWidth <= title.clientWidth && title.offsetHeight < size * 1.14 * (lines + 0.5);
      };
      for (let size = 104; size >= 84; size -= 4) if (fits(size, 1)) return;
      for (let size = 104; size > 48; size -= 4) if (fits(size, 2)) return;
    });
    const path = resolve('static/img/og', locale, `${page}.jpg`);
    mkdirSync(dirname(path), {recursive: true});
    await tab.screenshot({path, type: 'jpeg', quality: 82});
  }
}

try {
  await Promise.all(['zh-Hant', 'zh-Hans', 'en'].map(draw));
} finally {
  await browser.close();
}
