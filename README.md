# 🏇 CAPBLEU TURF — le site de la revue hippique quotidienne

Le site reprend ta revue Facebook : la carte du jour, les archives, et un bouton
pour copier le texte prêt à coller dans ta publication.

- **Page d'accueil** → la revue la plus récente
- **`/archives/`** → toutes les revues, classées par mois
- **`/revue/AAAA-MM-JJ/`** → une page par jour (lien partageable, bon pour Facebook et Google)
- **Image de partage automatique** → quand on colle le lien sur Facebook, WhatsApp
  ou Messenger, l'aperçu affiche la carte du jour (PNG 1200×630 généré à partir du JSON)
- **`/resultats/`** → le bilan : coup sûr gagnant, trio trouvé, et le résultat de chaque revue
- **Bouton « Copier le texte Facebook »** → met en forme le texte de la revue dans le presse-papiers
- **Bouton « Imprimer / PDF »** → sortie propre pour générer une image

Le site est **100 % statique** : il n'y a pas de base de données, rien à pirater,
et il est hébergé gratuitement sur GitHub Pages (voir la section 3).

---

## 1. Modifier la revue du jour

Chaque jour = **un fichier** dans `data/revues/`, nommé `AAAA-MM-JJ.json`.

Pour créer la fiche du jour :

```bash
npm run nouvelle              # date du jour
npm run nouvelle 2026-12-21   # autre date
```

Puis ouvre le fichier et remplis les numéros :

```json
{
  "date": "2026-12-20",
  "course": {
    "reunion": "R1",
    "hippodrome": "Vincennes",
    "numero": 4,
    "prix": "Prix de Briare",
    "allocation": "59.000 €",
    "discipline": "Attelé",
    "categorie": "Course D",
    "sexe": "Mâles",
    "mention": "Course Européenne",
    "distance": "2.700 m",
    "piste": "Grande Piste",
    "corde": "Gauche",
    "partants": 18,
    "depart": "14h15"
  },
  "pronos": {
    "coupSur": [12],
    "favoris": [16, 8, 2],
    "outsiders": [11, 15, 10],
    "danger": [13]
  },
  "jeux": [
    { "label": "COUPLÉ / TRIO", "chevaux": [12, 16, 11, 13] },
    { "label": "Sélection A", "chevaux": [12, 16, 11, 13, 8, 2] },
    { "label": "Sélection B", "chevaux": [12, 11, 13, 15, 10, 16], "accent": true }
  ],
  "commentaire": "",
  "resultat": null
}
```

Règles simples :

| Champ | À quoi ça sert |
| --- | --- |
| `date` | La date de la revue (doit être identique au nom du fichier) |
| `numero` | Le numéro de la course (« 4 » → affiche « 4ème course ») |
| `pronos.*` | Les listes de chevaux ; `[12]` ou `[16, 8, 2]` |
| `jeux` | Les bandeaux du bas. `"accent": true` = fond pêche (Sélection B) |
| `commentaire` | Facultatif : une phrase affichée sous la carte |
| `resultat` | Facultatif : l'arrivée réelle, voir juste en dessous |

### Renseigner l'arrivée (pour le bilan)

Après la course, remplace `"resultat": null` par l'ordre d'arrivée :

```json
"resultat": { "arrivee": [12, 16, 8, 11, 2] }
```

(Version courte acceptée aussi : `"resultat": [12, 16, 8, 11, 2]`. Remets
`"resultat": null` tant que l'arrivée n'est pas connue — surtout pas de `X`.)

Le site calcule alors tout seul :

- **Coup sûr gagnant** si ton coup sûr est 1er (et « placé » s'il est dans les 3 premiers)
- **Trio trouvé** si les 3 premiers sont tous dans ton jeu « COUPLÉ / TRIO »
- le **bilan global** sur la page `/resultats/` (taux de réussite, historique)
- la ligne « Arrivée : … » sous la carte et une coche ✓ / croix ✗ dans les archives

Pas besoin de tout remplir : seuls les 3 premiers sont nécessaires au calcul
(mais tu peux mettre toute l'arrivée).

Une revue est publiée dès que son fichier existe — pas de brouillon, pas de date
de publication cachée. Pour retirer une revue, supprime (ou renomme) son fichier.

---

## 2. Voir le site sur ton ordinateur

```bash
npm install     # une seule fois
npm run dev     # puis ouvre http://localhost:3000
```

Le site se recharge tout seul quand tu modifies un fichier JSON.

Pour vérifier le rendu final (celui qui sera déployé) :

```bash
npm run build   # génère le dossier out/
```

---

## 3. Mettre en ligne sur GitHub Pages (gratuit, recommandé)

Le site est publié sur **https://sauidoued.github.io** grâce au dépôt GitHub
`Sauidoued/Sauidoued.github.io`. À chaque `git push` sur `main`, GitHub
reconstruit le site et le met en ligne tout seul (fichier
`.github/workflows/deploy.yml`).

### Publier une nouvelle revue (chaque jour)

```bash
npm run nouvelle            # 1. créer la fiche du jour
# 2. remplir les numéros dans data/revues/AAAA-MM-JJ.json
npm run build               # 3. (optionnel) vérifier que ça compile
git add -A
git commit -m "Revue du 2026-12-21"
git push
```

Au bout de 1 à 2 minutes, le site est à jour. Suivi du déploiement :
<https://github.com/Sauidoued/Sauidoued.github.io/actions>

### Première installation sur un autre ordinateur

```bash
git clone https://github.com/Sauidoued/Sauidoued.github.io.git
cd Sauidoued.github.io
npm install
```

> Pas besoin de `git` ni de `gh` en ligne de commande pour le quotidien : tout
> peut aussi se faire depuis la page GitHub du dépôt (bouton **Add file**).

### (Plus tard) Un vrai nom de domaine

Exemple : `capbleu-turf.com`. Chez ton registrar (OVH, Gandi…), ajoute :

| Type | Nom | Valeur |
| --- | --- | --- |
| A | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| CNAME | `www` | `sauidoued.github.io` |

Puis dans GitHub : dépôt → **Settings** → **Pages** → **Custom domain** →
`capbleu-turf.com` → **Save** (attends la vérification DNS, puis coche
**Enforce HTTPS**). Enfin remplace `SITE_URL` dans `lib/site.js` (et la variable
`NEXT_PUBLIC_SITE_URL` dans `.github/workflows/deploy.yml`) par
`https://capbleu-turf.com`, puis `git commit` + `git push`.

---

## 4. Alternative : mettre en ligne sur Cloud Run

### a. Une seule fois : installer et connecter Google Cloud

1. Crée un compte sur <https://console.cloud.google.com> (la carte bancaire est
   demandée pour vérifier l'identité, mais le palier gratuit de Cloud Run ne
   facture rien dans les limites ci-dessous).
2. Installe le SDK : <https://cloud.google.com/sdk/docs/install>
3. Dans un terminal :

```bash
gcloud auth login
gcloud config set project TON_ID_DE_PROJET
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
```

### b. Déployer (à refaire à chaque mise à jour)

Depuis le dossier du projet :

```bash
gcloud run deploy capbleu-turf ^
  --source . ^
  --region europe-west1 ^
  --allow-unauthenticated ^
  --port 8080 ^
  --min-instances 0 ^
  --max-instances 2 ^
  --memory 256Mi ^
  --cpu 1
```

> Sous PowerShell, le `\` de continuation est un `^` (comme ci-dessus).
> Sous Git Bash / macOS / Linux, remplace `^` par `\`.

Au bout de 1 à 3 minutes, la commande affiche une URL du type
`https://capbleu-turf-xxxxx-ew.a.run.app`. **C'est ton site.**

Ensuite, chaque jour :

```bash
npm run nouvelle            # 1. créer la fiche du jour
# 2. remplir les numéros dans data/revues/AAAA-MM-JJ.json
gcloud run deploy capbleu-turf --source . --region europe-west1   # 3. publier
```

### c. Mettre l'adresse réelle dans le site

Ouvre `lib/site.js` et remplace l'URL par la tienne :

```js
export const SITE_URL = 'https://capbleu-turf-xxxxx-ew.a.run.app';
```

Ça sert aux liens de partage Facebook et aux balises de référencement.
(Alternative : créer un fichier `.env.local` avec
`NEXT_PUBLIC_SITE_URL=https://ton-url`.)

### d. (Optionnel) Un vrai nom de domaine

Dans la console Cloud Run → **Gérer les domaines personnalisés** → *Ajouter un
mapping*, puis chez ton registrar (OVH, Namecheap…) ajoute les enregistrements
DNS indiqués. Exemple : `capbleuturf.fr`.

---

## 5. Combien ça coûte ?

Cloud Run facture à l'usage, et le palier gratuit mensuel couvre très largement
un site de cette taille :

| Ressource | Gratuit chaque mois | Ton site |
| --- | --- | --- |
| Requêtes | 2 millions | quelques milliers |
| Temps CPU | 180 000 vCPU-secondes | quelques minutes |
| Mémoire | 360 000 Gio-secondes | quelques minutes |
| Trafic sortant | 1 Gio (Amérique du Nord) | négligeable |

Avec `--min-instances 0`, aucune instance ne tourne quand personne ne visite :
le coût réel tombe à **0 €** dans la quasi-totalité des cas. Le seul « coût »
est un démarrage à froid d'environ une seconde sur la première visite.

---

## 6. Structure du projet

```
capbleu-turf/
├── app/
│   ├── layout.jsx              Structure commune (en-tête, pied de page)
│   ├── page.jsx                Accueil = revue la plus récente
│   ├── globals.css             Toute la charte graphique
│   ├── archives/page.jsx       Liste des archives par mois
│   ├── resultats/page.jsx      Le bilan (taux de réussite, historique)
│   ├── revue/[date]/page.jsx   Une page par jour
│   └── not-found.jsx           Page 404
├── components/
│   ├── CarteRevue.jsx          La carte (le visuel de ta revue)
│   ├── BarrePartage.jsx        Copier / Partager / Imprimer
│   ├── Entete.jsx              Barre de navigation
│   └── PiedDePage.jsx          Pied de page + mentions jeu responsable
├── data/revues/                ← TES FICHIERS DU JOUR
├── assets/fonts/               Polices utilisées pour l'image de partage
├── public/og/                  Images 1200×630 générées (ne pas éditer)
├── lib/revues.js               Lecture des JSON, dates, bilan, texte Facebook
├── lib/site.js                 Nom du site + URL publique
├── scripts/
│   ├── nouvelle-revue.mjs      Création d'une fiche vierge
│   └── generer-og.mjs          Génère les images de partage (avant chaque build)
├── .github/workflows/deploy.yml  Déploiement automatique sur GitHub Pages
├── Dockerfile                  (Option) Image nginx pour Cloud Run
└── nginx.conf                  (Option) Configuration du serveur Cloud Run
```

---

## 7. Personnaliser

- **Couleurs, polices, formes de l'affiche** : la carte du site reproduit la
  diapositive PowerPoint (`Capbleu 02 03 2026.pptx`, 15 × 20 pouces). Tout est
  dans `app/globals.css` (section « L'affiche ») et `components/CarteRevue.jsx` :
  - polices : `Cinzel` (marque), `Bitter` (ligne de course), `Bodoni Moda`
    (jeux), `Times New Roman` (date), `Arial` (libellés et numéros) ;
  - fond bleu `#C2D1ED → #EDF2FB`, cadre `#385D8A`, bandeau `#DCE6F2` bordé de
    vert `#00B050`, étiquettes blanches à texte `#C00000`, chiffres sur
    `#C6D9F1`, « Danger !!! » sur `#FCD5B5`, « Sélection B » sur `#FAC090` ;
  - le cheval est `public/cheval.png` (extrait du PowerPoint).
- **Logo** : remplace `app/icon.svg` (favicon).
- **Mentions légales** : `components/PiedDePage.jsx`.

---

## 8. Bon à savoir

- Les images de partage sont régénérées à chaque `npm run build` (et `npm run dev`) :
  rien à faire à la main. Pour les refaire seules : `npm run og`.
- Après avoir changé l'URL du site dans `lib/site.js`, Facebook garde parfois
  l'ancien aperçu en cache : passe le lien dans le
  [débogueur de partage Facebook](https://developers.facebook.com/tools/debug/)
  puis clique sur « Scrape Again ».
- Pour ajouter un bloc au bilan (ex. « Sélection A dans le désordre »), tout se
  passe dans `evaluerRevue()` dans `lib/revues.js`.

## 9. Idées pour la suite

- Plusieurs courses par jour.
- Envoi automatique vers une page Facebook via l'API Graph.
- Graphique d'évolution du taux de réussite sur `/resultats/`.

Dis-moi ce qui t'intéresse et on l'ajoute.
