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
import {SIMULATOR_URL} from '../src/simulator';

const screens = [...new Set(Object.values(SCREENS).flatMap(({top, sections = {}}) => [top, ...Object.values(sections)]))];
const waiting = screens.filter((screen) => screen !== 'home');
const failed: string[] = [];

const host = createServer((_, response) => {
  response.setHeader('content-type', 'text/html');
  response.end(`<!doctype html><script type="module" src="${SIMULATOR_URL}/embed.js"></script>
    <tigerduck-simulator style="width: 434px"></tigerduck-simulator>
    <script>
      addEventListener('ready', () => (window.count = (window.count ?? 0) + 1), true);
    </script>`);
}).listen(0);
const browser = await chromium.launch({channel: 'chrome'});

async function work() {
  const page = await browser.newPage({viewport: {width: 460, height: 920}});
  let screen = 'home';
  page.on('console', (message) => {
    // A screen without a picture to show while it loads opens all the same.
    if (message.type() === 'error' && !message.location().url.includes('/posters/')) failed.push(`${screen}: ${message.text()}`);
  });
  await page.goto(`http://localhost:${(host.address() as AddressInfo).port}`);
  const ready = (count: number) => page.waitForFunction((count) => (window as unknown as {count?: number}).count === count, count, {timeout: 30_000});
  await ready(1);
  // The simulator's own list of what is on its screen, from its tools for comparing it with the app.
  const elements = () => page.frames()[1].evaluate(() => JSON.stringify((window as unknown as {__simulator: {elements(): unknown}}).__simulator.elements()));
  const home = await elements();
  for (let count = 2; (screen = waiting.shift() ?? ''); count++) {
    await page.locator('tigerduck-simulator').evaluate((phone, screen) => phone.setAttribute('screen', screen), screen);
    await ready(count);
    if ((await elements()) === home) failed.push(`${screen}: shows Home`);
  }
}

try {
  await Promise.all(Array.from({length: 5}, work));
} finally {
  await browser.close();
  host.close();
}
console.log(failed.length ? failed.join('\n') : `All ${screens.length} screens open.`);
process.exitCode = failed.length ? 1 : 0;
