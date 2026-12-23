# TigerDuck Wiki

What [TigerDuck](https://tigerduck.app) can do and how to use it, plus an overview for developers. Built with Docusaurus and served from Cloudflare Workers static assets at [wiki.tigerduck.app](https://wiki.tigerduck.app).

Terms are in [GLOSSARY.md](GLOSSARY.md), decisions in [adr/](adr/).

## Commands

```sh
bun install
bun run start                   # Traditional Chinese, reloads on change; no search
bun run start --locale en       # another language
bun run build && bun run serve  # every language, with search
bun run typecheck
bun run test
bun run capture                 # retake the app pictures from the phone simulator; needs Google Chrome
```

## Layout

| Path | What |
|---|---|
| `docs/` | The pages, in Traditional Chinese: the source of every translation. |
| `i18n/<locale>/` | Translations. A page without one is shown in Traditional Chinese with a notice. |
| `sidebars.ts` | The order of the pages. |
| `src/platforms.ts` | The platforms, and the script that picks one before the first paint. |
| `src/simulator.ts` | The phone simulator's address. |
| `scripts/capture.ts` | The screens it takes pictures of, and how to reach each. |

## Writing a page

- Take every statement from the apps' code, not from their READMEs, and quote labels as `zh-Hant.json` in [app-translation](https://github.com/tigerduck-app/app-translation) has them.
- Put steps that differ in `<Platform is="ios mac android fdroid">`, naming the platforms they are for, with its content on lines of its own. Keep headings outside: the table of contents lists them on every platform.
- When a platform lacks the whole feature, leave it out of the page's `platforms` front matter, and the page says so.
- `<Simulator screen="library" alt="...">` shows a picture that turns into the live simulator. Its content says how to reach the screen from Home, where the simulator starts.
- Give each heading an English id, `## 匯出 {/* #export */}`. The apps link to pages and headings, so keep both addresses once published.

## Links from the apps

`https://wiki.tigerduck.app/library?platform=android` opens a page on a platform, and the wiki remembers it. The values are `ios`, `mac`, `android` and `fdroid`.

## Deploy

Workers Builds deploys `main`: build command `bun run build`, deploy command `bunx wrangler deploy`. By hand: `bun run deploy`.
