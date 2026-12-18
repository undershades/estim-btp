# ARTMARD — estimation de travaux BTP

Logiciel de bureau pour chiffrer des travaux de construction et de rénovation, puis produire un devis
PDF prêt à envoyer au client. Pensé pour les artisans et les petites entreprises du bâtiment :
rapide, clair, utilisable sans formation.

Application Electron (React 19 + Vite 6), données stockées en local, interface en français, anglais et polonais.

## Fonctionnalités

- **Base de prix** : environ 140 articles (matériaux et main-d'œuvre) répartis en 10 corps de métier :
  plomberie, électricité, peinture, carrelage, menuiserie, maçonnerie, isolation, chauffage, toiture,
  main-d'œuvre. Ajout, modification, import et export CSV.
- **Projets et clients** : plusieurs projets, création, duplication et fiches clients complètes.
- **Estimation** : trois façons d'ajouter des lignes, ce qui accélère le chiffrage d'un chantier :
  - à la main, avec recherche d'article ;
  - avec la **calculatrice par pièce** : surfaces de sol, de murs et de plafond, en tenant compte des portes et
    fenêtres, avec les quantités de matériaux et de main-d'œuvre ;
  - avec **10 modèles de chantier** : salle de bain, cuisine, rénovation…
- **Variantes** : plusieurs versions d'un même devis, chacune avec ses lignes.
- **Calculs** : HT, marge, TVA, TTC, montants au format français (12 345,67 €).
- **Devis** : regroupement par catégorie ou par pièce, export PDF (jsPDF), impression, export CSV,
  bloc de remarques et signatures client / professionnel.

## Stack

React 19 · Vite 6 · Electron 33 · jsPDF + autotable · localStorage · electron-builder (installateur Windows NSIS)

## Lancer

```bash
npm install
npm run dev             # interface seule dans le navigateur, http://localhost:5173
npm run electron        # application de bureau en développement
npm run electron-build  # installateur Windows dans release/
```

## Organisation

```
src/
├── App.jsx                  # état global, onglets, persistance
├── components/
│   ├── ProjectsList.jsx     # projets et clients
│   ├── BasePrix.jsx         # catalogue de prix
│   ├── Estimation.jsx       # lignes, variantes, modèles, notes
│   ├── PieceCalculator.jsx  # calculatrice par pièce
│   └── Devis.jsx            # aperçu du devis, PDF, CSV, signatures
├── data/                    # catalogue, modèles, traductions FR / EN / PL
├── context/                 # langue
└── hooks/useLocalStorage.js
electron.cjs                 # processus principal Electron
```

## Données

Tout est enregistré dans le `localStorage` de l'application. Aucune donnée n'est envoyée sur un serveur.

## Auteur

Sébastien Mardaus
