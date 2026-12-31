import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {afterEach, test} from 'node:test';
import {setImmediate} from 'node:timers/promises';
import {APP_ICONS_API, askForAppIcon} from '../src/appIcons.ts';

const {fetch: realFetch} = globalThis;
afterEach(() => {
  globalThis.fetch = realFetch;
  delete globalThis.Image;
});

/** The icon shown when the API answers `answer` and only the pictures of `there` load. */
function shown(answer, there = []) {
  globalThis.fetch = async () => answer();
  globalThis.Image = class {
    decode = async () => {
      if (there === 'stalled') await new Promise(() => {});
      if (!there.includes(this.src)) throw new Error('no picture');
    };
  };
  return askForAppIcon('/icons/');
}
const names = (name) => () => Response.json({default: name});
const large = `${APP_ICONS_API}/default/rounded.png`;

test('the default icon is shown from its small copy', async () => {
  assert.equal(await shown(names('Naihu'), ['/icons/Naihu.webp', large]), '/icons/Naihu.webp');
});

test('an icon without a small copy is shown from the API', async () => {
  assert.equal(await shown(names('New'), [large]), large);
});

test('the usual icon is shown when the API or its pictures fail', async () => {
  const usual = '/icons/TigerDuck.webp';
  assert.equal(await shown(names('New')), usual);
  assert.equal(await shown(() => new Response('', {status: 502})), usual);
  assert.equal(await shown(() => Response.json({default: 'Naihu'}, {status: 500}), ['/icons/Naihu.webp']), usual);
  assert.equal(await shown(() => Promise.reject(new Error('offline'))), usual);
  assert.ok(existsSync('static/img/app-icons/TigerDuck.webp'));
});

test('pictures that never arrive do not hold the usual icon back', async (t) => {
  t.mock.timers.enable({apis: ['setTimeout']});
  let icon;
  void shown(names('Naihu'), 'stalled').then((found) => (icon = found));
  for (let waits = 0; waits < 2; waits++) {
    await setImmediate();
    assert.equal(icon, undefined);
    t.mock.timers.tick(3000);
  }
  await setImmediate();
  assert.equal(icon, '/icons/TigerDuck.webp');
});
