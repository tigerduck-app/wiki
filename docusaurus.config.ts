import {execSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {themes as prismThemes} from 'prism-react-renderer';
import {APP_ICONS_API} from './src/appIcons';
import {headScript} from './src/platforms';

const REPO_URL = 'https://github.com/tigerduck-app/wiki';

const COMMIT = execSync('git rev-parse HEAD', {encoding: 'utf8'}).trim();
const SYNC = readFileSync('SYNC.md', 'utf8');

/** The release of an app that the pages describe, without its `v`. */
function described(repo: string): string {
  const version = SYNC.match(new RegExp(`^\\| ${repo} \\| v(\\S+)`, 'm'))?.[1];
  if (!version) throw new Error(`SYNC.md names no version of ${repo}`);
  return version;
}

const VERSIONS = [`iOS ${described('tigerduck-app')}`, `Android ${described('tigerduck-app-android')}`];

/** Whether git has every commit, which the sitemap's dates need; a build machine may have cloned the last one only. */
function hasHistory(): boolean {
  const shallow = () => execSync('git rev-parse --is-shallow-repository', {encoding: 'utf8'}).trim() === 'true';
  try {
    if (shallow()) execSync('git fetch --unshallow --quiet', {stdio: 'ignore', timeout: 15_000});
  } catch {
    // No network, or no access: a sitemap without dates.
  }
  return !shallow();
}

const config: Config = {
  title: 'TigerDuck Wiki',
  tagline: 'TigerDuck 的功能與使用說明',
  url: 'https://wiki.tigerduck.app',
  baseUrl: '/',
  // Pages are served without a trailing slash, as Workers static assets serves `page.html`.
  trailingSlash: false,
  future: {
    v4: true,
    // @swc/html unpacks itself into a cache folder, and refuses every one on Cloudflare's build machines.
    faster: {swcHtmlMinimizer: false},
    // The default one looks for the sitemap's pages by absolute paths, is given relative ones, and finds no date.
    experimental_vcs: 'git-ad-hoc',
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

  clientModules: ['./src/motion.ts', './src/webmcp.ts'],

  headTags: [
    // The site has its own dark theme: Dark Reader leaves it as it is.
    {tagName: 'meta', attributes: {name: 'darkreader-lock'}},
    {tagName: 'script', attributes: {}, innerHTML: headScript},
    // Not `favicon`, which would undo on every page change what src/theme/Navbar/Logo sets.
    {tagName: 'link', attributes: {rel: 'icon', href: '/favicon.ico'}},
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', href: `${APP_ICONS_API}/default/rounded.png`}},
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
        sitemap: {lastmod: hasHistory() ? 'date' : null, ignorePatterns: ['/search', '/*/search']},
      } satisfies Preset.Options,
    ],
  ],

  plugins: [['./src/agents.ts', {versions: VERSIONS}]],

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
      copyright: [
        `<a href="${REPO_URL}/commit/${COMMIT}" target="_blank" rel="noopener noreferrer">Wiki ${COMMIT.slice(0, 7)}</a>`,
        ...VERSIONS,
      ].join(' · '),
    },
    prism: {theme: prismThemes.github, darkTheme: prismThemes.dracula},
  } satisfies Preset.ThemeConfig,
};

export default config;
