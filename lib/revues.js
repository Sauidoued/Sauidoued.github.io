import fs from 'node:fs';
import path from 'node:path';

const DOSSIER = path.join(process.cwd(), 'data', 'revues');

/* ------------------------------------------------------------------ */
/*  Dates                                                              */
/* ------------------------------------------------------------------ */

const fmt = (options) =>
  new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...options });

const majuscule = (mot) => (mot ? mot.charAt(0).toUpperCase() + mot.slice(1) : '');

/** "2026-12-20" -> { weekday: "Dimanche", day: "20", month: "Décembre", year: "2026" } */
export function formatDate(date) {
  const d = new Date(`${date}T12:00:00Z`);
  return {
    weekday: majuscule(fmt({ weekday: 'long' }).format(d)),
    day: fmt({ day: 'numeric' }).format(d),
    month: majuscule(fmt({ month: 'long' }).format(d)),
    year: fmt({ year: 'numeric' }).format(d),
    long: `${majuscule(fmt({ weekday: 'long' }).format(d))} ${fmt({ day: 'numeric' }).format(d)} ${fmt({ month: 'long' }).format(d)} ${fmt({ year: 'numeric' }).format(d)}`,
    court: fmt({ day: '2-digit', month: '2-digit', year: 'numeric' }).format(d),
    moisCle: `${date.slice(0, 7)}`,
    moisLong: `${majuscule(fmt({ month: 'long' }).format(d))} ${fmt({ year: 'numeric' }).format(d)}`,
  };
}

/** 1 -> "1ère", 4 -> "4ème" (comme sur tes affiches) */
export function ordinal(n) {
  return n === 1 ? '1ère' : `${n}ème`;
}

export function dateDuJour() {
  const now = new Date();
  const p = (v) => String(v).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/* ------------------------------------------------------------------ */
/*  Lecture des fichiers                                               */
/* ------------------------------------------------------------------ */

function normaliser(brut, fichier) {
  const date = brut.date || fichier;
  const course = brut.course || {};
  const pronos = brut.pronos || {};

  // L'arrivée peut être écrite `"resultat": [7, 8, 16, 1, 5]` ou
  // `"resultat": { "arrivee": [7, 8, 16, 1, 5] }` : les deux sont acceptés.
  const arriveeBrute = Array.isArray(brut.resultat)
    ? brut.resultat
    : Array.isArray(brut.resultat?.arrivee)
      ? brut.resultat.arrivee
      : null;
  const arrivee = (arriveeBrute || []).map(Number).filter((n) => Number.isFinite(n) && n > 0);

  return {
    date,
    course: {
      reunion: course.reunion || '',
      hippodrome: course.hippodrome || '',
      numero: course.numero ?? null,
      prix: course.prix || '',
      allocation: course.allocation || '',
      discipline: course.discipline || '',
      categorie: course.categorie || '',
      sexe: course.sexe || '',
      mention: course.mention || '',
      distance: course.distance || '',
      piste: course.piste || '',
      corde: course.corde || '',
      partants: course.partants ?? null,
      depart: course.depart || '',
    },
    pronos: {
      coupSur: Array.isArray(pronos.coupSur) ? pronos.coupSur : [],
      favoris: Array.isArray(pronos.favoris) ? pronos.favoris : [],
      outsiders: Array.isArray(pronos.outsiders) ? pronos.outsiders : [],
      danger: Array.isArray(pronos.danger) ? pronos.danger : [],
    },
    jeux: Array.isArray(brut.jeux) ? brut.jeux : [],
    commentaire: brut.commentaire || '',
    resultat: arrivee.length ? { arrivee } : null,
  };
}

let cache = null;

/** Lit un JSON en tolérant le BOM (fichiers enregistrés par le Bloc-notes Windows). */
function lireJson(chemin) {
  const texte = fs.readFileSync(chemin, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(texte);
}

/** Toutes les revues, de la plus récente à la plus ancienne. */
export function getRevues() {
  if (cache) return cache;
  if (!fs.existsSync(DOSSIER)) return (cache = []);

  cache = fs
    .readdirSync(DOSSIER)
    .filter((f) => f.endsWith('.json') || /^\d{4}-\d{2}-\d{2}$/.test(f))
    .map((f) => {
      try {
        const brut = lireJson(path.join(DOSSIER, f));
        return normaliser(brut, f.replace(/\.json$/, ''));
      } catch (e) {
        // Un fichier mal écrit ne doit pas empêcher tout le site de se publier.
        console.warn(`⚠ Revue ignorée (JSON illisible) : data/revues/${f} — ${e.message}`);
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date));

  return cache;
}

export function getRevue(date) {
  return getRevues().find((r) => r.date === date) || null;
}

/** La revue à afficher sur la page d'accueil (la plus récente). */
export function getDerniere() {
  return getRevues()[0] || null;
}

/** Revue précédente / suivante (navigation). */
export function getVoisines(date) {
  const revues = getRevues();
  const i = revues.findIndex((r) => r.date === date);
  if (i === -1) return { precedente: null, suivante: null };
  return {
    // "précédente" = plus ancienne
    precedente: revues[i + 1] || null,
    suivante: revues[i - 1] || null,
  };
}

/** Archives groupées par mois : [{ mois, libelle, revues: [...] }] */
export function getArchives() {
  const groupes = new Map();
  for (const revue of getRevues()) {
    const cle = revue.date.slice(0, 7);
    if (!groupes.has(cle)) {
      groupes.set(cle, { mois: cle, libelle: formatDate(revue.date).moisLong, revues: [] });
    }
    groupes.get(cle).revues.push(revue);
  }
  return [...groupes.values()];
}

/* ------------------------------------------------------------------ */
/*  Textes                                                             */
/* ------------------------------------------------------------------ */

const tirets = (chevaux) => chevaux.join(' – ');

/** Titre court : "R1 Vincennes · Prix de Briare" */
export function titreCourt(revue) {
  const { reunion, hippodrome, prix } = revue.course;
  return [reunion, hippodrome].filter(Boolean).join(' ') + (prix ? ` · ${prix}` : '');
}

/** Le texte prêt à coller dans une publication Facebook. */export function textePublication(revue, url) {
  const d = formatDate(revue.date);
  const c = revue.course;
  const p = revue.pronos;

  const lignes = [
    `🏇 CAPBLEU TURF — ${d.weekday} ${d.day} ${d.month} ${d.year}`,
    '',
    `${[c.reunion, c.hippodrome].filter(Boolean).join(' · ')}${c.numero ? ` · ${ordinal(c.numero)} course` : ''}${c.prix ? ` · ${c.prix}` : ''}`,
    [c.discipline, c.distance && `${c.distance}${c.piste ? ` (${c.piste})` : ''}`, c.partants && `${c.partants} partants`, c.depart && `Départ ${c.depart}`]
      .filter(Boolean)
      .join(' · '),
    '',
  ];

  if (p.coupSur.length) lignes.push(`Coup sûr : ${tirets(p.coupSur)}`);
  if (p.favoris.length) lignes.push(`Favoris : ${tirets(p.favoris)}`);
  if (p.outsiders.length) lignes.push(`Outsiders : ${tirets(p.outsiders)}`);
  if (p.danger.length) lignes.push(`Danger : ${tirets(p.danger)}`);

  if (revue.jeux.length) {
    lignes.push('');
    for (const jeu of revue.jeux) {
      lignes.push(`${jeu.label} : ${tirets(jeu.chevaux || [])}`);
    }
  }

  if (revue.commentaire) lignes.push('', revue.commentaire);
  if (url) lignes.push('', url);

  return lignes.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ------------------------------------------------------------------ */
/*  Résultats & bilan                                                  */
/* ------------------------------------------------------------------ */

/**
 * Compare la revue à l'arrivée réelle.
 * `resultat.arrivee` = l'ordre d'arrivée, ex. [12, 16, 8, 11, 2].
 * Renvoie null tant que l'arrivée n'est pas renseignée.
 */
export function evaluerRevue(revue) {
  const arrivee = revue.resultat?.arrivee;
  if (!arrivee?.length) return null;

  const top3 = arrivee.slice(0, 3);
  const p = revue.pronos;
  const jeuTrio = revue.jeux.find((j) => /trio/i.test(j.label || ''));
  const jeuA = revue.jeux.find((j) => /sélection\s*a/i.test(j.label || ''));

  return {
    arrivee,
    top3,
    coupSurGagnant: p.coupSur.includes(arrivee[0]),
    coupSurPlace: p.coupSur.some((n) => top3.includes(n)),
    favorisTop3: p.favoris.filter((n) => top3.includes(n)).length,
    trioTrouve: jeuTrio ? top3.every((n) => (jeuTrio.chevaux || []).includes(n)) : null,
    selectionATop3: jeuA ? top3.filter((n) => (jeuA.chevaux || []).includes(n)).length : null,
  };
}

const pourcentage = (partie, total) => (total ? Math.round((partie / total) * 100) : null);

/** Bilan global, calculé sur les revues dont l'arrivée est connue. */
export function getBilan() {
  const lignes = getRevues()
    .map((revue) => ({ revue, bilan: evaluerRevue(revue) }))
    .filter((l) => l.bilan);

  const coupSur = lignes.filter((l) => l.bilan.coupSurGagnant).length;
  const avecTrio = lignes.filter((l) => l.bilan.trioTrouve !== null);
  const trio = avecTrio.filter((l) => l.bilan.trioTrouve).length;

  return {
    lignes,
    total: lignes.length,
    coupSur,
    coupSurPct: pourcentage(coupSur, lignes.length),
    trio,
    trioJoues: avecTrio.length,
    trioPct: pourcentage(trio, avecTrio.length),
    enAttente: getRevues().length - lignes.length,
  };
}
