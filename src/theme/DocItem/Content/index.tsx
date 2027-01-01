import type {ReactNode} from 'react';
import Translate from '@docusaurus/Translate';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Admonition from '@theme/Admonition';
import DocItemContent from '@theme-original/DocItem/Content';
import type {Props} from '@theme/DocItem/Content';
import CopyPage from '@site/src/components/CopyPage';
import Platform from '@site/src/components/Platform';
import {platformLabel} from '@site/src/platformLabel';
import {PLATFORMS} from '@site/src/platforms';

/** The page's content below two notices, not translated yet and not on the reader's platform, and the button that copies it. */
export default function Content(props: Props): ReactNode {
  const {metadata, frontMatter} = useDoc();
  const {i18n} = useDocusaurusContext();
  // Docusaurus serves the original file from docs/ when a locale has no translation of it.
  const untranslated = i18n.currentLocale !== i18n.defaultLocale && metadata.source.startsWith('@site/docs/');
  const supported = (frontMatter as {platforms?: string[]}).platforms ?? PLATFORMS;

  return (
    <>
      {untranslated && (
        <Admonition type="info">
          <Translate id="notice.untranslated">這一頁尚未翻譯，先顯示繁體中文。</Translate>
        </Admonition>
      )}
      {PLATFORMS.filter((id) => !supported.includes(id)).map((id) => (
        <Platform key={id} is={id}>
          <Admonition type="warning">
            <Translate id="notice.unsupported" values={{platform: platformLabel(id)}}>
              {'{platform} 沒有這個功能。'}
            </Translate>
          </Admonition>
        </Platform>
      ))}
      {!frontMatter.hide_title && <CopyPage />}
      <DocItemContent {...props} />
    </>
  );
}
