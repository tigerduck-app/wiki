/** Where a page's Markdown is (src/agents.ts): an address that ends in a slash has its in `index.md`. */
export const markdownOf = (permalink: string): string => `${permalink}${permalink.endsWith('/') ? 'index' : ''}.md`;

/** The Markdown at an address of this site. */
export async function readMarkdown(address: string): Promise<string> {
  const answer = await fetch(address);
  // The development server answers with its own page.
  if (!answer.ok || answer.headers.get('content-type')?.includes('html')) throw new Error(`No Markdown at ${address}`);
  return answer.text();
}
