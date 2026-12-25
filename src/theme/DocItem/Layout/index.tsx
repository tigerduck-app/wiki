import type {ReactNode} from 'react';
import DocItemLayout from '@theme-original/DocItem/Layout';
import type {Props} from '@theme/DocItem/Layout';
import {PhoneSheet} from '@site/src/components/Phone';

export default function Layout(props: Props): ReactNode {
  return (
    <PhoneSheet>
      <DocItemLayout {...props} />
    </PhoneSheet>
  );
}
