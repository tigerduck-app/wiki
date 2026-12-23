/**
 * Takes the wiki's app pictures from the phone simulator, in both languages and themes:
 *
 *     bun run capture              every screen
 *     bun run capture class-table  only the named ones
 *
 * Writes static/img/screens/<lang>/<screen>-<theme>.webp. Needs Google Chrome. The clock stands at
 * 10:41 on a Tuesday in Taipei, so the class table and the time machine have a class to show.
 */
import {mkdirSync, writeFileSync} from 'node:fs';
import {chromium, type Page} from 'playwright-core';
import {SIMULATOR_SIZE, SIMULATOR_URL} from '../src/simulator';

const NOW = new Date('2026-12-22T10:41:00+08:00');

const tab = (index: number) => (page: Page) => page.getByRole('tab').nth(index).click();

/** A page behind More, by its place in More's grid. */
const more = (index: number) => async (page: Page) => {
  await tab(4)(page);
  await page.locator('.td-ph-feature:visible').nth(index).click();
};

/** How to reach each screen from Home, the simulator's first screen. */
const SCREENS: Record<string, (page: Page) => Promise<unknown>> = {
  home: async () => {},
  'class-table': tab(1),
  mail: tab(2),
  library: tab(3),
  clubs: async (page) => {
    await tab(1)(page);
    await page.getByRole('button').first().click();
    await page.locator('[role=menuitem], [role=menu] button').nth(1).click();
  },
  assignment: (page) => page.getByText('Homework 3').first().click(),
  calendar: more(2),
  scores: more(4),
  'information-system': more(5),
  bulletins: more(7),
  'empty-classrooms': more(8),
};

const names = process.argv.slice(2);
const unknown = names.filter((name) => !(name in SCREENS));
if (unknown.length) throw new Error(`No screen named ${unknown.join(', ')}; there are ${Object.keys(SCREENS).join(', ')}`);

const screens = names.length ? names : Object.keys(SCREENS);
const browser = await chromium.launch({channel: 'chrome'});

async function capture(lang: string, theme: string) {
  mkdirSync(`static/img/screens/${lang}`, {recursive: true});
  for (const name of screens) {
    const page = await browser.newPage({viewport: SIMULATOR_SIZE, deviceScaleFactor: 2, timezoneId: 'Asia/Taipei'});
    await page.clock.setFixedTime(NOW);
    await page.goto(`${SIMULATOR_URL}?lang=${lang}&theme=${theme}`, {waitUntil: 'networkidle'});
    await SCREENS[name](page);
    await page.waitForTimeout(1200); // the tab's animation, and the glass that pictures the page behind it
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
