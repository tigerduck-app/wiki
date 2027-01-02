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
bun run translations            # the pages each language lacks or has from an older source
bun run capture                 # retake the app pictures from the phone simulator; needs Google Chrome
bun run screens                 # check that the simulator has every screen of src/screens.ts; needs Google Chrome
```

## Layout

| Path | What |
|---|---|
| `docs/` | The pages, in Traditional Chinese: the source of every translation. |
| `i18n/<locale>/` | Translations. A page without one is shown in Traditional Chinese with a notice. |
| `docs/dev/` | The developer section: what no single repository holds. Everything else stays in each repository. |
| `sidebars.ts` | The order of the pages. |
| `SYNC.md` | The app versions the pages describe, and how to update them after a release. |
| `src/platforms.ts` | The platforms, and the script that picks one before the first paint. |
| `src/simulator.ts` | The phone simulator's address, the two phones, and the screens there are pictures of. |
| `src/screens.ts` | The simulator screen beside each page and section, for the iPhone and for Android. |
| `src/motion.ts` | Plays the animations of `custom.css` when a page opens or a link leads to a heading. |
| `src/components/Overview.tsx` | The overview's top and its cards. Icons are from Tabler Icons (MIT). |
| `scripts/translations.mjs` | Which translations are missing or outdated. |
| `scripts/og.ts` | Draws the picture each page's link shows when shared. |
| `src/theme/DocItem/Metadata/` | The share tags, the card with buttons on Discord, and where an AI agent finds the page as Markdown. |
| `src/agents.ts` | Writes each page as Markdown (`/scores.md`), `llms.txt` and `llms-full.txt` when the site is built. |
| `static/_headers`, `static/robots.txt` | What Cloudflare sends with the Markdown, and what crawlers may use. |
| `static/.well-known/` | A skill that tells an AI agent how to read the wiki, and the lists agents look for it in. After a change to the skill, `bun run test` names its new digest. |
| `src/webmcp.ts` | Lets an agent in the reader's browser list the pages and read one. |

## Markdown for agents

A page answers with its Markdown at its own address too, when the request says `Accept: text/markdown`. Static files cannot look at a request, so two URL rewrite rules of the `tigerduck.app` zone do it (Cloudflare dashboard, **Rules** > **Overview** > **URL Rewrite Rule**), for this site and tigerduck.app together:

| Rule | Custom filter expression | Path, rewrite to, dynamic |
|---|---|---|
| Markdown of the front pages | `any(http.request.headers["accept"][*] contains "text/markdown") and ((http.host eq "wiki.tigerduck.app" and http.request.uri.path in {"/" "/en/" "/zh-Hans/"}) or (http.host eq "tigerduck.app" and http.request.uri.path eq "/"))` | `concat(http.request.uri.path, "index.md")` |
| Markdown of the other pages | `any(http.request.headers["accept"][*] contains "text/markdown") and ((http.host eq "wiki.tigerduck.app" and not ends_with(http.request.uri.path, "/") and not http.request.uri.path contains "." and not http.request.uri.path in {"/en" "/zh-Hans" "/search" "/en/search" "/zh-Hans/search"}) or (http.host eq "tigerduck.app" and http.request.uri.path in {"/download" "/terms" "/tigersync" "/delete-account" "/contributors" "/privacy-policy" "/privacy-policy/ios" "/privacy-policy/macos" "/privacy-policy/android" "/privacy-policy/fdroid" "/privacy-policy/web"}))` | `concat(http.request.uri.path, ".md")` |

A new page of tigerduck.app needs its address in the second rule; a new page of the wiki needs nothing.

## Writing a page

- Explain why, not only how: say what TigerDuck does in the background, which systems it connects to and for what reason.
- Take every statement from the released apps' code, not from their READMEs. Leave out what is only on `dev`, and a reason nobody confirmed. Quote labels as `zh-Hant.json` in [app-translation](https://github.com/tigerduck-app/app-translation) has them.
- Put steps that differ in `<Platform is="ios mac android fdroid">`, naming the platforms they are for, with its content on lines of its own. Keep headings outside: the table of contents lists them on every platform.
- When a platform lacks the whole feature, leave it out of the page's `platforms` front matter, and the page says so.
- The phone beside a page opens on the page's screen, and a button beside a heading shows the section's. The screens are in `src/screens.ts`, by page, phone and heading id. Android and F-Droid readers see the Android phone, the others the iPhone. On a narrow window the button opens the phone over the page.
- `<Simulator screen="library" alt="..." />` at the top of a page is a picture from `static/img/screens/` that opens the phone on a narrow window.
- Put what a reader must not miss in a notice with a title of its own: `:::tip[預設密碼是身分證字號]`, or `info`, `warning` and `danger`. `:::steps` around a numbered list draws the steps on a line, and `:::qa[問題]` makes a question card whose answer starts hidden.
- A new page gets a card on the overview: `<Card screen="library">` with a picture from `static/img/screens/`, whose part to show is in `DETAILS`, or `<Card icon="bell">` when the simulator cannot show the feature. Do not make a picture up.
- After adding a page or changing a title, run `bun run og <page>` on a Mac to draw its share picture.
- In a table of what has what, write `<Yes />`, `<Partly />` and `<No />` instead of words. `<No>原因</No>` shows the reason when a reader points at the symbol or taps it. When the reason is unknown, write 「尚未支援」.
- The Markdown for AI agents is made from the page itself. A new component needs its words there, in `toMarkdown` of `src/agents.ts`: the build stops at one it does not know.
- Give facts and reasons. Leave out reassurance, scenes, and a clause that repeats the obvious result of the one before it.
- Give each heading an English id, `## 匯出 {/* #export */}`. The apps link to pages and headings, so keep both addresses once published.

## Translating a page

Change `docs/` first. A pull request may leave the translations for later: the page keeps its older text in the other languages, and the checks list it.

- Keep the lines of the source: each line of a translation is the same line of `docs/`. `bun run test` compares headings, notices, links, lists and tables.
- The translation is in `i18n/<locale>/docusaurus-plugin-content-docs/current/`, and its `source` front matter names the source it was made from. For an outdated page, `bun run translations` prints the `git diff` command that shows what changed since.
- Quote labels as `en.json` and `zh-Hans.json` in app-translation have them.
- When the page matches the source again, record it: `bun run translations stamp i18n/en/docusaurus-plugin-content-docs/current/library.mdx`.

## Links from the apps

`https://wiki.tigerduck.app/library?platform=android` opens a page on a platform, and the wiki remembers it. The values are `ios`, `mac`, `android` and `fdroid`.

## Deploy

Workers Builds deploys `main`: build command `bun run build`, deploy command `bunx wrangler deploy`. By hand: `bun run deploy`.
