import {useEffect, useState, type ReactNode} from 'react';
import Translate, {translate} from '@docusaurus/Translate';
import X from '@site/src/icons/x.svg';
import {PLATFORM_KEY} from '@site/src/platforms';

const DONE_KEY = 'platformHintDone';

/** Points a first-time reader to the platform menu, until they use the menu or close this. */
export function usePlatformHint(): {shown: boolean; dismiss: () => void} {
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return undefined;
    try {
      if (localStorage.getItem(PLATFORM_KEY) || localStorage.getItem(DONE_KEY)) return undefined;
    } catch {
      return undefined; // Storage is blocked: it would come back on every page.
    }
    const timer = setTimeout(() => setShown(true), 1400);
    return () => clearTimeout(timer);
  }, [done]);

  function dismiss() {
    if (!shown) return;
    setShown(false);
    setDone(true);
    localStorage.setItem(DONE_KEY, '1');
  }

  useEffect(() => {
    if (!shown) return undefined;
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && dismiss();
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  });

  return {shown, dismiss};
}

export default function PlatformHint({onClose}: {onClose: () => void}): ReactNode {
  return (
    <div className="platform-hint" role="status">
      <Translate id="platform.hint">選擇裝置，顯示對應的步驟</Translate>
      <button
        type="button"
        onClick={onClose}
        aria-label={translate({id: 'theme.AnnouncementBar.closeButtonAriaLabel', message: '關閉'})}>
        <X aria-hidden />
      </button>
    </div>
  );
}
