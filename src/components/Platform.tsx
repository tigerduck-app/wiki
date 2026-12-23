import type {ReactNode} from 'react';
import {PLATFORMS, type Platform as PlatformId} from '@site/src/platforms';

/**
 * Shows its content on the named platforms only: `<Platform is="ios mac">`. custom.css does the
 * hiding, so the page holds every platform's text. No headings inside: the table of contents would
 * list them on every platform.
 */
export default function Platform({is, children}: {is: string; children: ReactNode}): ReactNode {
  const unknown = is.split(' ').filter((id) => !PLATFORMS.includes(id as PlatformId));
  if (unknown.length) throw new Error(`<Platform is="${is}">: unknown platform ${unknown.join(', ')}`);
  return <div data-for={is}>{children}</div>;
}
