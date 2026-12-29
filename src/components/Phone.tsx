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
import DeviceMobile from '@site/src/icons/device-mobile.svg';
import X from '@site/src/icons/x.svg';
import {SCREENS} from '@site/src/screens';
import {SIMULATOR_URL, type Phone as PhoneName} from '@site/src/simulator';
import styles from './Phone.module.css';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'tigerduck-simulator': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        platform: PhoneName;
        screen: string;
        theme: string;
        label: string;
        onescape?: () => void;
        ontouched?: () => void;
        onready?: () => void;
        onfailed?: () => void;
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

/** The phone the reader's platform has. */
export function usePhone(): PhoneName {
  return useSyncExternalStore(
    (changed) => {
      const observer = new MutationObserver(changed);
      observer.observe(document.documentElement, {attributeFilter: ['data-platform']});
      return () => observer.disconnect();
    },
    () => (/android|fdroid/.test(document.documentElement.dataset.platform ?? '') ? 'android' : 'ios'),
    () => 'ios',
  );
}

/** As long as Phone.module.css takes to cover the screen. */
const COVER_MS = 200;

/**
 * The simulator, on `screen`. It runs while it is in view.
 *
 * It cuts from one screen to the next, with an empty one in between. So the screen fades out before it is
 * told of another one, and comes back once the simulator says `ready`.
 */
function Phone({phone: platform, screen, asked, onEscape}: {phone: PhoneName; screen: string; asked?: Preview; onEscape?: () => void}): ReactNode {
  const {colorMode} = useColorMode();
  const {i18n} = useDocusaurusContext();
  const phone = useRef<HTMLElement & {start(): void; stop(): void}>(null);
  const [first] = useState(screen);
  const [covered, setCovered] = useState(false);
  /** What the simulator was told to show, and what it is to show by now. */
  const told = useRef(screen);
  const wanted = useRef(screen);
  const opening = useRef(true);
  const started = useRef(false);
  const touched = useRef(false);
  const tell = () => {
    opening.current = true;
    if (wanted.current !== told.current) {
      told.current = wanted.current;
      phone.current?.setAttribute('screen', wanted.current);
      return;
    }
    // Asked for the screen it was told already, it would stay wherever the reader went in it.
    touched.current = false;
    phone.current?.stop();
    phone.current?.start();
  };
  useEffect(() => {
    // Offline, the phone's place stays empty and the page reads on.
    import(/* webpackIgnore: true */ `${SIMULATOR_URL}/embed.js`).catch(() => {});
  }, []);
  useEffect(() => {
    wanted.current = screen;
    if (screen === told.current && !touched.current) {
      if (!opening.current) setCovered(false);
      return;
    }
    // It covers its first start itself.
    if (!started.current) return tell();
    setCovered(true);
    // One at a time: taken back before it has begun, a change of screen never becomes `ready`.
    if (opening.current) return;
    const timer = setTimeout(tell, COVER_MS);
    return () => clearTimeout(timer);
  }, [asked, screen]);
  return (
    <div className={styles.phone}>
      <tigerduck-simulator
        ref={phone}
        platform={platform}
        screen={first}
        lang={i18n.currentLocale === 'en' ? 'en' : 'zh'}
        theme={colorMode}
        label={translate({id: 'simulator.title', message: 'TigerDuck 模擬器'})}
        onescape={onEscape}
        ontouched={() => {
          touched.current = true;
        }}
        onready={() => {
          opening.current = false;
          started.current = true;
          if (told.current === wanted.current) setCovered(false);
          else tell();
        }}
        onfailed={() => {
          started.current = false;
          setCovered(false);
        }}
      />
      <div className={styles.cover} data-on={covered || undefined} aria-hidden />
    </div>
  );
}

/** The page's contents, folded so that the phone has the room. */
function Contents(): ReactNode {
  const {toc} = useDoc();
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
      <summary>
        <Translate id="theme.TOCCollapsible.toggleButtonLabel">本頁導覽</Translate>
      </summary>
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

type Preview = {screen: string; title: string; id?: string};
const Shown = createContext<{shown?: Preview; show: (preview: Preview) => void}>({show: () => {}});

/** The column beside a page whose sections have screens: one phone, on the page's screen until a section's is asked for. */
export function PhoneColumn(): ReactNode {
  const {metadata} = useDoc();
  const {shown} = useContext(Shown);
  const phone = usePhone();
  const {top, sections} = SCREENS[metadata.id][phone];
  return (
    <div className={styles.column}>
      <Contents />
      {/* The other platform's is another phone, on the same section if it has a screen for it. */}
      <div className={styles.stand}>{useWide() && <Phone key={phone} phone={phone} screen={sections?.[shown?.id ?? ''] ?? top} asked={shown} />}</div>
    </div>
  );
}

/** Holds the screen a reader asked for. Where there is no room beside the page, the phone comes up over it, and is gone when closed. */
export function PhoneSheet({children}: {children: ReactNode}): ReactNode {
  const [shown, show] = useState<Preview>();
  const wide = useWide();
  const phone = usePhone();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (shown && !wide) dialog.current?.showModal();
  }, [shown]);
  // A tablet turned on its side does not open the sheet.
  useEffect(() => show(undefined), [wide]);
  const close = () => dialog.current?.close();
  return (
    <Shown value={{shown, show}}>
      {children}
      {shown && !wide && (
        <dialog
          ref={dialog}
          className={styles.sheet}
          aria-label={shown.title}
          onClose={() => show(undefined)}
          onClick={(event) => event.target === event.currentTarget && close()}>
          <div className={styles.bar}>
            <strong>{shown.title}</strong>
            <button type="button" className="clean-btn" onClick={close} aria-label={translate({id: 'simulator.close', message: '關閉'})}>
              <X aria-hidden />
            </button>
          </div>
          <div className={styles.stand}>
            <Phone phone={phone} screen={shown.screen} onEscape={close} />
          </div>
        </dialog>
      )}
    </Shown>
  );
}

/** Shows a screen on the phone. */
export function useShowPhone(): (preview: Preview) => void {
  return useContext(Shown).show;
}

/** A heading with a button that shows its section's screen on the phone. */
export function PhoneHeading(props: ComponentProps<typeof MDXHeading>): ReactNode {
  const {metadata, toc} = useDoc();
  const {shown, show} = useContext(Shown);
  const wide = useWide();
  const screen = SCREENS[metadata.id]?.[usePhone()].sections?.[props.id ?? ''];
  // Not in the server's HTML, where the search would read it as a part of the heading.
  if (wide === undefined || !screen) return <MDXHeading {...props} />;
  return (
    <MDXHeading {...props}>
      {props.children}
      <button
        type="button"
        className={styles.open}
        title={translate({id: 'simulator.start', message: '查看預覽'})}
        aria-current={shown?.id === props.id}
        onClick={() => show({screen, id: props.id, title: toc.find(({id}) => id === props.id)?.value.replace(/<[^>]+>/g, '') ?? metadata.title})}>
        <DeviceMobile aria-hidden />
      </button>
    </MDXHeading>
  );
}
