import { formatDate, ordinal, evaluerRevue } from '@/lib/revues';

/**
 * Reproduction fidèle de la diapositive PowerPoint « Capbleu » (15 × 20 pouces).
 * Toutes les positions/taille sont en % de la carte, les polices en cqw :
 * la carte garde donc exactement les mêmes proportions à toutes les tailles.
 */

const boite = (left, top, width, height) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});

// Géométrie relevée dans le .pptx (pouces ramenés en % de 15 × 20)
const CADRE = boite(1.867, 15, 96.47, 85);
const ENTETE = boite(1.867, 1.45, 96.47, 12.9);
const MARQUE = boite(1.133, 4, 38.13, 10.25);
const CHEVAL = boite(35.01, 1.184, 27.07, 14);
const DATE = boite(62.07, 2.75, 34.73, 9.4);
const COURSE = boite(1.867, 15.2, 96.47, 11.45);
const NOEUD = boite(79.67, 33.55, 7.8, 32.5);

const RANGEES = [
  {
    cle: 'coupSur',
    label: 'Coup sûr',
    etiquette: boite(3.267, 34.15, 31.73, 5.4),
    chiffres: boite(39.4, 34.15, 22.73, 6.95),
    ton: 'coup-sur',
  },
  {
    cle: 'favoris',
    label: 'Favoris',
    etiquette: boite(3.333, 42.45, 31.73, 5.4),
    chiffres: boite(39.4, 42.5, 40.27, 6.75),
    ton: 'normal',
  },
  {
    cle: 'outsiders',
    label: 'Outsiders',
    etiquette: boite(3.267, 51.7, 31.73, 5.4),
    chiffres: boite(39.4, 51.3, 43.07, 6.75),
    ton: 'normal',
  },
  {
    cle: 'danger',
    label: 'Danger !!!',
    etiquette: boite(3.267, 61.1, 31.73, 5.4),
    chiffres: boite(40.13, 60.75, 20.13, 6.95),
    ton: 'danger',
  },
];

const JEUX = [
  boite(3.733, 71.9, 91.8, 5.4),
  boite(3.6, 80.3, 91.8, 5.95),
  boite(3.333, 88.8, 91.93, 5.95),
];

/** La ligne « course » tient en 3 lignes dans le bandeau : on réduit un peu
 *  la police (40 pt sur l'affiche d'origine) quand elle contient beaucoup d'infos. */
function tailleCourse(longueur) {
  if (longueur <= 140) return '3.7cqw';
  if (longueur <= 160) return '3.45cqw';
  if (longueur <= 180) return '3.2cqw';
  if (longueur <= 195) return '3cqw';
  if (longueur <= 215) return '2.8cqw';
  return '2.55cqw';
}

/** 64 pt sur l'affiche ; on réduit si la rangée contient beaucoup de numéros. */
function tailleChiffres(nombre) {
  if (nombre <= 3) return undefined;
  if (nombre === 4) return '4.6cqw';
  if (nombre === 5) return '3.9cqw';
  return '3.4cqw';
}

/** 48 pt sur l'affiche ; on réduit si le jeu est très long. */
function tailleJeu(longueur) {
  if (longueur <= 42) return undefined;
  if (longueur <= 50) return '3.9cqw';
  if (longueur <= 58) return '3.5cqw';
  return '3.1cqw';
}

export default function CarteRevue({ revue }) {
  const d = formatDate(revue.date);
  const c = revue.course;
  const p = revue.pronos;
  const bilan = evaluerRevue(revue);

  // Même ponctuation que l'affiche d'origine :
  // « R1 — Caen — 1ère course — Prix … • 35.000 € • Attelé • … • 14 partants — Départ 12H55 »
  const tete = [c.reunion, c.hippodrome, c.numero ? `${ordinal(c.numero)} course` : null, c.prix]
    .filter(Boolean)
    .join(' — ');

  const ligneCourse = [
    tete,
    c.allocation,
    c.discipline,
    c.categorie,
    c.sexe,
    c.mention,
    c.distance ? `${c.distance}${c.piste ? ` (${c.piste})` : ''}` : null,
    c.corde ? `Corde : ${c.corde}` : null,
    c.partants ? `${c.partants} partants` : null,
  ]
    .filter(Boolean)
    .join(' • ')
    .concat(c.depart ? ` — Départ ${String(c.depart).toUpperCase()}` : '');

  return (
    <>
      <div className="affiche">
        {/* Fond bleu + cadre marine */}
        <div className="affiche__cadre" style={CADRE} />

        {/* Bandeau du haut */}
        <div className="affiche__entete" style={ENTETE} />
        <p className="affiche__marque" style={MARQUE}>
          Capbleu
          <span>Turf</span>
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="affiche__cheval" style={CHEVAL} src="/cheval.png" alt="" aria-hidden="true" />
        <p className="affiche__date" style={DATE}>
          <span>
            {d.weekday} {d.day}
          </span>
          <span>
            {d.month} {d.year}
          </span>
        </p>

        {/* Course */}
        <div className="affiche__course" style={COURSE}>
          <p style={{ fontSize: tailleCourse(ligneCourse.length) }}>{ligneCourse}</p>
        </div>

        {/* Le nœud blanc décoratif de l'affiche */}
        <svg className="affiche__noeud" style={NOEUD} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="0,0 100,0 50,50 100,100 0,100 50,50" />
        </svg>

        {/* Pronostics */}
        {RANGEES.map((rangee) => {
          const chiffres = p[rangee.cle] || [];
          if (!chiffres.length) return null;
          return (
            <div key={rangee.cle} className={`affiche__rangee affiche__rangee--${rangee.ton}`}>
              <span className="affiche__etiquette" style={rangee.etiquette}>
                {rangee.label}
              </span>
              <span
                className="affiche__chiffres"
                style={{ ...rangee.chiffres, fontSize: tailleChiffres(chiffres.length) }}
              >
                {chiffres.join(' – ')}
              </span>
            </div>
          );
        })}

        {/* Jeux */}
        {revue.jeux.slice(0, 3).map((jeu, i) => {
          const texte = `${jeu.label} = ${(jeu.chevaux || []).join(' – ')}`;
          return (
            <div
              key={`${jeu.label}-${i}`}
              className={`affiche__jeu ${jeu.accent ? 'affiche__jeu--accent' : ''}`}
              style={{ ...JEUX[i], fontSize: tailleJeu(texte.length) }}
            >
              {texte}
            </div>
          );
        })}
      </div>

      {bilan ? (
        <div className="resultat">
          <span className="resultat__label">Arrivée</span>
          <span className="resultat__arrivee">{bilan.arrivee.join(' – ')}</span>
          <span className="chips">
            <span className={`chip ${bilan.coupSurGagnant ? 'chip--ok' : bilan.coupSurPlace ? 'chip--mitige' : 'chip--ko'}`}>
              {bilan.coupSurGagnant ? 'Coup sûr gagnant' : bilan.coupSurPlace ? 'Coup sûr placé' : 'Coup sûr manqué'}
            </span>
            {bilan.trioTrouve !== null ? (
              <span className={`chip ${bilan.trioTrouve ? 'chip--ok' : 'chip--ko'}`}>
                {bilan.trioTrouve ? 'Trio trouvé' : 'Trio manqué'}
              </span>
            ) : null}
          </span>
        </div>
      ) : null}
    </>
  );
}
