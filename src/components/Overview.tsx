import type {ComponentType, CSSProperties, ReactNode, SVGProps} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ThemedImage from '@theme/ThemedImage';
import {SIMULATOR_SIZE} from '@site/src/simulator';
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
const DETAILS: Record<string, {top: number; centered?: boolean}> = {
  home: {top: 140},
  'class-table': {top: 262},
  'course-home-assignment': {top: 138},
  calendar: {top: 228},
  scores: {top: 318},
  announcements: {top: 110},
  mail: {top: 164},
  library: {top: 166, centered: true},
  'empty-classrooms': {top: 118},
  'information-system': {top: 178},
  clubs: {top: 124},
};

function usePictures(): string {
  const {i18n} = useDocusaurusContext();
  return useBaseUrl(`/img/screens/${i18n.currentLocale === 'en' ? 'en' : 'zh'}`);
}

/** Decoration: the words beside it say what it shows. */
function Screen({name, lazy}: {name: string; lazy?: boolean}): ReactNode {
  const pictures = usePictures();
  return (
    <ThemedImage
      alt=""
      loading={lazy ? 'lazy' : undefined}
      {...SIMULATOR_SIZE}
      sources={{light: `${pictures}/${name}-light.webp`, dark: `${pictures}/${name}-dark.webp`}}
    />
  );
}

/** The top of the overview: its content beside the app on phones and a watch. */
export function Hero({children}: {children: ReactNode}): ReactNode {
  const pictures = usePictures();
  return (
    <div className={styles.hero}>
      <div className={styles.words}>{children}</div>
      <div className={styles.devices}>
        {['home', 'class-table', 'library'].map((name) => (
          <div key={name} className={styles.phone}>
            <Screen name={name} />
          </div>
        ))}
        <img className={styles.watch} src={`${pictures}/watch.webp`} alt="" width={320} height={320} />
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
      <div
        className={styles.visual}
        data-centered={detail?.centered}
        style={detail && ({'--top': `${(-100 * detail.top) / SIMULATOR_SIZE.height}%`} as CSSProperties)}>
        {screen ? <Screen name={screen} lazy /> : Icon && <Icon aria-hidden />}
      </div>
      <div className={styles.text}>{children}</div>
    </div>
  );
}
