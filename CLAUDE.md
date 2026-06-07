# Claude Code Guidelines — Suivi de production

Conventions de ce repo. Adaptées de tes règles Treasure Hunt (React Native) à
ce projet Angular.

## Commits

Messages en **anglais**, format conventionnel :

```
<prefix>[(scope)]: <Verb> short title

- Detail point 1
- Detail point 2
```

Prefixes : `feat`, `fix`, `refactor`, `test`, `chore`, `docs`, `style`, `perf`.
Titre à l'impératif, sans point final, < 72 caractères.

## Architecture des composants

- Composants **présentationnels** : pas de logique métier, pas d'accès aux
  données. Ils reçoivent des `input()` et émettent des `output()`.
- La logique vit dans les **services** (`@Injectable`), réactifs via **signals**.
- Standalone components uniquement (pas de NgModule). `ChangeDetectionStrategy.OnPush`.

## Organisation des fichiers

- Un dossier par domaine, avec un **`index.ts`** qui ré-exporte (pas d'import
  profond depuis l'extérieur du dossier).
- Alias de chemins : `@core/*`, `@shared/*`, `@features/*`.

## Tests

- **Objectif 100 % de couverture** (seuil dans `jest.config.js`). Chaque `.ts`
  de logique a son `.spec.ts`. Exception : les barrels `index.ts`.
- Tester le **comportement** (ce que voit l'utilisateur), pas l'implémentation.
- `npm run test:coverage` avant chaque commit.

## Styling

- **Aucune valeur en dur** : couleurs, espacements, tailles, rayons passent par
  les tokens de `src/app/theme/_tokens.scss` (variables CSS).
- Noms **sémantiques** (`--color-accent`, `--space-md`) plutôt que bruts.

## Règles générales

- **TypeScript strict** — pas de `any`, pas d'assertion non justifiée.
- Strings visibles par l'utilisateur en **français** ; identifiants et
  commentaires de code en **anglais**.
- Aucune configuration secrète versionnée — variables d'environnement.
