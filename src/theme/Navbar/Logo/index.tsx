import {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {askForAppIcon} from '@site/src/appIcons';

let current: string | undefined;
let asked: Promise<string> | undefined;

/** The theme's takes the title from the config as plain text, which cannot set the name in its own font. */
export default function NavbarLogo() {
  const folder = useBaseUrl('/img/app-icons/');
  const [icon, setIcon] = useState(current);

  useEffect(() => {
    if (icon) return;
    asked ??= askForAppIcon(folder).then((found) => {
      document.querySelector('link[rel="icon"]')?.setAttribute('href', found);
      return (current = found);
    });
    void asked.then(setIcon);
  }, [icon, folder]);

  return (
    <Link to={useBaseUrl('/')} className="navbar__brand">
      {/* Its place is kept until the API has said which icon it is. */}
      <div className="navbar__logo">{icon && <img src={icon} alt="" />}</div>
      <b className="navbar__title text--truncate">
        <span className="wordmark">TigerDuck</span> Wiki
      </b>
    </Link>
  );
}
