/**
 * Opens every screen of src/screens.ts in the live simulator and lists the ones that fail:
 *
 *     bun run screens
 *
 * The simulator says nothing about a name it does not know and stays on Home, so a screen with the same
 * elements as Home counts as one. Needs Google Chrome.
 */
import {createServer} from 'node:http';
import type {AddressInfo} from 'node:net';
import {chromium} from 'playwright-core';
import {SCREENS} from '../src/screens';
import {PHONES, SIMULATOR_URL, type Phone} from '../src/simulator';

const screens = (phone: Phone) =>
  [...new Set(Object.values(SCREENS).flatMap(({[phone]: {top, sections = {}}}) => [top, ...Object.values(sections)]))].filter((screen) => screen !== 'home');
const waiting = {ios: screens('ios'), android: screens('android')};
const count = PHONES.map((phone) => waiting[phone].length + 1).join(' and ');
const failed: string[] = [];

const host = createServer(({url}, response) => {
  response.setHeader('content-type', 'text/html');
  response.end(`<!doctype html><script type="module" src="${SIMULATOR_URL}/embed.js"></script>
    <tigerduck-simulator platform="${url?.slice(1)}" style="width: 434px"></tigerduck-simulator>
    <script>
      addEventListener('ready', () => (window.count = (window.count ?? 0) + 1), true);
    </script>`);
}).listen(0);
const browser = await chromium.launch({channel: 'chrome'});

async function work(phone: Phone) {
  const page = await browser.newPage({viewport: {width: 460, height: 960}});
  let screen = 'home';
  page.on('console', (message) => {
    // A screen without a picture to show while it loads opens all the same.
    if (message.type() === 'error' && !message.location().url.includes('/posters/')) failed.push(`${phone} ${screen}: ${message.text()}`);
  });
  await page.goto(`http://localhost:${(host.address() as AddressInfo).port}/${phone}`);
  const ready = (count: number) => page.waitForFunction((count) => (window as unknown as {count?: number}).count === count, count, {timeout: 30_000});
  await ready(1);
  // The simulator's own list of what is on its screen, from its tools for comparing it with the app.
  const elements = () => page.frames()[1].evaluate(() => JSON.stringify((window as unknown as {__simulator: {elements(): unknown}}).__simulator.elements()));
  const home = await elements();
  for (let count = 2; (screen = waiting[phone].shift() ?? ''); count++) {
    await page.locator('tigerduck-simulator').evaluate((phone, screen) => phone.setAttribute('screen', screen), screen);
    await ready(count);
    if ((await elements()) === home) failed.push(`${phone} ${screen}: shows Home`);
  }
}

try {
  await Promise.all(PHONES.flatMap((phone) => Array.from({length: 4}, () => work(phone))));
} finally {
  await browser.close();
  host.close();
}
console.log(failed.length ? failed.join('\n') : `All ${count} screens open.`);
process.exitCode = failed.length ? 1 : 0;
