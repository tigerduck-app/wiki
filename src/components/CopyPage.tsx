import {useState, type ReactNode} from 'react';
import Translate, {translate} from '@docusaurus/Translate';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Check from '@site/src/icons/check.svg';
import Copy from '@site/src/icons/copy.svg';
import Markdown from '@site/src/icons/markdown.svg';
import {markdownOf} from '@site/src/markdownOf';

async function read(address: string): Promise<Blob> {
  const answer = await fetch(address);
  if (!answer.ok) throw new Error(`${address}: ${answer.status}`);
  return new Blob([await answer.text()], {type: 'text/plain'});
}

/** Copies the page as Markdown, for a question to an AI, and links to it. The development server has none of it. */
export default function CopyPage(): ReactNode {
  const address = markdownOf(useDoc().metadata.permalink);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      // Safari copies only what the click itself asks for, so the text is a promise in it.
      await navigator.clipboard.write([new ClipboardItem({'text/plain': read(address)})]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // No access to the clipboard: the text itself, to copy by hand.
      window.location.assign(address);
    }
  }

  const view = translate({id: 'copyPage.view', message: '以 Markdown 檢視'});
  return (
    <div className="copy-page">
      <button type="button" onClick={copy} title={translate({id: 'copyPage.title', message: '複製這一頁的 Markdown'})}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        <span aria-live="polite">
          {copied ? <Translate id="copyPage.copied">已複製</Translate> : <Translate id="copyPage.copy">複製頁面</Translate>}
        </span>
      </button>
      <a href={address} title={view} aria-label={view}>
        <Markdown aria-hidden />
      </a>
    </div>
  );
}
