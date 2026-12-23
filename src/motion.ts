import type {ClientModule} from '@docusaurus/types';

/** Plays one of custom.css's animations, which a reader who prefers less motion does not get. */
function play(element: Element | null, name: string) {
  element?.classList.add(name);
  element?.addEventListener('animationend', () => element.classList.remove(name), {once: true});
}

const motion: ClientModule = {
  onRouteDidUpdate({location, previousLocation}) {
    const newPage = location.pathname !== previousLocation?.pathname;
    // The first page is on the screen already, as the server's HTML.
    if (previousLocation && newPage) play(document.querySelector('main article'), 'page-enter');
    // Not `:target`, which the browser leaves as it was when a link opens another page's heading.
    if (location.hash && (newPage || location.hash !== previousLocation.hash)) {
      play(document.getElementById(location.hash.slice(1)), 'arrived');
    }
  },
};

export default motion;
