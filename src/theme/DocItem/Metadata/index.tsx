import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import {translate} from '@docusaurus/Translate';
import {PageMetadata} from '@docusaurus/theme-common';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import DocItemMetadata from '@theme-original/DocItem/Metadata';
import {markdownOf} from '@site/src/markdownOf';

/**
 * How a shared link looks: the page's own picture (scripts/og.ts), and a card with buttons on Discord.
 * And where an AI agent finds the page as Markdown and the list of the pages (src/agents.ts).
 */
export default function Metadata(): ReactNode {
  const {metadata} = useDoc();
  const {i18n, siteConfig} = useDocusaurusContext();
  const {withBaseUrl} = useBaseUrlUtils();
  const image = `/img/og/${i18n.currentLocale}/${metadata.id}.jpg`;
  const button = (label: string, url: string) => ({type: 2, style: 5, label, url});

  // Discord shows this in place of the Open Graph card: https://docs.discord.com/developers/link-previews/component-embeds
  const embed = {
    component: {
      type: 17,
      accent_color: 0xffcc00,
      components: [
        {type: 10, content: `## ${metadata.title}\n${metadata.description}`},
        {type: 12, items: [{media: {url: withBaseUrl(image, {absolute: true})}}]},
        {
          type: 1,
          components: [
            button(translate({id: 'embed.open', message: '打開頁面'}), siteConfig.url + metadata.permalink),
            metadata.id.startsWith('dev/')
              ? button('GitHub', 'https://github.com/tigerduck-app')
              : button(translate({id: 'embed.download', message: '下載 App'}), 'https://tigerduck.app/download'),
          ],
        },
      ],
    },
  };

  return (
    <>
      <DocItemMetadata />
      <PageMetadata image={image} />
      <Head>
        <link rel="alternate" type="text/markdown" href={siteConfig.url + markdownOf(metadata.permalink)} />
        <link rel="describedby" type="text/plain" href={withBaseUrl('/llms.txt', {absolute: true})} />
        {/* The name of the site in search results, read from its first page only. */}
        {metadata.permalink === '/' && (
          <script type="application/ld+json">
            {JSON.stringify({'@context': 'https://schema.org', '@type': 'WebSite', name: siteConfig.title, url: `${siteConfig.url}/`})}
          </script>
        )}
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <script id="discord:component-embed" type="application/json">
          {JSON.stringify(embed).replaceAll('<', '\\u003c')}
        </script>
      </Head>
    </>
  );
}
