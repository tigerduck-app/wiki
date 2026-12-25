import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type DetailedHTMLProps,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import Translate, {translate} from '@docusaurus/Translate';
import {useColorMode} from '@docusaurus/theme-common';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import MDXHeading from '@theme/MDXComponents/Heading';
import TOCItems from '@theme/TOCItems';
import Platform from '@site/src/components/Platform';
import DeviceMobile from '@site/src/icons/device-mobile.svg';
import X from '@site/src/icons/x.svg';
import {SCREENS, screenOf} from '@site/src/screens';
import {SIMULATOR_URL} from '@site/src/simulator';
import styles from './Phone.module.css';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'tigerduck-simulator': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        screen: string;
        theme: string;
        label: string;
        onescape?: () => void;
      };
    }
  }
}

/** Phone.module.css has the same width. */
const WIDE = '(min-width: 1200px)';

/** Whether the phone has a column beside the page. `undefined` until the browser has the page. */
export function useWide(): boolean | undefined {
  return useSyncExternalStore(
    (changed) => {
      const query = matchMedia(WIDE);
      query.addEventListener('change', changed);
      return () => query.removeEventListener('change', changed);
    },
    () => matchMedia(WIDE).matches,
    () => undefined,
  );
}

/** The simulator, on `screen`. It runs while it is in view, and shows another screen without a new start. */
function Phone({screen, onEscape}: {screen: string; onEscape?: () => void}): ReactNode {
  const {colorMode} = useColorMode();
  const {i18n} = useDocusaurusContext();
  useEffect(() => {
    // Offline, the phone's place stays empty and the page reads on.
    import(/* webpackIgnore: true */ `${SIMULATOR_URL}/embed.js`).catch(() => {});
  }, []);
  return (
    <tigerduck-simulator
      screen={screen}
      lang={i18n.currentLocale === 'en' ? 'en' : 'zh'}
      theme={colorMode}
      label={translate({id: 'simulator.title', message: 'TigerDuck 模擬器'})}
      onescape={onEscape}
    />
  );
}

function Note(): ReactNode {
  return (
    <Platform is="mac android fdroid">
      <p className={styles.note}>
        <Translate id="simulator.iphone">畫面為 iPhone 版</Translate>
      </p>
    </Platform>
  );
}

/** The id of the section being read: the last heading above the middle of the window. */
function useSection(): string | undefined {
  const [section, setSection] = useState<string>();
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      // The last sections never reach the middle.
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const line = window.innerHeight * (end ? 1 : 0.45);
      const above = [...document.querySelectorAll<HTMLElement>('.markdown :is(h2, h3)[id]')].filter(
        (heading) => heading.offsetParent && heading.getBoundingClientRect().top < line,
      );
      setSection(window.scrollY > 0 ? above.at(-1)?.id : undefined);
    };
    const later = () => {
      frame ||= requestAnimationFrame(look);
    };
    look();
    addEventListener('scroll', later, {passive: true});
    addEventListener('resize', later);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', later);
      removeEventListener('resize', later);
    };
  }, []);
  return section;
}

/** The value, once it has not changed for `ms`. */
function useSettled<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}

/** The page's contents, folded to the name of the section being read. */
function Contents({section}: {section?: string}): ReactNode {
  const {toc, metadata} = useDoc();
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (event: Event) => {
      const {current} = details;
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !current?.contains(event.target as Node)) current?.removeAttribute('open');
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, []);
  return (
    <details ref={details} className={styles.contents}>
      {/* The headings' HTML, as the theme's own contents show it. */}
      <summary dangerouslySetInnerHTML={{__html: toc.find(({id}) => id === section)?.value ?? metadata.title}} />
      <div
        className={`${styles.list} thin-scrollbar`}
        onClick={(event) => (event.target as Element).closest('a') && details.current?.removeAttribute('open')}>
        {/* Its own class: the theme's contents, which a narrower window shows, are highlighted by theirs. */}
        <TOCItems
          toc={toc}
          linkClassName="table-of-contents__link phone-contents"
          linkActiveClassName="table-of-contents__link--active"
        />
      </div>
    </details>
  );
}

/** The column beside a page whose sections have screens: one phone, on the screen of the section being read. */
export function PhoneColumn(): ReactNode {
  const {metadata, toc} = useDoc();
  const section = useSection();
  const at = toc.findIndex(({id}) => id === section);
  const above = toc.slice(0, at + 1).filter(({level}) => level === 2).at(-1)?.id;
  // Not each section a quick scroll passes.
  const screen = useSettled(screenOf(metadata.id, [section, above]), 250);
  return (
    <div className={styles.column}>
      <Contents section={section} />
      <div className={styles.stand}>{useWide() && screen && <Phone screen={screen} />}</div>
      <Note />
    </div>
  );
}

const Show = createContext<(screen: string, title: string) => void>(() => {});

/** Where there is no room beside the page, the phone comes up over it when asked for, and is gone when closed. */
export function PhoneSheet({children}: {children: ReactNode}): ReactNode {
  const [shown, setShown] = useState<{screen: string; title: string}>();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (shown) dialog.current?.showModal();
  }, [shown]);
  const close = () => dialog.current?.close();
  return (
    <Show value={(screen, title) => setShown({screen, title})}>
      {children}
      {shown && (
        <dialog
          ref={dialog}
          className={styles.sheet}
          aria-label={shown.title}
          onClose={() => setShown(undefined)}
          onClick={(event) => event.target === event.currentTarget && close()}>
          <div className={styles.bar}>
            <strong>{shown.title}</strong>
            <button type="button" className="clean-btn" onClick={close} aria-label={translate({id: 'simulator.close', message: '關閉'})}>
              <X aria-hidden />
            </button>
          </div>
          <div className={styles.stand}>
            <Phone screen={shown.screen} onEscape={close} />
          </div>
          <Note />
        </dialog>
      )}
    </Show>
  );
}

/** Opens the phone on `screen`. */
export function useShowPhone(): (screen: string, title: string) => void {
  return useContext(Show);
}

/** A heading with a button to its section's screen, where the phone has no column. */
export function PhoneHeading(props: ComponentProps<typeof MDXHeading>): ReactNode {
  const {metadata, toc} = useDoc();
  const show = useShowPhone();
  const screen = SCREENS[metadata.id]?.sections?.[props.id ?? ''];
  // Not in the server's HTML, where the search would read it as a part of the heading.
  if (useWide() !== false || !screen) return <MDXHeading {...props} />;
  return (
    <MDXHeading {...props}>
      {props.children}
      <button
        type="button"
        className={styles.open}
        onClick={() => show(screen, toc.find(({id}) => id === props.id)?.value.replace(/<[^>]+>/g, '') ?? metadata.title)}>
        <DeviceMobile aria-hidden />
        <Translate id="simulator.start">試用</Translate>
      </button>
    </MDXHeading>
  );
}
