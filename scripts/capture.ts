/**
 * Takes the wiki's app pictures from the phone simulator, of both phones, in both languages and themes:
 *
 *     bun run capture              every picture
 *     bun run capture class-table  only the named screens, by their names in PICTURES
 *
 * Writes static/img/screens/<lang>/<phone>/<screen>-<theme>.webp. Needs Google Chrome.
 */
import {mkdirSync, writeFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {PHONES, PICTURES, SCREEN_SIZE, SIMULATOR_URL, type Phone} from '../src/simulator';

const names = process.argv.slice(2);
const unknown = names.filter((name) => !(name in PICTURES));
if (unknown.length) throw new Error(`No picture named ${unknown.join(', ')}; there are ${Object.keys(PICTURES).join(', ')}`);

const screens = names.length ? names : Object.keys(PICTURES);
const browser = await chromium.launch({channel: 'chrome'});

async function capture(phone: Phone, lang: string, theme: string) {
  const size = SCREEN_SIZE[phone];
  mkdirSync(`static/img/screens/${lang}/${phone}`, {recursive: true});
  for (const name of screens) {
    const page = await browser.newPage({viewport: size, deviceScaleFactor: 2});
    await page.goto(`${SIMULATOR_URL}/${phone}/?${new URLSearchParams({lang, theme, screen: phone === 'android' ? PICTURES[name] : name})}`);
    // The way to the screen, its icons, and the glass. The network says nothing: the simulator goes on fetching its other screens.
    await page.waitForTimeout(5000);
    const session = await page.context().newCDPSession(page);
    const {data} = await session.send('Page.captureScreenshot', {
      format: 'webp',
      quality: 85,
      clip: {x: 0, y: 0, ...size, scale: 2},
    });
    writeFileSync(`static/img/screens/${lang}/${phone}/${name}-${theme}.webp`, Buffer.from(data, 'base64'));
    await page.close();
  }
}

try {
  await Promise.all(PHONES.flatMap((phone) => ['zh', 'en'].flatMap((lang) => ['light', 'dark'].map((theme) => capture(phone, lang, theme)))));
} finally {
  await browser.close();
}
