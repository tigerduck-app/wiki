/**
 * Takes the wiki's app pictures from the phone simulator, in both languages and themes:
 *
 *     bun run capture              every picture
 *     bun run capture class-table  only the named screens
 *
 * Writes static/img/screens/<lang>/<screen>-<theme>.webp. Needs Google Chrome.
 */
import {mkdirSync, writeFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {SIMULATOR_SIZE, SIMULATOR_URL} from '../src/simulator';

/** The screens the overview, the share pictures and the top of a page show, by the simulator's names. */
const SCREENS = [
  'home',
  'class-table',
  'mail',
  'library',
  'clubs',
  'course-home-assignment',
  'calendar',
  'scores',
  'information-system',
  'announcements',
  'empty-classrooms',
];

const names = process.argv.slice(2);
const unknown = names.filter((name) => !SCREENS.includes(name));
if (unknown.length) throw new Error(`No picture named ${unknown.join(', ')}; there are ${SCREENS.join(', ')}`);

const screens = names.length ? names : SCREENS;
const browser = await chromium.launch({channel: 'chrome'});

async function capture(lang: string, theme: string) {
  mkdirSync(`static/img/screens/${lang}`, {recursive: true});
  for (const name of screens) {
    const page = await browser.newPage({viewport: SIMULATOR_SIZE, deviceScaleFactor: 2});
    await page.goto(`${SIMULATOR_URL}/ios/?${new URLSearchParams({lang, theme, screen: name})}`);
    // The way to the screen, its icons, and the glass. The network says nothing: the simulator goes on fetching its other screens.
    await page.waitForTimeout(5000);
    const session = await page.context().newCDPSession(page);
    const {data} = await session.send('Page.captureScreenshot', {
      format: 'webp',
      quality: 85,
      clip: {x: 0, y: 0, ...SIMULATOR_SIZE, scale: 2},
    });
    writeFileSync(`static/img/screens/${lang}/${name}-${theme}.webp`, Buffer.from(data, 'base64'));
    await page.close();
  }
}

try {
  await Promise.all(['zh', 'en'].flatMap((lang) => ['light', 'dark'].map((theme) => capture(lang, theme))));
} finally {
  await browser.close();
}
