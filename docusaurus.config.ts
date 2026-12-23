import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {themes as prismThemes} from 'prism-react-renderer';
import {headScript} from './src/platforms';

const REPO_URL = 'https://github.com/tigerduck-app/wiki';

const config: Config = {
  title: 'TigerDuck Wiki',
  tagline: 'TigerDuck 的功能與使用說明',
  favicon: 'favicon.ico',
  url: 'https://wiki.tigerduck.app',
  baseUrl: '/',
  // Pages are served without a trailing slash, as Workers static assets serves `page.html`.
  trailingSlash: false,
  future: {
    v4: true,
    // @swc/html unpacks itself into a cache folder, and refuses every one on Cloudflare's build machines.
    faster: {swcHtmlMinimizer: false},
  },

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  i18n: {
    defaultLocale: 'zh-Hant',
    locales: ['zh-Hant', 'zh-Hans', 'en'],
    localeConfigs: {
      'zh-Hant': {label: '繁中', htmlLang: 'zh-Hant-TW'},
      'zh-Hans': {label: '简中', htmlLang: 'zh-Hans-CN'},
      en: {label: 'English'},
    },
  },

  clientModules: ['./src/motion.ts'],

  headTags: [
    // The site has its own dark theme: Dark Reader leaves it as it is.
    {tagName: 'meta', attributes: {name: 'darkreader-lock'}},
    {tagName: 'script', attributes: {}, innerHTML: headScript},
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl: `${REPO_URL}/edit/main/`,
          editLocalizedFiles: true,
          admonitions: {keywords: ['steps', 'qa'], extendDefaults: true},
        },
        blog: false,
        pages: false,
        theme: {customCss: './src/css/custom.css'},
      } satisfies Preset.Options,
    ],
  ],

  markdown: {mermaid: true},

  themes: [
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      {hashed: true, language: ['en', 'zh'], docsRouteBasePath: '/', indexBlog: false},
    ],
  ],

  themeConfig: {
    image: 'img/og-image.png',
    colorMode: {respectPrefersColorScheme: true},
    navbar: {
      title: 'TigerDuck Wiki',
      logo: {alt: '', src: 'img/logo.png'},
      items: [
        {type: 'docSidebar', sidebarId: 'user', label: '使用說明', position: 'left'},
        {type: 'docSidebar', sidebarId: 'dev', label: '開發者', position: 'left'},
        {type: 'custom-platform', position: 'right'},
        {type: 'localeDropdown', position: 'right'},
      ],
    },
    footer: {
      links: [
        {label: '官網', href: 'https://tigerduck.app'},
        {label: '下載 App', href: 'https://tigerduck.app/download'},
        {label: 'Discord', href: 'https://tigerduck.app/discord'},
        {label: 'GitHub', href: 'https://github.com/tigerduck-app'},
      ],
    },
    prism: {theme: prismThemes.github, darkTheme: prismThemes.dracula},
  } satisfies Preset.ThemeConfig,
};

export default config;
