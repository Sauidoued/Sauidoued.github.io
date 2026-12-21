#!/usr/bin/env node
/**
 * Crée la fiche du jour dans data/revues/AAAA-MM-JJ.json
 *
 *   npm run nouvelle              -> fiche de la date du jour
 *   npm run nouvelle 2026-12-21   -> fiche d'une date précise
 *
 * Ensuite : ouvre le fichier, remplace les numéros, puis relance le déploiement.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = path.dirname(fileURLToPath(import.meta.url));
const dossier = path.join(ici, '..', 'data', 'revues');

function dateDuJour() {
  const d = new Date();
  const p = (v) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const date = process.argv[2] || dateDuJour();

if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.error(`✗ Date invalide : "${date}". Format attendu : AAAA-MM-JJ (ex. 2026-12-21)`);
  process.exit(1);
}

fs.mkdirSync(dossier, { recursive: true });
const fichier = path.join(dossier, `${date}.json`);

if (fs.existsSync(fichier)) {
  console.error(`✗ Le fichier existe déjà : ${path.relative(process.cwd(), fichier)}`);
  process.exit(1);
}

const modele = {
  date,
  course: {
    reunion: 'R1',
    hippodrome: 'Vincennes',
    numero: 1,
    prix: 'Prix de …',
    allocation: '00.000 €',
    discipline: 'Attelé',
    categorie: 'Course D',
    sexe: 'Mâles',
    mention: '',
    distance: '2.700 m',
    piste: 'Grande Piste',
    corde: 'Gauche',
    partants: 16,
    depart: '13h50',
  },
  pronos: {
    coupSur: [0],
    favoris: [0, 0, 0],
    outsiders: [0, 0, 0],
    danger: [0],
  },
  jeux: [
    { label: 'COUPLÉ / TRIO', chevaux: [0, 0, 0, 0] },
    { label: 'Sélection A', chevaux: [0, 0, 0, 0, 0, 0] },
    { label: 'Sélection B', chevaux: [0, 0, 0, 0, 0, 0], accent: true },
  ],
  commentaire: '',
  // Après la course : l'ordre d'arrivée, ex. [12, 16, 8, 11, 2]
  resultat: null,
};

fs.writeFileSync(fichier, JSON.stringify(modele, null, 2) + '\n', 'utf8');

console.log(`✓ Fiche créée : ${path.relative(process.cwd(), fichier)}`);
console.log('');
console.log('Prochaines étapes :');
console.log('  1. Ouvre le fichier et remplace les numéros de chevaux.');
console.log('  2. npm run dev   (pour vérifier sur http://localhost:3000)');
console.log('  3. npm run build (puis déploie sur Cloud Run)');
