import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';

/** The theme's takes the title from the config as plain text, which cannot set the name in its own font. */
export default function NavbarLogo() {
  return (
    <Link to={useBaseUrl('/')} className="navbar__brand">
      <div className="navbar__logo">
        <img src={useBaseUrl('/img/logo.png')} alt="" />
      </div>
      <b className="navbar__title text--truncate">
        <span className="wordmark">TigerDuck</span> Wiki
      </b>
    </Link>
  );
}
