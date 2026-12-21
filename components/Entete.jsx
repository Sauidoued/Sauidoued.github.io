'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Entete() {
  const chemin = usePathname() || '/';

  return (
    <header className="entete">
      <div className="conteneur entete__inner">
        <Link href="/" className="marque" aria-label="CAPBLEU TURF — accueil">
          <span className="marque__badge" aria-hidden="true">
            CT
          </span>
          <span className="marque__texte">
            Capbleu <b>Turf</b>
          </span>
        </Link>

        <nav className="nav" aria-label="Navigation principale">
          <Link
            href="/"
            className={`nav__lien ${chemin === '/' ? 'is-actif' : ''}`}
            aria-current={chemin === '/' ? 'page' : undefined}
          >
            Aujourd&apos;hui
          </Link>
          <Link
            href="/archives/"
            className={`nav__lien ${chemin.startsWith('/archives') ? 'is-actif' : ''}`}
            aria-current={chemin.startsWith('/archives') ? 'page' : undefined}
          >
            Archives
          </Link>
          <Link
            href="/resultats/"
            className={`nav__lien ${chemin.startsWith('/resultats') ? 'is-actif' : ''}`}
            aria-current={chemin.startsWith('/resultats') ? 'page' : undefined}
          >
            Résultats
          </Link>
        </nav>
      </div>
    </header>
  );
}
