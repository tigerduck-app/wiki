import {useState, type ReactNode} from 'react';
import {useColorMode} from '@docusaurus/theme-common';
import Translate, {translate} from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ThemedImage from '@theme/ThemedImage';
import Platform from '@site/src/components/Platform';
import {SIMULATOR_SIZE, SIMULATOR_URL} from '@site/src/simulator';
import styles from './Simulator.module.css';

/**
 * A picture of `screen` (from scripts/capture.ts) that turns into the live simulator when asked.
 * The simulator always starts on Home, so the children say how to reach the screen from there.
 */
export default function Simulator({screen, alt, children}: {screen: string; alt: string; children: ReactNode}): ReactNode {
  const [running, setRunning] = useState(false);
  const {colorMode} = useColorMode();
  const {i18n} = useDocusaurusContext();
  const lang = i18n.currentLocale === 'en' ? 'en' : 'zh';
  const images = useBaseUrl(`/img/screens/${lang}/${screen}`);

  return (
    <figure className={styles.figure}>
      <div className={styles.screen}>
        <ThemedImage
          className={styles.image}
          alt={running ? '' : alt}
          {...SIMULATOR_SIZE}
          sources={{light: `${images}-light.webp`, dark: `${images}-dark.webp`}}
        />
        {running ? (
          <iframe
            ref={(frame) => frame?.focus({preventScroll: true})}
            className={styles.frame}
            {...SIMULATOR_SIZE}
            src={`${SIMULATOR_URL}?lang=${lang}&theme=${colorMode}`}
            title={translate({id: 'simulator.title', message: 'TigerDuck 模擬器'})}
            // The picture stays until the simulator can take its place.
            onLoad={({currentTarget}) => currentTarget.setAttribute('data-ready', '')}
          />
        ) : (
          <button type="button" className={`button button--primary ${styles.start}`} onClick={() => setRunning(true)}>
            <Translate id="simulator.start">試用</Translate>
          </button>
        )}
      </div>
      <figcaption className={styles.caption}>
        {running && children}
        <Platform is="mac android fdroid">
          <Translate id="simulator.iphone">畫面為 iPhone 版</Translate>
        </Platform>
      </figcaption>
    </figure>
  );
}
