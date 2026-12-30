import type {ReactNode} from 'react';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import {translate} from '@docusaurus/Translate';
import {usePhone, useShowPhone} from '@site/src/components/Phone';
import Screen from '@site/src/components/Screen';
import DeviceMobile from '@site/src/icons/device-mobile.svg';
import {PICTURES} from '@site/src/simulator';
import styles from './Simulator.module.css';

/** The top of a page where the phone has no column: a picture of `screen`, one of PICTURES, that opens it. */
export default function Simulator({screen, alt}: {screen: string; alt: string}): ReactNode {
  const {metadata} = useDoc();
  const show = useShowPhone();
  const phone = usePhone();
  return (
    <button type="button" className={styles.card} onClick={() => show({screen: phone === 'android' ? PICTURES[screen] : screen, title: metadata.title})}>
      <Screen name={screen} alt={alt} className={styles.image} />
      <span className={styles.start} role="img" aria-label={translate({id: 'simulator.start', message: '查看預覽'})}>
        <DeviceMobile aria-hidden />
      </span>
    </button>
  );
}
