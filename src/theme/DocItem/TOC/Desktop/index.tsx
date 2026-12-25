import type {ReactNode} from 'react';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Desktop from '@theme-original/DocItem/TOC/Desktop';
import {PhoneColumn} from '@site/src/components/Phone';
import {SCREENS} from '@site/src/screens';

/** The page's contents, or on a wide window the phone with the contents folded above it. */
export default function DocItemTOCDesktop(): ReactNode {
  const {metadata} = useDoc();
  return (
    <>
      {metadata.id in SCREENS && <PhoneColumn key={metadata.id} />}
      <Desktop />
    </>
  );
}
