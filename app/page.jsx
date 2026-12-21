import Link from 'next/link';
import CarteRevue from '@/components/CarteRevue';
import BarrePartage from '@/components/BarrePartage';
import {
  formatDate,
  getDerniere,
  getRevues,
  textePublication,
  titreCourt,
  dateDuJour,
  evaluerRevue,
} from '@/lib/revues';
import { SITE_URL } from '@/lib/site';

export default function Accueil() {
  const revues = getRevues();
  const revue = getDerniere();
  const aujourdhui = dateDuJour();

  if (!revue) {
    return (
      <div className="vide">
        <p>
          Aucune revue pour le moment. Ajoute un fichier <code>data/revues/AAAA-MM-JJ.json</code>.
        </p>
      </div>
    );
  }

  const d = formatDate(revue.date);
  const url = `${SITE_URL}/revue/${revue.date}/`;
  const texte = textePublication(revue, url);
  const precedentes = revues.filter((r) => r.date !== revue.date).slice(0, 5);
  const estAujourdhui = revue.date === aujourdhui;

  return (
    <>
      <section className="hero">
        <p className="hero__surtitre">{estAujourdhui ? 'La revue du jour' : 'Dernière revue publiée'}</p>
        <h1 className="hero__titre">
          {d.weekday} {d.day} {d.month} {d.year}
        </h1>
        <p className="hero__texte">
          {titreCourt(revue)} · coup sûr, favoris, outsiders et jeux conseillés.
        </p>
      </section>

      <CarteRevue revue={revue} />

      <BarrePartage texte={texte} url={url} titre={`Capbleu Turf — ${d.long}`} />

      {precedentes.length ? (
        <section>
          <div className="section__titre">
            <h2>Revues précédentes</h2>
            <Link href="/archives/">Toutes les archives →</Link>
          </div>

          <div className="grille">
            {precedentes.map((r) => {
              const rd = formatDate(r.date);
              const b = evaluerRevue(r);
              return (
                <Link key={r.date} href={`/revue/${r.date}/`} className="carte-lien">
                  <span className="carte-lien__date">
                    <span className="carte-lien__jour">{rd.day}</span>
                    <span className="carte-lien__mois">{rd.month}</span>
                  </span>
                  <span className="carte-lien__infos">
                    <span className="carte-lien__titre">{titreCourt(r)}</span>
                    <span className="carte-lien__sous">
                      {[r.course.discipline, r.course.depart && `Départ ${r.course.depart}`]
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
      ) : null}
    </>
  );
}
