/** Where the phone simulator lives: `embed.js` defines its element, and `ios/` and `android/` are the screens alone. */
export const SIMULATOR_URL = 'https://simulator.tigerduck.app';

/** Android's phone stands for both editions of the app, and the Mac's readers see the iPhone. */
export type Phone = 'ios' | 'android';
export const PHONES: Phone[] = ['ios', 'android'];
/** Whose readers see it, for `data-for`. */
export const READERS: Record<Phone, string> = {ios: 'ios mac', android: 'android fdroid'};
/** Each lays its screen out at this size, in CSS pixels. */
export const SCREEN_SIZE = {ios: {width: 402, height: 874}, android: {width: 412, height: 915}};

/** The screens there are pictures of (scripts/capture.ts), by the iPhone's names, and what Android calls them. */
export const PICTURES: Record<string, string> = {
  home: 'home',
  'class-table': 'classtable',
  mail: 'mail',
  library: 'library',
  clubs: 'clubs-subscribe',
  'course-home-assignment': 'assignment',
  calendar: 'calendar',
  scores: 'scores',
  'information-system': 'information',
  announcements: 'bulletins',
  'empty-classrooms': 'classrooms',
};
