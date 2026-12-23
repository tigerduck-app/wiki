import type {ReactNode} from 'react';
import AdmonitionTypes from '@theme-original/Admonition/Types';
import type {Props} from '@theme/Admonition';

/** `:::steps` around a numbered list: the numbers become circles on a line. */
function Steps({children}: Props): ReactNode {
  return <div className="steps">{children}</div>;
}

/** `:::qa[The question]`: the answer stays hidden until the reader opens it. */
function Qa({title, children}: Props): ReactNode {
  return (
    <details className="qa">
      <summary>{title}</summary>
      <div className="qa-answer">{children}</div>
    </details>
  );
}

export default {...AdmonitionTypes, steps: Steps, qa: Qa};
