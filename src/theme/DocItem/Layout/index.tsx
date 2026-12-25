import type {ReactNode} from 'react';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import DocItemLayout from '@theme-original/DocItem/Layout';
import type {Props} from '@theme/DocItem/Layout';
import {PhoneSheet} from '@site/src/components/Phone';

export default function Layout(props: Props): ReactNode {
  const {metadata} = useDoc();
  return (
    <PhoneSheet key={metadata.id}>
      <DocItemLayout {...props} />
    </PhoneSheet>
  );
}
