#!/usr/bin/env node
/**
 * Génère l'image d'aperçu (Open Graph, 1200×630) de chaque revue,
 * dans la charte exacte du PowerPoint Capbleu (couleurs, formes, polices).
 *
 *   public/og/AAAA-MM-JJ.png  -> image de partage de /revue/AAAA-MM-JJ/
 *   public/og/defaut.png      -> image de partage de l'accueil et des archives
 *
 * Lancé automatiquement avant `npm run dev` et `npm run build`.
 * En cas d'échec, le site se construit quand même : seul l'aperçu manque.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.join(ICI, '..');
const DOSSIER_REVUES = path.join(RACINE, 'data', 'revues');
const DOSSIER_SORTIE = path.join(RACINE, 'public', 'og');
const DOSSIER_POLICES = path.join(RACINE, 'assets', 'fonts');
const CHEVAL = path.join(RACINE, 'public', 'cheval.png');

const L = 1200;
const H = 630;

// Palette du .pptx
const C = {
  vert: '#00b050',
  rose: '#cc3399',
  marine: '#385d8a',
  rouge: '#c00000',
  rougeVif: '#ff0000',
  gris: '#444444',
  grisDoux: '#6a6a6a',
  entete: '#dce6f2',
  bande: '#c6d9f1',
  peche: '#fcd5b5',
  orange: '#fac090',
  rougeCadre: '#c0504d',
};

const maj = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
const ordinal = (n) => (n === 1 ? '1ère' : `${n}ème`);

function infosDate(date) {
  const d = new Date(`${date}T12:00:00Z`);
  const f = (o) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o }).format(d);
  return {
    jour: maj(f({ weekday: 'long' })),
    numeroJour: f({ day: 'numeric' }),
    mois: maj(f({ month: 'long' })),
    annee: f({ year: 'numeric' }),
  };
}

/* ------------------------------------------------------------------ */
/*  Outils de dessin                                                   */
/* ------------------------------------------------------------------ */

function arrondi(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function boite(ctx, x, y, w, h, { fond, bord, epaisseur = 2, rayon = 0 } = {}) {
  arrondi(ctx, x, y, w, h, rayon);
  if (fond) {
    ctx.fillStyle = fond;
    ctx.fill();
  }
  if (bord) {
    ctx.lineWidth = epaisseur;
    ctx.strokeStyle = bord;
    ctx.stroke();
  }
}

function ecrire(ctx, texte, x, y, { police, taille, couleur, align = 'left', base = 'alphabetic', maxW, min = 12 }) {
  let t = taille;
  ctx.font = `${t}px ${police}`;
  if (maxW) {
    while (ctx.measureText(texte).width > maxW && t > min) {
      t -= 1;
      ctx.font = `${t}px ${police}`;
    }
  }
  ctx.fillStyle = couleur;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillText(texte, x, y);
  return t;
}

/** Coupe un texte « a • b • c » en au plus `maxLignes` lignes. */
function couper(ctx, texte, maxW, police, taille, maxLignes = 2) {
  const morceaux = texte.split(' • ');
  for (let t = taille; t >= 11; t -= 1) {
    ctx.font = `${t}px ${police}`;
    const lignes = [];
    let courante = '';
    for (const m of morceaux) {
      const essai = courante ? `${courante} • ${m}` : m;
      if (ctx.measureText(essai).width > maxW && courante) {
        lignes.push(courante);
        courante = m;
      } else {
        courante = essai;
      }
    }
    if (courante) lignes.push(courante);
    if (lignes.length <= maxLignes) return { lignes, taille: t };
  }
  return { lignes: [texte], taille: 11 };
}

/* ------------------------------------------------------------------ */
/*  La carte de partage (paysage, adaptation de l'affiche)             */
/* ------------------------------------------------------------------ */

function dessinerRevue(ctx, revue, cheval) {
  const d = infosDate(revue.date);
  const c = revue.course || {};
  const p = revue.pronos || {};

  // Fond blanc (comme la diapositive)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, L, H);

  // ---- Bandeau du haut ----
  boite(ctx, 24, 20, 1152, 112, { fond: C.entete, bord: C.vert, epaisseur: 3, rayon: 9 });

  ecrire(ctx, 'CAPBLEU', 132, 62, { police: 'Cinzel', taille: 38, couleur: C.vert, align: 'center' });
  ecrire(ctx, 'TURF', 132, 104, { police: 'Cinzel', taille: 38, couleur: C.vert, align: 'center' });

  if (cheval) {
    const l = 158;
    const h = l / (cheval.width / cheval.height);
    ctx.drawImage(cheval, 432 - l / 2, 76 - h / 2, l, h);
  }

  ecrire(ctx, `${d.jour} ${d.numeroJour}`, 1128, 66, { police: 'Bodoni', taille: 33, couleur: C.rose, align: 'right' });
  ecrire(ctx, `${d.mois} ${d.annee}`, 1128, 102, { police: 'Bodoni', taille: 33, couleur: C.rose, align: 'right' });

  // ---- Cadre bleu ----
  const cadre = ctx.createLinearGradient(24, 142, 1176, 612);
  cadre.addColorStop(0, '#aec6ea');
  cadre.addColorStop(0.55, '#c6d6f1');
  cadre.addColorStop(1, '#dae5f8');
  boite(ctx, 24, 142, 1152, 470, { fond: cadre, bord: C.marine, epaisseur: 3 });

  // ---- Bandeau course ----
  const tete = [c.reunion, c.hippodrome, c.numero ? `${ordinal(c.numero)} course` : null, c.prix]
    .filter(Boolean)
    .join(' — ');

  const infos = [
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

  boite(ctx, 32, 150, 1136, 92, { fond: '#ffffff', bord: C.rougeCadre, epaisseur: 3 });

  const coupe = couper(ctx, infos, 1080, 'Bitter-Bold', 22, 3);
  const lh = coupe.taille * 1.2;
  const bloc = coupe.lignes.length * lh;
  const yTexte = 150 + 46 - bloc / 2 + lh / 2;
  coupe.lignes.forEach((ligne, i) => {
    ecrire(ctx, ligne, 600, yTexte + i * lh, {
      police: 'Bitter-Bold',
      taille: coupe.taille,
      couleur: C.gris,
      align: 'center',
      base: 'middle',
      maxW: 1080,
      min: 11,
    });
  });

  // ---- Le nœud blanc décoratif ----
  const nx = 940;
  const ny = 252;
  const nw = 70;
  const nh = 242;
  ctx.beginPath();
  ctx.moveTo(nx, ny);
  ctx.lineTo(nx + nw, ny);
  ctx.lineTo(nx + nw / 2, ny + nh / 2);
  ctx.lineTo(nx + nw, ny + nh);
  ctx.lineTo(nx, ny + nh);
  ctx.lineTo(nx + nw / 2, ny + nh / 2);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // ---- Les quatre lignes de pronostics ----
  const lignes = [
    { label: 'Coup sûr', valeurs: p.coupSur, ton: 'normal', largeur: 200 },
    { label: 'Favoris', valeurs: p.favoris, ton: 'normal', largeur: 400 },
    { label: 'Outsiders', valeurs: p.outsiders, ton: 'normal', largeur: 430 },
    { label: 'Danger !!!', valeurs: p.danger, ton: 'danger', largeur: 180 },
  ].filter((l) => l.valeurs && l.valeurs.length);

  const y0 = 254;
  const hLigne = 54;
  const ecart = 8;

  lignes.forEach((ligne, i) => {
    const y = y0 + i * (hLigne + ecart);
    const danger = ligne.ton === 'danger';

    boite(ctx, 40, y, 300, hLigne, { fond: danger ? C.peche : '#ffffff', bord: C.marine, epaisseur: 2.5 });
    ecrire(ctx, ligne.label, 40 + 150, y + hLigne / 2 + 1, {
      police: 'Inter-Medium',
      taille: 24,
      couleur: danger ? C.rougeVif : C.rouge,
      align: 'center',
      base: 'middle',
      maxW: 270,
      min: 13,
    });

    boite(ctx, 356, y, ligne.largeur, hLigne, { fond: danger ? C.peche : C.bande });
    ecrire(ctx, ligne.valeurs.join(' – '), 356 + ligne.largeur / 2, y + hLigne / 2 + 1, {
      police: 'Inter-SemiBold',
      taille: 34,
      couleur: danger ? C.rougeVif : '#000000',
      align: 'center',
      base: 'middle',
      maxW: ligne.largeur - 24,
      min: 14,
    });
  });

  // ---- Les jeux du bas ----
  const jeux = Array.isArray(revue.jeux) ? revue.jeux : [];
  const jeuPrincipal = jeux.find((j) => /trio|coupl/i.test(j.label || '')) || jeux[0];
  const jeuAccent = jeux.find((j) => j.accent) || jeux[jeux.length - 1];

  const barres = [
    { jeu: jeuPrincipal, y: 506, accent: false },
    { jeu: jeuAccent, y: 560, accent: true },
  ].filter((b) => b.jeu);

  for (const barre of barres) {
    const texte = `${barre.jeu.label} = ${(barre.jeu.chevaux || []).join(' – ')}`;
    boite(ctx, 40, barre.y, 1120, 46, {
      fond: barre.accent ? C.orange : '#ffffff',
      bord: '#000000',
      epaisseur: 2.5,
    });
    ecrire(ctx, texte, 600, barre.y + 24, {
      police: 'Bodoni',
      taille: 26,
      couleur: barre.accent ? C.rougeVif : '#000000',
      align: 'center',
      base: 'middle',
      maxW: 1080,
      min: 13,
    });
  }
}

/* ------------------------------------------------------------------ */
/*  Lancement                                                          */
/* ------------------------------------------------------------------ */

function lireRevues() {
  if (!fs.existsSync(DOSSIER_REVUES)) return [];
  return fs
    .readdirSync(DOSSIER_REVUES)
    .filter((f) => f.endsWith('.json') || /^\d{4}-\d{2}-\d{2}$/.test(f))
    .map((f) => {
      try {
        return JSON.parse(fs.readFileSync(path.join(DOSSIER_REVUES, f), 'utf8').replace(/^\uFEFF/, ''));
      } catch {
        console.warn(`⚠ JSON illisible ignoré : ${f}`);
        return null;
      }
    })
    .filter((r) => r && r.date)
    .sort((a, b) => b.date.localeCompare(a.date));
}

async function main() {
  const revues = lireRevues();
  if (!revues.length) {
    console.log("Aucune revue : pas d'image de partage à générer.");
    return;
  }

  let canvasModule;
  try {
    canvasModule = await import('@napi-rs/canvas');
  } catch {
    console.warn('⚠ @napi-rs/canvas indisponible : images de partage non générées.');
    return;
  }

  const { createCanvas, GlobalFonts, loadImage } = canvasModule;

  const polices = [
    ['cinzel-700.ttf', 'Cinzel'],
    ['bitter-700.ttf', 'Bitter-Bold'],
    ['bodoni-moda-500.ttf', 'Bodoni'],
    ['bodoni-moda-600.ttf', 'Bodoni-Gras'],
    ['inter-500.ttf', 'Inter-Medium'],
    ['inter-600.ttf', 'Inter-SemiBold'],
    ['inter-700.ttf', 'Inter-Bold'],
  ];
  for (const [fichier, alias] of polices) {
    const chemin = path.join(DOSSIER_POLICES, fichier);
    if (fs.existsSync(chemin)) GlobalFonts.registerFromPath(chemin, alias);
    else console.warn(`⚠ Police manquante : ${fichier}`);
  }

  const cheval = fs.existsSync(CHEVAL) ? await loadImage(CHEVAL) : null;

  fs.mkdirSync(DOSSIER_SORTIE, { recursive: true });

  const attendus = new Set(['defaut.png', ...revues.map((r) => `${r.date}.png`)]);
  for (const f of fs.readdirSync(DOSSIER_SORTIE)) {
    if (f.endsWith('.png') && !attendus.has(f)) fs.unlinkSync(path.join(DOSSIER_SORTIE, f));
  }

  for (const revue of revues) {
    const canvas = createCanvas(L, H);
    const ctx = canvas.getContext('2d');
    dessinerRevue(ctx, revue, cheval);
    const png = canvas.toBuffer('image/png');
    fs.writeFileSync(path.join(DOSSIER_SORTIE, `${revue.date}.png`), png);
    if (revue.date === revues[0].date) {
      fs.writeFileSync(path.join(DOSSIER_SORTIE, 'defaut.png'), png);
    }
  }

  console.log(`✓ ${revues.length} image(s) de partage générée(s) dans public/og/`);
}

main().catch((e) => {
  console.warn('⚠ Génération des images de partage ignorée :', e.message);
});
