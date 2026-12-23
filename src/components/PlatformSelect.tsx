import {useEffect, useState, type ReactNode} from 'react';
import {translate} from '@docusaurus/Translate';
import {platformLabel} from '@site/src/platformLabel';
import {PLATFORM_KEY, PLATFORMS, type Platform} from '@site/src/platforms';

/** The navbar's platform switch. `mobile` is the copy in the side menu: the bar already shows one. */
export default function PlatformSelect({mobile}: {mobile?: boolean}): ReactNode {
  const [platform, setPlatform] = useState<Platform>('ios');
  useEffect(() => setPlatform(document.documentElement.dataset.platform as Platform), []);
  if (mobile) return null;

  function choose(next: Platform) {
    setPlatform(next);
    document.documentElement.dataset.platform = next;
    try {
      localStorage.setItem(PLATFORM_KEY, next);
    } catch {
      // Storage is blocked: the choice lasts until the page is left.
    }
  }

  return (
    <select
      className="platform-select"
      aria-label={translate({id: 'platform.select', message: '平台'})}
      value={platform}
      onChange={(event) => choose(event.target.value as Platform)}>
      {PLATFORMS.map((id) => (
        <option key={id} value={id}>
          {platformLabel(id)}
        </option>
      ))}
    </select>
  );
}
