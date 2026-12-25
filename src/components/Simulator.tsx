import type {ReactNode} from 'react';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Translate from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ThemedImage from '@theme/ThemedImage';
import {useShowPhone} from '@site/src/components/Phone';
import {SIMULATOR_SIZE} from '@site/src/simulator';
import styles from './Simulator.module.css';

/** The top of a page where the phone has no column: a picture of `screen` (from scripts/capture.ts) that opens it. */
export default function Simulator({screen, alt}: {screen: string; alt: string}): ReactNode {
  const {metadata} = useDoc();
  const {i18n} = useDocusaurusContext();
  const show = useShowPhone();
  const images = useBaseUrl(`/img/screens/${i18n.currentLocale === 'en' ? 'en' : 'zh'}/${screen}`);
  return (
    <button type="button" className={styles.card} onClick={() => show({screen, title: metadata.title})}>
      <ThemedImage
        className={styles.image}
        alt={alt}
        {...SIMULATOR_SIZE}
        sources={{light: `${images}-light.webp`, dark: `${images}-dark.webp`}}
      />
      <span className={`button button--primary ${styles.start}`}>
        <Translate id="simulator.start">查看預覽</Translate>
      </span>
    </button>
  );
}
