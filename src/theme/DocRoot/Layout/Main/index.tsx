import type {ReactNode} from 'react';
import Main from '@theme-original/DocRoot/Layout/Main';
import Footer from '@theme-original/Footer';
import type {Props} from '@theme/DocRoot/Layout/Main';
import {PhoneStage} from '@site/src/components/Phone';

/** Stands the phone beside the pages, and ends their column with the footer. Below both columns, the footer would push the sidebar up and cut it short. */
export default function MainWithPhoneAndFooter({children, ...props}: Props): ReactNode {
  return (
    <Main {...props}>
      <PhoneStage>{children}</PhoneStage>
      <Footer />
    </Main>
  );
}
