import type {ReactNode} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ThemedImage from '@theme/ThemedImage';
import {PHONES, READERS, SCREEN_SIZE, type Phone} from '@site/src/simulator';

/** Where static/img/screens has the pictures for the reader's language. */
export function usePictures(): string {
  const {i18n} = useDocusaurusContext();
  return useBaseUrl(`/img/screens/${i18n.currentLocale === 'en' ? 'en' : 'zh'}`);
}

/** A picture of a screen, on the reader's phone. `tops` moves it up, by so many of the simulator's pixels. */
export default function Screen({name, alt, className, tops}: {name: string; alt: string; className?: string; tops?: Record<Phone, number>}): ReactNode {
  const pictures = usePictures();
  return PHONES.map((phone) => (
    <ThemedImage
      key={phone}
      data-for={READERS[phone]}
      className={className}
      alt={alt}
      // The other phone's is never in view, so it is not loaded.
      loading="lazy"
      {...SCREEN_SIZE[phone]}
      style={tops && {translate: `0 ${(-100 * tops[phone]) / SCREEN_SIZE[phone].height}%`}}
      sources={{
        light: `${pictures}/${phone}/${name}-light.webp`,
        dark: `${pictures}/${phone}/${name}-dark.webp`,
      }}
    />
  ));
}
