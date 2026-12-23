// No Docusaurus imports here: docusaurus.config.ts reads this file outside the site.
export const PLATFORMS = ['ios', 'mac', 'android', 'fdroid'] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_KEY = 'platform';

/**
 * Runs in <head>, before the first paint, so a page never shows another platform's steps first.
 * The platform comes from `?platform=` (the apps' links), then the last choice, then the device.
 * An iPad says it is a Mac, but a Mac has no touch screen. A device TigerDuck has no app for gets the iPhone's.
 *
 * It also loads the website's fonts, except on Apple's WebKit, which uses the system's as there.
 */
export const headScript = `(function () {
  var known = ${JSON.stringify(PLATFORMS)};
  var pick = function (value) { return known.indexOf(value) >= 0 ? value : null; };
  var asked = pick(new URLSearchParams(location.search).get('platform'));
  var saved = null;
  try {
    if (asked) localStorage.setItem('${PLATFORM_KEY}', asked);
    saved = pick(localStorage.getItem('${PLATFORM_KEY}'));
  } catch (e) {}
  var device = /Android/.test(navigator.userAgent) ? 'android'
    : /Macintosh/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1) ? 'mac'
    : 'ios';
  document.documentElement.dataset.platform = asked || saved || device;
  if (CSS.supports('font', '-apple-system-body')) return;
  var fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;600;700&display=swap';
  document.head.appendChild(fonts);
})();`;
