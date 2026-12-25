import type {ComponentProps} from 'react';
import MDXComponents from '@theme-original/MDXComponents';
import {No, Partly, Yes} from '@site/src/components/Mark';
import {Card, Cards, Hero} from '@site/src/components/Overview';
import {PhoneHeading} from '@site/src/components/Phone';
import Platform from '@site/src/components/Platform';
import Simulator from '@site/src/components/Simulator';

export default {
  ...MDXComponents,
  h2: (props: ComponentProps<'h2'>) => <PhoneHeading as="h2" {...props} />,
  h3: (props: ComponentProps<'h3'>) => <PhoneHeading as="h3" {...props} />,
  Card,
  Cards,
  Hero,
  No,
  Partly,
  Platform,
  Simulator,
  Yes,
};
