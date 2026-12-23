# Developer docs stay in each repository

Readers may expect the organization's wiki to hold every developer document, but each listed repository keeps its own. A document that changes in the same pull request as the code it describes goes stale far less often than one in another repository. The wiki writes only what no single repository can hold, such as the architecture across repositories and which ones a feature touches, and links to the rest.

ADRs live in `adr/`, not `docs/adr/`, because Docusaurus publishes everything under `docs/`.

## Considered options

- **Move everything into the wiki:** one place to read, but every code change would need a second pull request here.
- **Pull each repository's documents in at build time:** always current, but the build would depend on every repository's file layout, and their links and languages would not fit the site.
