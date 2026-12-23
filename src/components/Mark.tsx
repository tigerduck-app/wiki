import type {ReactNode} from 'react';
import {translate} from '@docusaurus/Translate';
import Check from '@site/src/icons/check.svg';
import X from '@site/src/icons/x.svg';

/** The answers in a table of what has what, as symbols. */
export const Yes = (): ReactNode => (
  <Check className="mark mark--yes" role="img" aria-label={translate({id: 'mark.yes', message: '有'})} />
);

export const Partly = (): ReactNode => (
  <svg
    className="mark mark--partly"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    role="img"
    aria-label={translate({id: 'mark.partly', message: '部分'})}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" stroke="none" />
  </svg>
);

export const No = (): ReactNode => (
  <X className="mark mark--no" role="img" aria-label={translate({id: 'mark.no', message: '沒有'})} />
);
