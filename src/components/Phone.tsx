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
import {createPortal} from 'react-dom';
import {useColorMode} from '@docusaurus/theme-common';
import {useActiveDocContext, useDoc} from '@docusaurus/plugin-content-docs/client';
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

/** The simulator, on `screen`, where it goes again with every other `asked`. It runs while it is in view, and takes care itself of the way to another screen. */
function Phone({phone: platform, screen, asked, onEscape}: {phone: PhoneName; screen: string; asked: unknown; onEscape?: () => void}): ReactNode {
  const {colorMode} = useColorMode();
  const {i18n} = useDocusaurusContext();
  const phone = useRef<HTMLElement & {again?: () => void}>(null);
  useEffect(() => {
    // Offline, the phone's place stays empty and the page reads on.
    import(/* webpackIgnore: true */ `${SIMULATOR_URL}/embed.js`).catch(() => {});
  }, []);
  // Also where that is the same screen: it goes back there from wherever the reader went in it.
  useEffect(() => phone.current?.again?.(), [asked]);
  return (
    <tigerduck-simulator
      ref={phone}
      platform={platform}
      screen={screen}
      lang={i18n.currentLocale === 'en' ? 'en' : 'zh'}
      theme={colorMode}
      label={translate({id: 'simulator.title', message: 'TigerDuck 模擬器'})}
      onescape={onEscape}
    />
  );
}

/** The page's contents, folded so that the phone has the room. `list` is where the page puts them. */
function Contents({list}: {list: (place: HTMLElement | null) => void}): ReactNode {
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
        ref={list}
        className={`${styles.list} thin-scrollbar`}
      />
    </details>
  );
}

/** What the page puts into the column beside it. */
export function PhoneContents(): ReactNode {
  const {toc} = useDoc();
  const {contents} = useContext(Stage);
  // Its own class: the theme's contents, which a narrower window shows, are highlighted by theirs.
  return (
    contents &&
    createPortal(
      <div onClick={(event) => (event.target as Element).closest('a') && contents.closest('details')?.removeAttribute('open')}>
        <TOCItems toc={toc} linkClassName="table-of-contents__link phone-contents" linkActiveClassName="table-of-contents__link--active" />
      </div>,
      contents,
    )
  );
}

type Preview = {screen: string; title: string; id?: string};
const Stage = createContext<{shown?: Preview; show: (preview: Preview) => void; contents?: HTMLElement | null}>({show: () => {}});

/**
 * The pages of the docs, with one phone for all of them: taken out of the document, the simulator would start anew with
 * every page. Beside a page whose sections have screens it stands in a column, on the page's screen until a section's is
 * asked for. Where there is no room for that it comes up over the page when asked for, and waits out of sight when closed.
 */
export function PhoneStage({children}: {children: ReactNode}): ReactNode {
  const page = useActiveDocContext(undefined).activeDoc?.id ?? '';
  const [asked, show] = useState<Preview & {page: string}>();
  const [contents, setContents] = useState<HTMLElement | null>(null);
  const wide = useWide();
  const phone = usePhone();
  const dialog = useRef<HTMLDialogElement>(null);
  // Another page begins with its own screen.
  const shown = asked?.page === page ? asked : undefined;
  const screens = SCREENS[page]?.[phone];
  /** What the phone shows while the page has nothing for it. The other platform's has screens of its own. */
  const last = useRef<{phone: PhoneName; beside?: string; over?: Preview}>({phone});
  if (last.current.phone !== phone) last.current = {phone};
  if (screens) last.current.beside = screens.sections?.[shown?.id ?? ''] ?? screens.top;
  if (shown && wide === false) last.current.over = shown;
  const {beside, over} = last.current;
  useEffect(() => {
    if (shown && !wide) dialog.current?.showModal();
    else dialog.current?.close();
  }, [shown]);
  // A tablet turned on its side does not open the sheet, nor does the way back to this page.
  useEffect(() => show(undefined), [wide, page]);
  const close = () => dialog.current?.close();
  return (
    <Stage value={{shown, show: (preview) => show({...preview, page}), contents}}>
      <div className={screens && styles.split}>
        <div>{children}</div>
        <div className={styles.column} hidden={!screens}>
          <Contents list={setContents} />
          {/* The other platform's is another phone, on the same section if it has a screen for it. */}
          <div className={styles.stand}>{wide && beside && <Phone key={phone} phone={phone} screen={beside} asked={shown ?? page} />}</div>
        </div>
      </div>
      {over && !wide && (
        <dialog
          ref={dialog}
          className={styles.sheet}
          aria-label={over.title}
          onClose={() => show(undefined)}
          onClick={(event) => event.target === event.currentTarget && close()}>
          <div className={styles.bar}>
            <strong>{over.title}</strong>
            <button type="button" className="clean-btn" onClick={close} aria-label={translate({id: 'simulator.close', message: '關閉'})}>
              <X aria-hidden />
            </button>
          </div>
          <div className={styles.stand}>
            <Phone key={phone} phone={phone} screen={over.screen} asked={over} onEscape={close} />
          </div>
        </dialog>
      )}
    </Stage>
  );
}

/** Shows a screen on the phone. */
export function useShowPhone(): (preview: Preview) => void {
  return useContext(Stage).show;
}

/** A heading with a button that shows its section's screen on the phone. */
export function PhoneHeading(props: ComponentProps<typeof MDXHeading>): ReactNode {
  const {metadata, toc} = useDoc();
  const {shown, show} = useContext(Stage);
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
