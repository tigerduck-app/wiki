import type {ReactNode} from 'react';
import AdmonitionTypes from '@theme-original/Admonition/Types';
import type {Props} from '@theme/Admonition';

/** `:::steps` around a numbered list: the numbers become circles on a line. */
function Steps({children}: Props): ReactNode {
  return <div className="steps">{children}</div>;
}

/** `:::qa[The question]`. The question is no real heading, which the table of contents would list. */
function Qa({title, children}: Props): ReactNode {
  return (
    <section className="qa">
      <p className="qa-question" role="heading" aria-level={3}>
        {title}
      </p>
      {children}
    </section>
  );
}

export default {...AdmonitionTypes, steps: Steps, qa: Qa};
