# Atelier — Suivi de production

[![Deploy to GitHub Pages](https://github.com/Ailye/atelier-suivi-production/actions/workflows/deploy.yml/badge.svg)](https://github.com/Ailye/atelier-suivi-production/actions/workflows/deploy.yml)

Outil de suivi de production / commandes. Projet de démonstration servant de
pièce de portfolio (front **Angular 20**, architecture propre, **100 % de
couverture de tests**, CI/CD).

Une PME industrielle suit ses commandes de l'entrée en atelier jusqu'à la
livraison. Cet outil remplace le tableur : board de production, tableau de bord
d'atelier, et **détection automatique des commandes à risque de retard**.

**▶️ Démo en ligne : https://ailye.github.io/atelier-suivi-production/**

> Connexion : choisir un profil (Administrateur ou Opérateur), sans mot de passe.
> Les données sont pré-remplies en mémoire.

## Aperçu

### Tableau de bord — indicateurs + commandes à surveiller
![Tableau de bord](docs/screenshots/dashboard.png)

### Board de production — kanban glisser-déposer
![Board de production](docs/screenshots/board.png)

### Fiche commande — risque expliqué + historique horodaté
![Fiche commande](docs/screenshots/order-detail.png)

## Stack

- **Angular 20** — standalone components, signals, nouvelle syntaxe de contrôle (`@if`/`@for`)
- **Angular CDK** — glisser-déposer du board kanban
- **TypeScript strict**
- **Jest** — tests unitaires, **100 % de couverture** (seuil bloquant)
- **SCSS** + design tokens (aucune valeur de couleur/espacement en dur)
- **GitHub Actions** — tests + build + déploiement automatiques sur GitHub Pages

## Démarrage

```bash
npm install
npm start          # http://localhost:4200
```

À l'ouverture, choisir un profil (Administrateur ou Opérateur) sur l'écran de
connexion. Les données sont pré-remplies en mémoire.

## Scripts

```bash
npm start              # serveur de dev
npm run build          # build de production
npm test               # tests unitaires
npm run test:coverage  # tests + rapport de couverture (seuil 100 %)
```

## Fonctionnalités

- **Tableau de bord** — indicateurs (total, en production, terminées, en retard)
  et liste priorisée des commandes à surveiller.
- **Board production** — kanban par étape (À planifier → Découpe → Assemblage →
  Contrôle qualité → Terminé) ; glisser une carte la fait changer d'étape et
  journalise l'événement.
- **Commandes** — liste filtrable (recherche texte + filtre par étape).
- **Fiche commande** — détails, évaluation de risque expliquée, historique
  horodaté, action « passer à l'étape suivante ».
- **Authentification** — deux rôles (admin / opérateur) et protection des routes.
- **Détection de risque de retard** — heuristique transparente estimant si la
  production tiendra l'échéance (voir `src/app/core/services/risk.service.ts`).

## Architecture

```
src/app/
  core/         modèles, services (logique métier), guards
  shared/       composants présentationnels réutilisables + layout
  features/     une page = un dossier (auth, dashboard, board, orders)
```

Les composants sont **présentationnels** ; la logique vit dans les services
(`OrderStore`, `RiskService`, `AuthService`), réactifs via **signals**. Les
données sont en mémoire pour que la démo tourne en un `npm start`, mais chaque
service isole son accès aux données : brancher un vrai backend (API, Firebase…)
se fait **sans toucher aux composants**.

### La détection de risque, en bref

`RiskService.assess()` estime le temps restant (étapes restantes × cadence réelle
déduite de l'historique) et le compare à l'échéance client, puis classe la
commande en `low` / `medium` / `high` **avec une explication lisible**. C'est une
heuristique volontairement *transparente* (un atelier doit savoir *pourquoi* une
commande est signalée) ; le point d'entrée se remplace par un modèle ML sans
impacter le reste de l'application.

## Qualité & CI

- **100 % de couverture** (lignes, branches, fonctions, instructions) — seuil
  bloquant dans `jest.config.js`.
- À chaque push sur `main`, GitHub Actions exécute les tests, construit
  l'application et la déploie sur GitHub Pages (`.github/workflows/deploy.yml`).

## Captures d'écran

Les images de ce README sont régénérées automatiquement depuis l'app en cours
d'exécution :

```bash
npm start                 # dans un terminal
npm i -D playwright        # ponctuel, non versionné comme dépendance
node tools/capture-screenshots.mjs
```
