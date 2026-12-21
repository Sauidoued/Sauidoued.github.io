import Link from 'next/link';
import { evaluerRevue, formatDate, getArchives, titreCourt } from '@/lib/revues';

export const metadata = {
  title: 'Archives',
  description: 'Toutes les revues hippiques Capbleu Turf, classées par mois.',
};

export default function Archives() {
  const archives = getArchives();

  return (
    <>
      <section className="hero">
        <p className="hero__surtitre">Historique</p>
        <h1 className="hero__titre">Les archives</h1>
        <p className="hero__texte">
          {archives.reduce((total, m) => total + m.revues.length, 0)} revue
          {archives.reduce((total, m) => total + m.revues.length, 0) > 1 ? 's' : ''} publiée
          {archives.reduce((total, m) => total + m.revues.length, 0) > 1 ? 's' : ''} depuis le début.
        </p>
      </section>

      {archives.length === 0 ? (
        <div className="vide">
          <p>Aucune archive pour le moment.</p>
        </div>
      ) : (
        archives.map((mois) => (
          <section className="mois" key={mois.mois}>
            <h2 className="mois__titre">{mois.libelle}</h2>
            <div className="grille">
              {mois.revues.map((r) => {
                const d = formatDate(r.date);
                const b = evaluerRevue(r);
                return (
                  <Link key={r.date} href={`/revue/${r.date}/`} className="carte-lien">
                    <span className="carte-lien__date">
                      <span className="carte-lien__jour">{d.day}</span>
                      <span className="carte-lien__mois">{d.weekday.slice(0, 3)}</span>
                    </span>
                    <span className="carte-lien__infos">
                      <span className="carte-lien__titre">{titreCourt(r)}</span>
                      <span className="carte-lien__sous">
                        {[r.course.discipline, r.course.partants && `${r.course.partants} partants`, r.course.depart]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                    <span className="carte-lien__chevaux">
                      {r.pronos.coupSur.length ? r.pronos.coupSur.join(' · ') : ''}
                      {b ? (
                        <span className={`pastille ${b.coupSurGagnant ? 'pastille--ok' : 'pastille--ko'}`}>
                          {b.coupSurGagnant ? '✓' : '✗'}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))
      )}
    </>
  );
}
