import Link from 'next/link';
import { getDerniere } from '@/lib/revues';

export default function PiedDePage() {
  const derniere = getDerniere();
  const annee = new Date().getFullYear();

  return (
    <footer className="pied">
      <div className="conteneur pied__inner">
        <div>
          <p className="pied__titre">Capbleu Turf</p>
          <p className="pied__texte">
            Pronostics à titre informatif et de divertissement. Jouer comporte des risques :
            endettement, isolement, dépendance. Interdit aux mineurs.
          </p>
        </div>

        <nav className="pied__liens" aria-label="Liens de pied de page">
          <Link href="/">Revue du jour</Link>
          <Link href="/archives/">Archives</Link>
          {derniere ? <Link href={`/revue/${derniere.date}/`}>Dernière revue</Link> : null}
        </nav>
      </div>
      <div className="conteneur pied__bas">
        <span>© {annee} Capbleu Turf</span>
        <span>Jouer responsable · 09 74 75 13 13</span>
      </div>
    </footer>
  );
}
