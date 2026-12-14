# Plan de reprise — djotta-libs-oss

> État au 14/12/2026. Ce document est le plan de travail, pas un engagement de calendrier.
> Décisions actées : monorepo bun unique, scope npm `@rouftomb/*`, gamme MUI conservée et maintenue.

## 1. État des lieux (vérifié)

### Ce qui a été déplacé

| Projet | Emplacement dans le monorepo | Origine | Version npm publiée | Dernier push |
|---|---|---|---|---|
| react-mui-scheduler | `packages/mui/scheduler` | sous-module de `react-material-libs-app` | `2.0.4` (mai 2022) | 2024-05-30 |
| react-mui-fileuploader | `packages/mui/fileuploader` | sous-module de `react-material-libs-app` | `0.5.2` (janv. 2023) | 2023 |
| react-mui-webcam | `packages/mui/webcam` | `package.json` seul, aucun historique | jamais publié | — |
| react-mui-scheduler-demo | `apps/demo-scheduler` | dépôt `rouftom/react-mui-scheduler-demo` | privé (CRA) | 2022-05-11 |

Les deux libs étaient des **sous-modules** de l'app CRA `react-material-libs-app`. Elles en ont été extraites **sans perte** :

- clone complet depuis `.git/modules/src/<lib>` (296 / 237 objets, `git fsck` propre, aucun *alternate*) ;
- les modifications non commitées ont été reportées à l'identique — `git diff | sha1sum` et `git status --short` étaient **identiques** avant import ;
- `core.filemode=false` conservé (les fichiers viennent d'un montage qui met le bit exécutable partout) ;
- `node_modules/` (2023, inutilisable) **non** recopié ;
- historique importé dans le monorepo avec `git merge -s ours` + `git read-tree --prefix`, donc `git log -- <fichier>` fonctionne toujours.

### Travail non commité récupéré

Ce WIP a été commité sur des branches dans les dépôts d'origine, puis importé :

- **scheduler** — `feat/wip-month-view` (`f0ddc9c`) : refonte `MonthModeView` (+230 lignes), `Scheduler.jsx` (+120), `Toolbar`, `ToolbarSeachBar`, locales, nettoyage `package.json` (retrait `@mui/styles`), suppression de `package-lock.json`, README corrigé (`maxHeigh` → `maxHeight`).
- **fileuploader** — `fix/wip-uploader-refactor` (`e06135c`) : `FileUpload.tsx` réécrit (−166/+166), `FileAttachment`, `index.types.ts`, `dist/` sorti du suivi git.

### Dette technique constatée

- **Stack figée en 2022** : MUI v5, `@mui/lab` (alpha), `@mui/styles` (déprécié), React 18, Rollup 3 + Babel + `prop-types`, JSX non typé pour le scheduler, TS 4.9.
- **`@mui/lab` est le point de rupture** : `StaticDatePicker`, `AdapterDateFns` (import racine) et `Timeline*` ont disparu de MUI ≥ 6 → la lib ne compile plus avec un MUI à jour.
- **i18n global** : `i18next` + `react-i18next` en singleton, écrit `localStorage` **pendant le rendu** → casse en SSR (issue #17) et impose une configuration i18n à l'utilisateur.
- **Aucun test** dans les deux libs, lint non exécutable (`.eslintrc.js` sans dépendances).
- **Packaging** : `main`/`module` inversés sur fileuploader (`module` → UMD), pas d'`exports` complet, pas de `types` sur le scheduler, `sideEffects:false` alors que le paquet importe `@mui/material`.
- **webcam** : coquille vide ; le code réel de la démo (`src/ui/webcam/*`) est conservé dans `packages/mui/webcam/reference/`.
- **webcam** n'existe ni sur GitHub ni sur npm : nom libre.

### Backlog réel (issues ouvertes)

**Scheduler (12)** : durée > 1 h non rendue (#5), double-clic (#10), clic sur cellule occupée (#20), libellés des jours (#19), `localStorage`/SSR (#17), locale custom (#15), TypeScript (#12), date du DatePicker (#11), callbacks toolbar mode/date (#24), chevauchement multi-événements (#21), statut du projet (#7).

**Fileuploader (12)** : parsing d'extension (#32, #33, #25), `defaultFiles` non resynchronisé (#31), fichier non supporté par le navigateur (#30), `unstable_prepareCssVars` (#28), `context.removeFile` désynchronisé (#26), `maxUploadFiles` (#24), sourcemaps (#23), `FileAttachment` render (#18), messages non traduisibles (#19), surcharge de style (#14).

### Environnement

- `bun 1.4.2`, `node 26.5`, `git 2.53`, `gh` authentifié (`rouftomb`), npm authentifié **`rouftomb`** → scope `@rouftomb/*` publiable immédiatement.
- `/home` à **98 % (8,7 Go libres)**. Un workspace MUI + Vite + Tailwind pèse 1 à 2 Go : purger avant `bun install` (`bun pm cache rm`, anciens `node_modules`, `Libs/svg-world-maps-main.zip` 5,7 Mo).

---

## 2. Structure cible

```
djotta-libs-oss/
├── package.json                # bun workspaces (packages/mui/*, packages/tailwind/*)
├── bunfig.toml
├── tsconfig.base.json
├── turbo.json                  # caching build/test/lint
├── .changeset/
├── .github/workflows/          # ci.yml + release.yml (changesets + OIDC)
├── packages/
│   ├── mui/
│   │   ├── scheduler/          react-mui-scheduler      (maintenu, MUI v7, TS)
│   │   ├── fileuploader/       react-mui-fileuploader   (maintenu, MUI v7, TS)
│   │   └── webcam/             react-mui-webcam         (à créer)
│   └── tailwind/
│       ├── core/               @rouftomb/core           (tokens, cn, hooks, dates, locales)
│       ├── scheduler/          @rouftomb/scheduler      (principal)
│       ├── file-uploader/      @rouftomb/file-uploader  (principal)
│       └── webcam/             @rouftomb/webcam         (principal)
└── apps/
    ├── demo-scheduler/         démo (CRA → Vite 7 en Phase 2)
    ├── demo-file-uploader/     à créer (Vite 7)
    ├── demo-webcam/            à créer (Vite 7)
    └── docs/                   VitePress (guides, API, migration)
```

`apps/*` ne sont **pas** dans `workspaces` pour l'instant : tant que `demo-scheduler` est en CRA, il ferait entrer `react-scripts` dans l'installation. Ils seront ajoutés avec la migration Vite.

---

## 3. Choix techniques (et pourquoi)

| Sujet | Choix | Justification |
|---|---|---|
| Gestionnaire de paquets | **bun 1.4** (`bun install`, `bun test`, `bunx`) | déjà utilisé sur sarkiai-enterprise, install ~5× plus rapide, `bun test` intégré |
| Build libs | **tsdown** (rolldown/oxc) — repli **tsup** | ESM + CJS + `.d.ts` en une commande, plus de Babel ni de config Rollup à maintenir |
| Bundle démos | **Vite 7** + plugin React | remplace CRA/webpack, HMR immédiat |
| UI gamme Tailwind | **Tailwind v4 CSS-first** + primitives **Radix** + **CVA** + `clsx`/`tailwind-merge` | exactement le pattern de `@sarkiai/ui` (`org/amana/dev`) : tokens `@theme inline`, variantes `cva`, `data-slot`, `cn()` |
| UI gamme MUI | **MUI v7** + `@mui/x-date-pickers` v8 | `@mui/lab` supprimé, `@mui/styles` retiré |
| Dates | **date-fns v4** (imports de locale par sous-chemin) | déjà en place, tree-shakable, aucun adapter MUI requis côté Tailwind |
| Calendrier picker | **react-day-picker v10** | même composant que `packages/ui/src/components/Calendar.tsx` de sarkiai → cohérence visuelle |
| Drag & drop / resize | **@atlaskit/pragmatic-drag-and-drop** | framework-agnostique, accessible clavier, maintenu |
| i18n | dictionnaires JSON internes + prop `locale` + `messages` | supprime `i18next` (singleton + `localStorage` au render), corrige #17 |
| Tests unitaires | **bun test** + `@testing-library/react` + `happy-dom` | aligné sur sarkiai, zéro config |
| Tests visuels/E2E | **Playwright** sur `apps/demo-*` | 4 vues × clair/sombre × fr/ar (RTL) |
| Packaging | `publint` + `@arethetypeswrong/cli` + `size-limit` | attrape les `exports` cassés avant publication |
| Release | **changesets** + npm **trusted publishing (OIDC)** | pas de `NPM_TOKEN` en secret, provenance signée |
| Lint/format | **ESLint 9 flat** + `typescript-eslint` + Prettier 3 | une seule config à la racine |
| CI | GitHub Actions, matrix node 20/22, `bun install --frozen-lockfile` | build + test + attw + publint sur chaque PR |

### Contrat de styling de la gamme Tailwind

1. **Source (recommandé)** : `@import "@rouftomb/scheduler/styles.css";` + `@source "../node_modules/@rouftomb/scheduler/dist";` — les tokens (`--color-scheduler-*`) sont surchargeables par le thème du projet.
2. **Précompilé** : `@rouftomb/scheduler/styles.compiled.css` (Tailwind compilé, scope `.rts-root`) pour les projets sans Tailwind.

### API de la nouvelle gamme (esquisse)

```tsx
<Scheduler
  events={events}                       // start/end ISO|Date, allDay, color, groupLabel
  defaultView="month"                   // day | week | month | timeline | agenda
  views={['day','week','month','timeline']}
  date={date} onDateChange={fn}         // contrôlé / non contrôlé
  locale="fr" timeZone="Africa/Douala"
  startWeekOn="mon"
  onEventClick onCellClick onRangeSelect
  onEventChange onEventCreate onEventDelete
  renderEvent={fn} renderCell={fn} slots={{ toolbar, eventDialog }}
  messages={overrides}
/>
```

Pas de compatibilité MUI dans cette gamme (`options.transitionMode`, `PaperProps`, `alertProps` disparaissent) : un guide de migration est fourni (`apps/docs/migration-mui-to-tailwind.md`).

---

## 4. Phases d'implémentation

### Phase 0 — Atterrissage (0,5 j)

- [x] Committer le WIP des deux libs sur branches et importer l'historique dans le monorepo.
- [x] `git init` du monorepo, `README`, `LICENSE`, `PLAN.md`, `.gitignore`.
- [x] `package.json` racine (workspaces `packages/mui/*`, `packages/tailwind/*`).
- [ ] Supprimer les emplacements d'origine (`react-material-libs-app/src/react-mui-*` + `.git/modules/src/react-mui-*`) et les entrées `.gitmodules` / `workspaces` correspondantes.
- [ ] `bunfig.toml`, `tsconfig.base.json`, ESLint flat + Prettier, `turbo.json`.
- [ ] `bun install --frozen-lockfile` passe (committer `bun.lock`).
- [ ] `bun run typecheck` / `build` sur les paquets MUI.
- [ ] Nettoyage disque — viser ≥ 15 Go libres.

**Sortie** : workspace qui installe, build et typecheck, CI verte sur `main`.

### Phase 1 — Socle & chaîne de publication (1 j)

- [ ] `packages/tailwind/core` : `cn()`, tokens CSS (`@theme inline`), `useControllableState`, `useMediaQuery`, `useIsomorphicLayoutEffect`, helpers de dates + registre de locales (ar, de, en, es, fr, ja, ko, zh — repris des `locales/*.json` existants).
- [ ] Gabarit `tsdown` : ESM + CJS + `.d.ts`, `exports` complet, `sideEffects: ["**/*.css"]`, `files: ["dist"]`.
- [ ] `publint` + `attw` + `size-limit` dans `bun run check`.
- [ ] Changesets + `release.yml` (OIDC) ; `npm publish --dry-run` des 4 paquets.
- [ ] Publication d'un `0.0.1-alpha.0` de `@rouftomb/core` (preuve de bout en bout).

**Sortie** : un paquet installable depuis le registry, `attw`/`publint` verts, provenance visible sur npm.

### Phase 2 — Scheduler Tailwind (5 à 7 j) — le gros morceau

1. **Modèle de données** : `EventInput` (start/end réels, `allDay`, `color`, `groupLabel`, `user`, `meta`), normalisation, tri, **layout des chevauchements** (algorithme colonnes) → #5, #21.
2. **4 vues** : Month, Week, Day, Timeline (+ `agenda`), réécrites en Tailwind/CSS Grid, sans `Table` MUI ; `min/maxWidth` deviennent des contraintes responsives.
3. **Toolbar** : navigation, sélecteur de vue, `Popover` + `react-day-picker` (remplace `StaticDatePicker`), recherche débouncée avec résultats clavier, menu d'options, slots custom → #11, #19, #24.
4. **i18n** : `locale` + `messages`, RTL (`dir="rtl"`) pour `ar`, formats `Intl` ; plus de `localStorage` → #17, #15.
5. **Interaction** : clic cellule → #20 ; clic/double-clic événement → #10 ; sélection de plage, drag-move, resize, suppression clavier, dialogue d'édition Radix.
6. **A11y** : grille ARIA, roving tabindex, flèches/PageUp/PageDown, focus visible, `aria-live` ; `axe` dans les tests.
7. **Démo Vite** : `apps/demo-scheduler` migre la démo existante (sélecteurs mode/locale/thème, jeu d'événements « médical ») + playground de props.
8. **Compat API** : `legacyStyle` disparaît, `options.transitionMode` → prop `transition="fade|zoom|none"`.

**Sortie** : tableau de correspondance ancien prop → nouveau prop, démo déployée (GitHub Pages), `0.1.0` publiée.

### Phase 3 — File uploader & webcam Tailwind (3 à 4 j)

**File uploader** : dropzone (dnd natif + `paste`), validation centralisée (MIME, `allowedExtensions` **avec parsing correct** → #32/#33/#25, taille, dimensions, `maxUploadFiles` → #24, doublons), `accept`/`multiple`/`capture`, liste triable, aperçus image, progression **par fichier** via adaptateur (`onUpload`, `uploadFile`, `abort`, retry), erreurs traduisibles → #19, `defaultFiles` resynchronisé → #31, API headless (`useFileUpload`) + preset stylé, identité par `id` et non par index → #26.

**Webcam** : `useWebcam` (devices, bascule caméra, contraintes, états permission/erreur, cleanup strict), `<Webcam>` (miroir, overlays, `aspect-ratio`), capture photo → `Blob` (canvas `toBlob`), enregistrement `MediaRecorder` (webm/mp4, timer, taille), galerie, téléchargement/partage, vumètre audio, cas Safari/iOS documentés. Référence : `packages/mui/webcam/reference/*`.

**Sortie** : 3 démos Vite, `0.1.0` publiées, compatibilité navigateurs documentée.

### Phase 4 — Gammes MUI maintenues (2 à 3 j)

- [ ] MUI v5 → **v7** ; `@mui/lab` → `@mui/x-date-pickers` v8 (`StaticDatePicker` → `DateCalendar`, `AdapterDateFns` → `AdapterDateFnsV3/V4`) ; `@mui/styles` supprimé ; `Timeline*` remplacé par un composant maison.
- [ ] Scheduler : migration **TypeScript** complète (#12), `prop-types` supprimé, `forwardRef` conservé (React 18), `peerDependencies` `react >=18 <20`.
- [ ] Socle partagé : `@rouftomb/core` fournit dates/locales/layout des chevauchements → #5/#21 corrigés aussi côté MUI.
- [ ] Mêmes correctifs reportés (double-clic, clic cellule, SSR, locale custom).
- [ ] Fileuploader `1.0.0` (breaking : `dist` propre, `exports` corrects, `bannerProps`/`containerProps`/`placeholderImageDimension` supprimés), `react-mui-webcam` créé et publié en `0.1.0`.
- [ ] `react-mui-scheduler@3.0.0` + guide de migration v2 → v3.

**Sortie** : les 3 paquets MUI tournent sous React 19 + MUI 7, démos Vite équivalentes.

### Phase 5 — Fonctionnalités nouvelles (en continu, priorisées par les issues)

Scheduler : récurrence (RRULE, paquet optionnel `@rouftomb/scheduler-rrule`), vue ressources, `allDay` multi-jours, fuseaux horaires (`Intl`), export ICS, mini-calendrier, thèmes prédéfinis, preset « médical » issu de la démo.

Uploader : upload résumable par morceaux, glisser-déposer entre listes, réordonnancement, compression client optionnelle, capture webcam → upload direct (croisement avec `@rouftomb/webcam`).

### Phase 6 — Qualité, docs, release (2 à 3 j)

- [ ] Couverture ≥ 80 % sur `core` et `scheduler` (vues, layout, i18n, clavier).
- [ ] Playwright : 4 vues × clair/sombre × fr/ar (RTL) + drag/resize.
- [ ] `size-limit` : budget par paquet (`scheduler` ≤ 40 ko gzip hors React/date-fns), suivi en CI.
- [ ] `apps/docs` : installation, props, slots, theming, migration MUI → Tailwind, changelog.
- [ ] README/GIF à jour, sujets GitHub, keywords npm, badges (CI, npm, bundle).
- [ ] Pas de `npm deprecate` des anciennes versions : la gamme MUI reste supportée, seul le README avertit.

**Sortie** : `1.0.0` gamme Tailwind, `3.x`/`1.x` MUI, docs publiées, releases GitHub.

---

## 5. Correspondance backlog → livrable

| Issue | Phase | Traitement |
|---|---|---|
| scheduler #5 durée > 1 h | 2.1 | modèle start/end réel + layout colonnes |
| scheduler #21 multi-événements | 2.1 | idem, chevauchement côte à côte |
| scheduler #10 double-clic | 2.5 | gestionnaire unique pointer/click + test |
| scheduler #20 clic cellule occupée | 2.5 | cible d'événement en `pointer-events` explicite |
| scheduler #19 libellés jours | 2.3 | `messages` + `startWeekOn` testé |
| scheduler #17 localStorage SSR | 2.4 | suppression de l'écriture au render |
| scheduler #15 locale custom | 2.4 | prop `messages` / `locales` extensible |
| scheduler #12 TypeScript | 2 + 4 | gamme Tailwind TS dès le départ, MUI migré |
| scheduler #11 date DatePicker | 2.3 | `onDateChange` contrôlé |
| scheduler #24 callbacks toolbar | 2.3 | `onViewChange`, `onDateChange`, `onSearch` |
| uploader #32/#33/#25 extensions | 3 | parseur d'extension unique + tests paramétrés |
| uploader #31 defaultFiles | 3 | sync par `id`, test de régression |
| uploader #30 fichier non supporté | 3 | erreurs typées, pas d'exception |
| uploader #26 removeFile/index | 3 | identité par `id` |
| uploader #24 maxUploadFiles | 3 | validation centralisée |
| uploader #19 messages | 3 | dictionnaire i18n |
| uploader #18/#23/#28 | 3 + 4 | réécriture + packaging propre + MUI v7 |
| uploader #14 style override | 3 | `className` + tokens, plus de `sx` imposé |

---

## 6. Risques

| Risque | Impact | Mitigation |
|---|---|---|
| Perte du WIP non commité | élevé | déjà commité et importé ; diff vérifié identique |
| Disque à 98 % | bloquant (install impossible) | purge préalable, store unique bun, pas de `node_modules` dupliqués |
| `@mui/lab` → x-date-pickers : API différente | moyen | isolé dans `Toolbar`, traité en Phase 4 |
| Tailwind v4 mal consommé (scan des sources) | moyen | deux modes de styling + doc + `publint` |
| RTL / fuseaux horaires | moyen | Playwright `ar` + `timeZone` explicite |
| Webcam non testable en CI | moyen | mocks `navigator.mediaDevices`, E2E local documenté |
| Divergence gamme MUI / Tailwind | moyen | socle `@rouftomb/core` partagé, tests communs |
| Paquets MUI et Tailwind dans le même `bun install` (MUI v5 puis v7 pendant la transition) | moyen | versions résolues par paquet (`peerDependencies`), CI par paquet |

---

## 7. Ordre d'exécution

```
Phase 0 (0,5 j) → Phase 1 (1 j) → Phase 2 (5-7 j) → Phase 3 (3-4 j)
                → Phase 4 (2-3 j) → Phase 6 (2-3 j) → Phase 5 en continu
```

Premier jalon visible : **démo scheduler Tailwind publiée** (fin de Phase 2), avant même le rafraîchissement complet de la gamme MUI.
