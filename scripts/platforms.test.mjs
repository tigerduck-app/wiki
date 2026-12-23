import assert from 'node:assert/strict';
import test from 'node:test';
import {headScript} from '../src/platforms.ts';

/** Runs the <head> script in a page with this address, stored choice and browser. */
function run({search = '', saved = null, userAgent = 'iPhone', maxTouchPoints = 5, blocked = false}) {
  const store = {platform: saved};
  const root = {dataset: {}};
  const localStorage = {
    getItem: (key) => {
      if (blocked) throw new Error('blocked');
      return store[key];
    },
    setItem: (key, value) => {
      if (blocked) throw new Error('blocked');
      store[key] = value;
    },
  };
  const page = {
    location: {search},
    localStorage,
    navigator: {userAgent, maxTouchPoints},
    document: {documentElement: root},
    CSS: {supports: () => true},
  };
  new Function(...Object.keys(page), headScript)(...Object.values(page));
  return {shown: root.dataset.platform, saved: store.platform};
}

test('the address wins over the last choice, and is remembered', () => {
  assert.deepEqual(run({search: '?platform=fdroid', saved: 'mac'}), {shown: 'fdroid', saved: 'fdroid'});
});

test('the last choice wins over the device', () => {
  assert.equal(run({saved: 'mac', userAgent: 'Linux; Android 16'}).shown, 'mac');
});

test('a first visit follows the device, and is not stored as a choice', () => {
  assert.deepEqual(run({userAgent: 'Linux; Android 16'}), {shown: 'android', saved: null});
  assert.equal(run({}).shown, 'ios');
  assert.equal(run({userAgent: 'Macintosh', maxTouchPoints: 0}).shown, 'mac');
  assert.equal(run({userAgent: 'Macintosh'}).shown, 'ios', 'an iPad');
  assert.equal(run({userAgent: 'Windows NT 10.0', maxTouchPoints: 10}).shown, 'ios');
});

test('unknown values are ignored', () => {
  assert.equal(run({search: '?platform=windows', saved: 'symbian'}).shown, 'ios');
});

test('blocked storage still shows a platform', () => {
  assert.equal(run({search: '?platform=mac', blocked: true}).shown, 'mac');
});
