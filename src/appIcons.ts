/** The app's icons for websites. Which one is the default is chosen in the backend's portal. */
export const APP_ICONS_API = 'https://api.tigerduck.app/v4/app-icons';
/** How long the answer, and then each picture, may take. */
const WAIT_MS = 3000;

/**
 * The address of the icon the app has now, as tigerduck.app shows it. `folder` holds small copies, for
 * the pictures of the API are near 1 MB each: `cwebp -q 86 -resize 320 320 rounded.png -o <Name>.webp`.
 */
export async function askForAppIcon(folder: string): Promise<string> {
  try {
    const answer = await fetch(APP_ICONS_API, {signal: AbortSignal.timeout(WAIT_MS)});
    const {default: name} = await answer.json();
    if (answer.ok && typeof name === 'string') {
      for (const src of [`${folder}${encodeURIComponent(name)}.webp`, `${APP_ICONS_API}/default/rounded.png`]) {
        const picture = new Image();
        picture.src = src;
        const late = new Promise((resolve) => setTimeout(resolve, WAIT_MS, false));
        if (await Promise.race([picture.decode().then(() => true, () => false), late])) return src;
      }
    }
  } catch {
    // Offline, or the server is.
  }
  return `${folder}TigerDuck.webp`; // The icon the app has always had.
}
