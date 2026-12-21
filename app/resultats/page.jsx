import Link from 'next/link';
import { formatDate, getBilan, titreCourt } from '@/lib/revues';

export const metadata = {
  title: 'Résultats',
  description:
    'Le bilan des pronostics Capbleu Turf : coup sûr gagnant, trio trouvé, sélections, course après course.',
};

function Chip({ ok, children, mitige }) {
  return (
    <span className={`chip ${ok ? 'chip--ok' : mitige ? 'chip--mitige' : 'chip--ko'}`}>{children}</span>
  );
}

export default function Resultats() {
  const bilan = getBilan();

  return (
    <>
      <section className="hero">
        <p className="hero__surtitre">Transparence</p>
        <h1 className="hero__titre">Le bilan</h1>
        <p className="hero__texte">
          {bilan.total === 0
            ? 'Les résultats apparaîtront ici dès la première arrivée renseignée.'
            : `${bilan.total} revue${bilan.total > 1 ? 's' : ''} analysée${bilan.total > 1 ? 's' : ''}${
                bilan.enAttente > 0 ? ` · ${bilan.enAttente} en attente d'arrivée` : ''
              }.`}
        </p>
      </section>

      <div className="stats">
        <div className="stat">
          <span className="stat__valeur">
            {bilan.coupSurPct === null ? (
              '—'
            ) : (
              <>
                {bilan.coupSurPct}
                <span className="stat__unite">%</span>
              </>
            )}
          </span>
          <span className="stat__label">Coup sûr gagnant</span>
          <span className="stat__detail">
            {bilan.coupSur} sur {bilan.total}
          </span>
        </div>

        <div className="stat">
          <span className="stat__valeur">
            {bilan.trioPct === null ? (
              '—'
            ) : (
              <>
                {bilan.trioPct}
                <span className="stat__unite">%</span>
              </>
            )}
          </span>
          <span className="stat__label">Trio trouvé</span>
          <span className="stat__detail">
            {bilan.trio} sur {bilan.trioJoues}
          </span>
        </div>

        <div className="stat">
          <span className="stat__valeur">{bilan.total}</span>
          <span className="stat__label">Revues analysées</span>
          <span className="stat__detail">depuis le début</span>
        </div>
      </div>

      {bilan.lignes.length === 0 ? (
        <div className="vide">
          <p>Aucune arrivée renseignée pour le moment.</p>
          <p>
            Pour qu&apos;une revue apparaisse ici, ajoute son arrivée dans le fichier JSON :
            <br />
            <code>&quot;resultat&quot;: &#123; &quot;arrivee&quot;: [12, 16, 8, 11, 2] &#125;</code>
          </p>
        </div>
      ) : (
        <div className="grille">
          {bilan.lignes.map(({ revue, bilan: b }) => {
            const d = formatDate(revue.date);
            return (
              <Link
                key={revue.date}
                href={`/revue/${revue.date}/`}
                className="carte-lien carte-lien--resultat"
              >
                <span className="carte-lien__date">
                  <span className="carte-lien__jour">{d.day}</span>
                  <span className="carte-lien__mois">{d.month}</span>
                </span>

                <span className="carte-lien__infos">
                  <span className="carte-lien__titre">{titreCourt(revue)}</span>
                  <span className="carte-lien__sous">Arrivée : {b.arrivee.join(' – ')}</span>
                </span>

                <span className="chips">
                  <Chip ok={b.coupSurGagnant} mitige={!b.coupSurGagnant && b.coupSurPlace}>
                    {b.coupSurGagnant ? 'Coup sûr ✓' : b.coupSurPlace ? 'Placé' : 'Coup sûr ✗'}
                  </Chip>
                  {b.trioTrouve !== null ? (
                    <Chip ok={b.trioTrouve}>{b.trioTrouve ? 'Trio ✓' : 'Trio ✗'}</Chip>
                  ) : null}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
