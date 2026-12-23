import type {ReactNode} from 'react';
import Main from '@theme-original/DocRoot/Layout/Main';
import Footer from '@theme-original/Footer';
import type {Props} from '@theme/DocRoot/Layout/Main';

/** Ends the page's column with the footer. Below both columns, it would push the sidebar up and cut it short. */
export default function MainWithFooter({children, ...props}: Props): ReactNode {
  return (
    <Main {...props}>
      {children}
      <Footer />
    </Main>
  );
}
