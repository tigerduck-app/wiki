import type {ComponentType, ReactNode, SVGProps} from 'react';
import Screen, {usePictures} from '@site/src/components/Screen';
import {READERS, type Phone} from '@site/src/simulator';
import Bell from '@site/src/icons/bell.svg';
import ClipboardCheck from '@site/src/icons/clipboard-check.svg';
import DeviceWatch from '@site/src/icons/device-watch.svg';
import HourglassHigh from '@site/src/icons/hourglass-high.svg';
import LayoutGrid from '@site/src/icons/layout-grid.svg';
import Palette from '@site/src/icons/palette.svg';
import Qrcode from '@site/src/icons/qrcode.svg';
import Refresh from '@site/src/icons/refresh.svg';
import Users from '@site/src/icons/users.svg';
import styles from './Overview.module.css';

/** For the features the simulator has no picture of. From Tabler Icons, see src/icons/LICENSE. */
const ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  bell: Bell,
  'clipboard-check': ClipboardCheck,
  'device-watch': DeviceWatch,
  'hourglass-high': HourglassHigh,
  'layout-grid': LayoutGrid,
  palette: Palette,
  qrcode: Qrcode,
  refresh: Refresh,
  users: Users,
};

/** Where a card's picture starts on the screen, in the simulator's pixels: the part that shows the feature. */
const DETAILS: Record<string, Record<Phone, number> & {centered?: boolean}> = {
  home: {ios: 140, android: 122},
  'class-table': {ios: 262, android: 205},
  'course-home-assignment': {ios: 138, android: 108},
  calendar: {ios: 228, android: 256},
  scores: {ios: 234, android: 350},
  announcements: {ios: 110, android: 104},
  mail: {ios: 164, android: 160},
  library: {ios: 166, android: 166, centered: true},
  'empty-classrooms': {ios: 118, android: 108},
  'information-system': {ios: 178, android: 222},
  clubs: {ios: 120, android: 640},
};

/** An Apple Watch for the iPhone's readers, a Wear OS watch for Android's. The F-Droid edition has no watch app. */
const WATCHES = {
  ios: {for: READERS.ios, width: 317, height: 360},
  android: {for: 'android', width: 320, height: 320},
};

/** The top of the overview: its content beside the app on phones and a watch. */
export function Hero({children}: {children: ReactNode}): ReactNode {
  const pictures = usePictures();
  return (
    <div className={styles.hero}>
      <div className={styles.words}>{children}</div>
      <div className={styles.devices}>
        {['home', 'class-table', 'library'].map((name) => (
          <div key={name} className={styles.phone}>
            <Screen name={name} alt="" />
          </div>
        ))}
        {Object.entries(WATCHES).map(([phone, {for: readers, width, height}]) => (
          <img key={phone} data-for={readers} className={styles.watch} src={`${pictures}/${phone}/watch.webp`} alt="" loading="lazy" {...{width, height}} />
        ))}
      </div>
    </div>
  );
}

/** A grid of `<Card>`s. */
export function Cards({children}: {children: ReactNode}): ReactNode {
  return <div className={styles.cards}>{children}</div>;
}

/** One feature: a detail of its screen, or an icon, over a link and a sentence. The whole card is the link. */
export function Card({screen, icon, children}: {screen?: string; icon?: string; children: ReactNode}): ReactNode {
  const Icon = icon ? ICONS[icon] : undefined;
  if (!screen && !Icon) throw new Error(`<Card icon="${icon}">: no such icon; there are ${Object.keys(ICONS).join(', ')}`);
  const detail = screen ? DETAILS[screen] : undefined;
  if (screen && !detail) throw new Error(`<Card screen="${screen}">: add the part to show to DETAILS`);
  return (
    <div className={styles.card} data-kind={screen ? 'screen' : 'icon'}>
      <div className={styles.visual} data-centered={detail?.centered}>
        {/* Decoration: the words below it say what it shows. */}
        {screen ? <Screen name={screen} alt="" tops={detail} /> : Icon && <Icon aria-hidden />}
      </div>
      <div className={styles.text}>{children}</div>
    </div>
  );
}
