/** Where a page's Markdown is (src/agents.ts): an address that ends in a slash has its in `index.md`. */
export const markdownOf = (permalink: string): string => `${permalink}${permalink.endsWith('/') ? 'index' : ''}.md`;
