import {useEffect, useState, type ReactNode} from 'react';
import {translate} from '@docusaurus/Translate';
import DropdownNavbarItem from '@theme/NavbarItem/DropdownNavbarItem';
import {platformLabel} from '@site/src/platformLabel';
import {PLATFORM_KEY, PLATFORMS, type Platform} from '@site/src/platforms';

interface Props {
  position?: 'left' | 'right';
  /** The copy in the side menu, which stays out: the bar shows the switch at every width. */
  mobile?: boolean;
}

/** The navbar's platform switch, drawn as the language menu beside it. */
export default function PlatformSelect({mobile, position}: Props): ReactNode {
  const [platform, setPlatform] = useState<Platform>('ios');
  useEffect(() => setPlatform(document.documentElement.dataset.platform as Platform), []);
  if (mobile) return null;

  function choose(next: Platform) {
    setPlatform(next);
    const show = () => {
      document.documentElement.dataset.platform = next;
    };
    // Fades from one platform's text to the other's, where the browser can.
    if (document.startViewTransition) document.startViewTransition(show);
    else show();
    try {
      localStorage.setItem(PLATFORM_KEY, next);
    } catch {
      // Storage is blocked: the choice lasts until the page is left.
    }
  }

  return (
    <DropdownNavbarItem
      // A new menu for each choice: a touch screen would otherwise keep the old one open.
      key={platform}
      className="platform-toggle"
      position={position}
      label={platformLabel(platform)}
      aria-label={`${translate({id: 'platform.select', message: '平台'})}: ${platformLabel(platform)}`}
      items={PLATFORMS.map((id) => ({
        label: platformLabel(id),
        href: `?platform=${id}`,
        className: id === platform ? 'dropdown__link--active' : undefined,
        onClick: (event: React.MouseEvent) => {
          event.preventDefault();
          choose(id);
        },
      }))}
    />
  );
}
