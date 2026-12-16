# Plan de reprise — djotta-libs-oss

> État au 15/12/2026. Ce document est le plan de travail, pas un engagement de calendrier.
> Décisions actées : monorepo bun unique, scope npm `@rouftomb/*`, gamme MUI conservée et maintenue,
> cible **MUI v9** (et non v7), paquets reliés à leurs dépôts GitHub existants.

## 1. État des lieux (vérifié)

### Ce qui est dans le monorepo

| Paquet | Emplacement | Dépôt GitHub lié | Version npm publiée | Dernier push |
|---|---|---|---|---|
| react-mui-scheduler | `packages/mui/scheduler` | `rouftom/react-mui-scheduler` | `2.0.4` (mai 2022) | 2024-05-30 |
| react-mui-fileuploader | `packages/mui/fileuploader` | `rouftom/react-mui-fileuploader` | `0.5.2` (janv. 2023) | 2023 |
| react-mui-webcam | `packages/mui/webcam` | *aucun dépôt (nom libre)* | jamais publié | — |
| license-keygen-next | `packages/node/license-keygen-next` | `rouftom/license-keygen-next` | `0.2.2` | 2024-05-10 |
| react-mui-scheduler-demo | `apps/demo/scheduler` | `rouftom/react-mui-scheduler-demo` | privé (CRA) | 2022-05-11 |

Les deux libs MUI étaient des **sous-modules** de l'app CRA `react-material-libs-app`. Elles en ont été extraites **sans perte** :

- clone complet depuis `.git/modules/src/<lib>` (296 / 237 objets, `git fsck` propre, aucun *alternate*) ;
- `git diff | sha1sum` et `git status --short` **identiques** avant import ;
- `core.filemode=false` conservé (montage qui met le bit exécutable partout) ;
- `node_modules/` (2023, inutilisable) **non** recopié ;
- historique importé par `git merge -s ours` + `git read-tree --prefix` : `git log --follow -m` remonte bien aux commits d'origine.

`license-keygen-next` a été importé depuis son dépôt GitHub `main`, qui est **exactement** la version publiée `0.2.2` (vérifié : `npm view license-keygen-next version` → `0.2.2`). Le `.tarball` local `license-keygen-next-0.2.0.tgz` (juil. 2023) est donc périmé — ignoré. `.idea/`, `.npmrc` (vide), `.travis.yml` et `package-lock.json` retirés de l'arbre.

### Travail non commité récupéré

Commité sur branches dans les dépôts d'origine, puis importé :

- **scheduler** — `feat/wip-month-view` (`f0ddc9c`) : refonte `MonthModeView` (+230 lignes), `Scheduler.jsx` (+120), `Toolbar`, `ToolbarSeachBar`, locales, nettoyage `package.json` (retrait `@mui/styles`), `package-lock.json` supprimé, README corrigé.
- **fileuploader** — `fix/wip-uploader-refactor` (`e06135c`) : `FileUpload.tsx` réécrit (−166/+166), `FileAttachment`, `index.types.ts`, `dist/` sorti du suivi git.

### Cible MUI : **v9**, pas v7

Constats vérifiés sur le registry et la doc (15/12/2026) :

| Paquet | Version | Remarque |
|---|---|---|
| `@mui/material` | **9.6.0** | v9 stable ; il n'y a **pas eu de v8** Material UI (le guide de migration est « v7 → v9 ») |
| `@mui/lab` | **9.0.0-beta.11** | toujours en beta ; il ne reste que **Masonry** et **Timeline** |
| `@mui/x-date-pickers` | **9.19.0** | peer `@mui/material: ^7.3.0 || ^9.0.0` (donc incompatible avec v5/v6) |
| `@mui/system` / `@mui/icons-material` | 9.6.0 | à suivre |
| `@mui/x-scheduler` | **9.0.0-beta.17** | Event Calendar **MIT** (vues, ressources, drag & drop, resize, thème) ; Premium pour récurrence, timeline, lazy loading |

**Le blocage n'est pas la version de MUI mais `@mui/lab`** : notre code importe
`@mui/lab/AdapterDateFns`, `@mui/lab/LocalizationProvider` et `@mui/lab/StaticDatePicker`,
qui ont disparu (depuis v5 stable) au profit de `@mui/x-date-pickers` :
`AdapterDateFns` + `LocalizationProvider` + **`DateCalendar`** (remplaçant de `StaticDatePicker`).
Seul `Timeline*` reste dans le lab v9, en **beta** → décision : Timeline maison (aucune dépendance beta).

### Paysage : MUI X Scheduler (impact produit)

MUI X v9 livre désormais un **scheduler officiel** : `@mui/x-scheduler@9.0.0-beta.17`,
Event Calendar **MIT** (jour/semaine/mois, ressources, drag & drop, resize, thème,
localisation, timezones), et `@mui/x-scheduler-premium` pour la récurrence,
la timeline ressource et le lazy loading.

Conséquences assumées pour notre gamme MUI :

- **Ne pas réécrire un clone** : on garde `react-mui-scheduler` comme scheduler
  *léger et autonome* — 8 locales, 4 vues, aucune dépendance X/Premium,
  quelques dizaines de ko, API v2 → v3 documentée. C'est la seule zone où MUI X
  ne joue pas (il impose X et une licence pour la récurrence/timeline).
- **Interop plutôt que concurrence** : ajouter un adaptateur de forme
  d'événement (`fromXEvents` / `toXEvents`) dans `@rouftomb/core` pour faciliter
  l'arrivée et le départ des utilisateurs de MUI X, + une page de comparaison
  dans `apps/docs`.
- **La gamme Tailwind est le vrai différenciant** : hors MUI (Radix/shadcn/
  Tailwind v4), MUI X n'est pas une option ; c'est là que se concentre l'effort
  produit (Phases 2-3).
- **Veille** : si MUI X Scheduler stabilise son Event Calendar MIT, la gamme MUI
  se positionne en « migration / léger / multilingue », pas en « plus de
  fonctionnalités ».

### Ruptures v5 → v9 déjà localisées dans notre code

| Rupture | Introduite | Occurrences |
|---|---|---|
| `Hidden` supprimé | v6 | `scheduler/src/Toolbar.jsx` (3 blocs), `fileuploader/src/FileUpload.tsx` (2 blocs) |
| `Grid` v1 (`item xs/sm/md`) supprimé, API v2 `size={{...}}` | v7 (GridLegacy), **v9 supprime GridLegacy** | `scheduler/src/Toolbar.jsx:160,231,298` |
| `PlayCircleOutline` retiré (23 icônes `*Outline`) | **v9** | `scheduler/src/EventItem.jsx`, `fileuploader/src/FileUpload.tsx` |
| `@mui/lab` DatePicker/adapters supprimés | v5 | `scheduler/src/Toolbar.jsx:5,12,13` |
| `@mui/styles` (`makeStyles`/`withStyles`) retiré | v6 | déjà nettoyé par le WIP scheduler |
| `PaperProps` / `TransitionComponent` / `components` / `componentsProps` retirés | **v9** | API publique du scheduler (`AlertProps`, `PaperProps`, `slots`) |
| `disableEscapeKeyDown` retiré (Dialog/Modal) | **v9** | à surveiller dans les dialogues |
| `renderTags` → `renderValue`, `getTagProps` → `getItemProps` | **v9** | non utilisé aujourd'hui, mais l'`Autocomplete` de la toolbar y touche |
| `MenuItem`/`Tab` hors conteneur : erreur | **v9** | vérifier `TaskMenu` de la démo |
| Cibles navigateurs : Chrome 117, Safari 17 | **v9** | à refléter dans les `browserslist` / `engines` |
| Détection jsdom/happy-dom modifiée | **v9** | impacte les futurs tests |

### Backlog réel (issues ouvertes)

**Scheduler (12)** : durée > 1 h non rendue (#5), double-clic (#10), clic sur cellule occupée (#20), libellés des jours (#19), `localStorage`/SSR (#17), locale custom (#15), TypeScript (#12), date du DatePicker (#11), callbacks toolbar mode/date (#24), chevauchement multi-événements (#21), statut du projet (#7).

**Fileuploader (12)** : parsing d'extension (#32, #33, #25), `defaultFiles` non resynchronisé (#31), fichier non supporté par le navigateur (#30), `unstable_prepareCssVars` (#28), `context.removeFile` désynchronisé (#26), `maxUploadFiles` (#24), sourcemaps (#23), `FileAttachment` render (#18), messages non traduisibles (#19), surcharge de style (#14).

### Environnement

- `bun 1.4.2`, `node 26.5`, `git 2.53`, `gh` et npm authentifiés (`rouftomb`) → scope `@rouftomb/*` publiable immédiatement.
- `/home` est passé de 8,7 Go à **~27 Go libres** après purge des caches (`~/.npm/_cacache`, `~/.bun/install/cache`) ; le workspace installé pèse ~1,2 Go.

---

## 2. Structure cible

```
djotta-libs-oss/
├── package.json                # bun workspaces (packages/{mui,node,tailwind}/*, apps/demo/*)
├── bunfig.toml
├── tsconfig.base.json
├── turbo.json
├── .changeset/
├── .github/workflows/          # ci.yml + release.yml (changesets + OIDC)
├── scripts/mirror-packages.sh  # push par paquet vers les dépôts GitHub existants
├── packages/
│   ├── mui/
│   │   ├── scheduler/          react-mui-scheduler      (MUI v9, TS)
│   │   ├── fileuploader/       react-mui-fileuploader   (MUI v9, TS)
│   │   └── webcam/             react-mui-webcam         (à créer, MUI v9)
│   ├── node/
│   │   └── license-keygen-next/ license-keygen-next     (0.2.2, à moderniser)
│   └── tailwind/
│       ├── core/               @rouftomb/core
│       ├── scheduler/          @rouftomb/scheduler      (principal)
│       ├── file-uploader/      @rouftomb/file-uploader  (principal)
│       └── webcam/             @rouftomb/webcam         (principal)
└── apps/
    └── demo/
        ├── scheduler/          démo Vite 8 (ex-CRA), MUI v9 + React 19
        ├── fileuploader/       démo Vite 8, MUI v9 + React 19
        ├── webcam/             à créer (lib encore stub)
        └── docs/               VitePress
```

`apps/demo/*` sont dans les `workspaces` : les démos consomment les paquets via
`workspace:*` et un alias Vite vers la **source**, donc aucune publication ni
rebuild n'est nécessaire pour tester une modification de lib.

### Dépôts GitHub : source unique, miroirs

Trois dépôts existent et restent la **vitrine publique** des paquets MUI/node :

```
origin                              → rouftom/djotta-libs-oss        (à créer)
scheduler    → rouftom/react-mui-scheduler
fileuploader → rouftom/react-mui-fileuploader
license-keygen → rouftom/license-keygen-next
```

- Le **monorepo est la source de vérité** (un seul historique, un seul CI).
- Chaque `package.json` conserve `repository` → son dépôt historique : c'est ce que npm affiche et ce que les utilisateurs consultent.
- `scripts/mirror-packages.sh` fait `git subtree split -P <paquet>` puis pousse sur une branche `monorepo` des trois dépôts. **Aucun push sur `main`** de ces dépôts sans validation explicite (ce serait une réécriture d'historique).
- Les `README` des dépôts miroirs reçoivent un bandeau « source de développement : `rouftom/djotta-libs-oss` ».
- Limite assumée : `git subtree split` aplatit l'historique au point d'import (1 commit pour scheduler) — l'historique complet des dépôts d'origine est déjà dans le monorepo, donc rien n'est perdu ; les miroirs servent à la consultation et à npm.

> Alternative si tu préfères que les dépôts historiques restent la source : le monorepo devient un agrégateur de sous-modules (ce qu'on vient de quitter) — non recommandé.

---

## 3. Choix techniques (et pourquoi)

| Sujet | Choix | Justification |
|---|---|---|
| Gestionnaire de paquets | **bun 1.4** | déjà utilisé sur sarkiai-enterprise, install ~5× plus rapide, `bun test` intégré |
| Build libs | **tsdown** (rolldown/oxc), repli **tsup** | ESM + CJS + `.d.ts` en une commande, plus de Babel ni de Rollup à maintenir |
| Bundle démos | **Vite 7** + plugin React | remplace CRA/webpack |
| UI gamme Tailwind | **Tailwind v4 CSS-first** + **Radix** + **CVA** + `clsx`/`tailwind-merge` | pattern de `@sarkiai/ui` (`org/amana/dev`) : tokens `@theme inline`, `cva`, `data-slot`, `cn()` |
| UI gamme MUI | **MUI v9.6** + `@mui/x-date-pickers` **v9** + `@mui/icons-material` v9 | lab v9 réduit à Masonry/Timeline ; x-date-pickers v9 exige `@mui/material ^7.3 || ^9` |
| Timeline (MUI) | composant maison | évite une dépendance à `@mui/lab@9.0.0-beta` |
| Positionnement scheduler MUI | léger, 8 locales, 4 vues, sans MUI X ni Premium | MUI X Scheduler couvre déjà le besoin MUI « riche » ; notre valeur est le poids, le coût zéro et la migration |
| Interop MUI X | adaptateur `fromXEvents`/`toXEvents` dans `@rouftomb/core` | évite l'enfermement, facilite l'adoption et la sortie |
| Dates | **date-fns v4** | compatible x-date-pickers v9 (`^2.25 || ^3.2 || ^4`) et tree-shakable |
| Calendrier picker (Tailwind) | **react-day-picker v10** | même composant que `Calendar.tsx` de sarkiai |
| Drag & drop / resize | **@atlaskit/pragmatic-drag-and-drop** | framework-agnostique, accessible clavier |
| i18n | dictionnaires JSON internes + props `locale`/`messages` | supprime `i18next` (singleton + `localStorage` au render) → #17 |
| Tests unitaires | **bun test** + `@testing-library/react` + `happy-dom` | aligné sur sarkiai ; noter le changement v9 de détection jsdom/happy-dom |
| Tests visuels/E2E | **Playwright** | 4 vues × clair/sombre × fr/ar (RTL) |
| Packaging | `publint` + `attw` + `size-limit` | `files` à corriger aussi sur `license-keygen-next` (le tarball 0.2.2 embarque `.idea/`, `test/`, `test.js`) |
| Release | **changesets** + npm **trusted publishing (OIDC)** | pas de `NPM_TOKEN`, provenance signée |
| Lint/format | **ESLint 9 flat** + `typescript-eslint` + Prettier 3 | `license-keygen-next` est encore sur ESLint 6/standard 14 |
| CI | GitHub Actions, node 20/22, `bun install --frozen-lockfile` | build + test + attw + publint par PR |

### `license-keygen-next` : état et cible

Version 0.2.2, ~600 lignes de CommonJS, **zéro test exécutable utile** (mocha 8 + chai 4), dépendances
`md5`, `moment`, `uid-safe`, ESLint 6. Cible : TypeScript + ESM/CJS, `node:crypto` (md5 → `createHash('md5')`,
`uid-safe` → `randomBytes`), `moment` → `date-fns`/`Date` natif (ou `Temporal` plus tard), signatures typées,
tests `bun test`, `files: ["dist"]`, mêmes exports publics pour ne pas casser les 4 projets qui l'utilisent.

### Contrat de styling de la gamme Tailwind

1. **Composants** : classes utilitaires Tailwind + variables `--rt-*` (tokens de `@rouftomb/core`) en valeurs arbitraires, **avec repli en dur** (`bg-[var(--rt-color-surface,#ffffff)]`) : la vue reste lisible avant toute configuration.
2. **Hôte Tailwind v4** : `@source "../node_modules/@rouftomb/scheduler/dist";` + `tokensToCssText()` injecté dans le `<head>` (ou `--rt-*` définies à la main). Tailwind v3 : ajouter le même chemin à `content`. Vérifié par `apps/demo/scheduler-tailwind` (classes de `dist/` bien générées dans le CSS final).
3. **Précompilé (plus tard)** : `@rouftomb/scheduler/styles.compiled.css` scopé, pour les projets sans Tailwind.

### API de la nouvelle gamme (esquisse)

```tsx
<Scheduler
  events={events}                       // start/end ISO|Date, allDay, color, groupLabel
  defaultView="month"                   // day | week | month | timeline | agenda
  views={['day','week','month','timeline']}
  date={date} onDateChange={fn}
  locale="fr" timeZone="Africa/Douala"
  startWeekOn="mon"
  onEventClick onCellClick onRangeSelect
  onEventChange onEventCreate onEventDelete
  renderEvent={fn} renderCell={fn} slots={{ toolbar, eventDialog }}
  messages={overrides}
/>
```

Pas de compatibilité MUI dans cette gamme : guide de migration fourni (`apps/docs/migration-mui-to-tailwind.md`).

---

## 4. Phases d'implémentation

### Phase 0 — Atterrissage (0,5 j)

- [x] Sortir les sous-modules, committer le WIP, importer les 4 historiques.
- [x] Importer `license-keygen-next@0.2.2` (dépôt `main` = version npm).
- [x] `package.json` racine, `README`, `LICENSE`, `PLAN.md`, `.gitignore`, remotes des 3 dépôts.
- [x] Purger le disque (≥ 15 Go libres) avant la première installation — 27 Go libres.
- [x] `bunfig.toml`, `tsconfig.base.json`, ESLint flat + Prettier, `turbo.json`, `scripts/mirror-packages.sh`.
- [x] `bun install` + `bun.lock` commité ; `bun run typecheck`/`build` verts sur les paquets MUI et node.
- [x] CI minimale verte (install + lint + typecheck + build + test) — `ci.yml` écrit.
- [x] `gh repo create rouftom/djotta-libs-oss` — créé **privé**, `main` poussé (108 commits) ; passage en public après la première release.

**Avancement** : outillage câblé (turbo, ESLint 9, Prettier, tsdown, changesets),
`bun run check` vert (lint 0 erreur, typecheck, build ESM+CJS, 15 tests),
`publint` + `attw` verts sur les deux paquets MUI, démos Vite 8 opérationnelles.

**Sortie** : workspace qui installe, lint, typecheck et build ; CI verte sur `main`.

### Phase 1 — Socle & chaîne de publication (1 j)

- [x] `packages/tailwind/core` : `cn()`, tokens CSS, `useControllableState`, `useMediaQuery`, `useIsomorphicLayoutEffect`, helpers de dates + registre de locales (ar, de, en, es, fr, ja, ko, zh) — 29 tests, zéro dépendance.
- [x] Gabarit `tsdown` : ESM + CJS + `.d.ts`, `exports` complet, `sideEffects`, `files`, `publishConfig.access`.
- [x] `publint` + `attw` verts sur `@rouftomb/core` (pas encore de `size-limit`).
- [x] `npm publish --dry-run` : `@rouftomb/core@0.1.0` (45,8 kB, 10 fichiers) et
  `@rouftomb/scheduler@0.1.0` (130,2 kB, 10 fichiers), tarballs valides.
- [ ] Publication de `0.1.0` (`core` + `scheduler`) : versionnée et vérifiée,
  **en attente de validation explicite** (action irréversible côté npm).

**Sortie** : paquet installable depuis le registry, `attw`/`publint` verts, provenance npm.

### Phase 2 — Scheduler Tailwind (5 à 7 j) — le gros morceau

1. **Modèle** : `EventInput` (start/end réels, `allDay`, `color`, `groupLabel`, `user`, `meta`), tri, **layout des chevauchements** → #5, #21.
   *Fait* : `@rouftomb/scheduler` expose `normalizeEvents` (validation + `issues`),
   `fromLegacyEvent` (pont v2), `layoutOverlaps` (grappes par colonnes) et
   `groupEventsByDay`, avec 21 tests.
2. **4 vues** : Month, Week, Day, Timeline (+ `agenda`), Tailwind/CSS Grid, sans `Table` MUI.
   *Fait* : `MonthView` (grille 6×7, regroupement par jour, journée entière, « +n »),
   `WeekView` (grille horaire, 7 ou 1 colonne, événements rognés sur le jour et
   la plage visible, partage de largeur des chevauchements), `TimelineView`
   (frise par ressource, barres continues de nuit, couloirs) et `Scheduler`
   contrôlable (`date`/`view` + callbacks) avec `SchedulerToolbar` (navigation,
   titre par vue, sélecteur de vue). Les cinq vues sont rendues.
3. **Toolbar** : navigation et sélecteur de vue *faits*. *Fait aussi* : sélecteur
   de date (`DatePickerPopover`, grille maison sur `getMonthMatrix` — `Popover`
   et `react-day-picker` écartés pour éviter une feuille de style externe).
   *Fait aussi* : recherche débouncée (`searchable` + `filterEvents`, accents et
   casse ignorés, 5 vues filtrées). *Fait aussi* : `toolbarExtra` (slot de
   toolbar) et `renderEvent` (slot de contenu d'événement, #19/#24 côté API).
   Reste : menu d'options déroulant dans la toolbar.
4. **i18n** : `locale` + `messages`, RTL (`ar`), formats `Intl`, plus de `localStorage` → #17, #15.
   *Fait* : dictionnaires 8 langues et `createTranslator` dans `@rouftomb/core`,
   partagés par la gamme Tailwind ; `Scheduler` pose `dir="rtl"` pour `ar`.
5. **Interaction** : clic cellule #20, clic/double-clic événement #10, sélection de plage, drag-move, resize, suppression clavier, dialogue de création.
   *Fait* : `onSlotClick(start, end)` sur chaque heure des vues semaine/jour
   (bouton transparent sous les événements), en plus de `onDayClick`.
   *Fait aussi* : `onEventDoubleClick` dans les quatre vues (le clic simple est
   conservé, sans temporisation) et `onRangeSelect` — glisser ou `Maj` + flèches,
   plage ordonnée, traversée de minuit, aperçu `color-mix()`. *Fait aussi* :
   `EventEditorDialog` (`<dialog>` natif, validation, création et édition).
   *Fait aussi* : `AgendaView` (liste chronologique par jour, `buildAgenda`,
   `agendaDays`, jour de début pour le multi-jours), cinquième vue par défaut.
   *Fait aussi* : drag-move (`onEventMove`) et resize (`onEventResize`) au pas de
   l'heure, `moveEventRange`/`resizeEventRange` exportés, durée et minutes
   conservées, clic préservé, multi-jours exclu.
   *Fait aussi* : suppression au clavier (`Suppr`/`Retour arrière` sans
   modificateur, `onEventDelete`). L'interaction de la phase 2 est complète.
6. **A11y** : grille ARIA, roving tabindex, flèches/PageUp/PageDown, `aria-live`, `axe`.
   *Fait* : grille mois en `grid`/`row`/`gridcell`, `aria-current="date"`,
   roving tabindex, flèches ±1 jour / ±7 jours, `Home`/`End`, `PageUp`/`PageDown`
   (via `onMonthChange`), `Entrée`/`Espace`, `aria-live` sur le titre.
   *Fait aussi* : flèches dans la grille horaire (`↓`/`↑` d'une heure,
   `←`/`→` d'un jour, `Home`/`End`, `Entrée`/`Espace`) avec *roving tabindex*.
   *Fait aussi* : audit `axe-core` (`src/__tests__/a11y.test.tsx`) sur les
   quatre vues, l'état vide, le « +n », le sélecteur de date ouvert et une vue
   arabe ; `color-contrast` désactivé (pas de mise en page sous happy-dom).
   Reste : piège de focus des dialogues (quand il y en aura un).
7. **Démo Vite** : `apps/demo/scheduler` migre la démo existante + playground de props.
   *Fait (Tailwind)* : `apps/demo/scheduler-tailwind` (Vite 8 + Tailwind v4,
   port 3002) consomme le paquet **construit**, change de langue (dont `ar` en
   RTL), de début de semaine et de thème (`tokensToCssText` à chaud).
8. **Compat API** : `legacyStyle` disparaît, `options.transitionMode` → `transition="fade|zoom|none"`.
   *Fait* : tableau v2 → v3 dans le README du paquet (événements, options,
   toolbar, callbacks, ajouts v3) et `fromLegacyEvent` pour le pont.

**Sortie** : tableau ancien prop → nouveau prop (fait), démo (faite), `0.1.0`
versionnée (publication à valider).

**File uploader** — *fait* : `@rouftomb/uploader` expose `validateFiles`
(MIME/`accept` avec jokers, `allowedExtensions` normalisés — `.PNG`, `png`,
`*.png` → `png` → #32/#33/#25, taille, `maxFiles` comptant l'existant → #24,
doublons nom+taille+date → #26, dimensions d'image après décodage),
`useFileUpload` (adaptateur `uploadFile(file, { onProgress, signal })`,
`autoUpload`, `maxConcurrent`, progression par fichier, annulation, reprise,
aperçus, `defaultFiles` resynchronisé → #31) et le preset `Uploader`
(glisser-déposer, `paste`, sélecteur, liste avec progression/`progressbar`,
refus dans une région `role="alert"`, `renderFile`, `className` par partie).
Libellés dans `@rouftomb/core` (`UPLOADER_MESSAGES`, 8 langues) →
`createUploaderTranslator` / `useUploaderTranslator` (#19). Démo
`apps/demo/uploader-tailwind` (port 3003), 52 tests (modèle, hook, composant,
axe). Reste : liste triable par glisser-déposer (volontairement écartée),
`capture` (l'input natif le porte déjà via `accept` sur mobile).

**Webcam** — *fait* : `@rouftomb/webcam` expose `useWebcam` (permission, flux
rattaché au `<video>`, bascule de caméra par `deviceId`, erreurs normalisées,
capture photo), `useMediaRecorder` (webm vp9/vp8, repli mp4 avc1 pour Safari,
chronomètre, clôture quand le flux change), `useMediaGallery` (URL d'objet
révoquées au retrait et au démontage), `downloadMedia` / `shareMedia` (Web Share
avec repli sur le téléchargement), `useAudioLevel` (vumètre `AnalyserNode`) et le
preset `Webcam` (miroir, overlay d'état, `aspect-ratio`, galerie, boutons
nommés). Libellés dans `@rouftomb/core` (`WEBCAM_MESSAGES`, 8 langues) →
`createWebcamTranslator` / `useWebcamTranslator`. Démo
`apps/demo/webcam-tailwind` (port 3004), 49 tests (erreurs, format, médias,
hook, recorder, galerie, composant, axe). Matrice navigateurs et limites
(HTTPS/`localhost`, geste utilisateur iOS, mp4 Safari, `in-use`) dans le README.
Reste : pas de filtres, d'impression ni de dialogue plein écran (écartés).

**Sortie** : les démos Vite (scheduler, uploader, webcam), versions `0.1.0`
prêtes — publication à valider —, matrice navigateurs documentée.

### Phase 4 — Gamme MUI en v9 (3 à 4 j)

> **Avancée** : `react-mui-scheduler@3.0.0` et `react-mui-fileuploader@1.0.0`
> sont migrés (MUI 9.6, React 19, `@mui/x-date-pickers` 9, Timeline maison,
> i18n interne sans `i18next`, `defaultProps` supprimés, `Hidden`/`Grid item`/
> `PlayCircleOutline`/`InputProps` corrigés, tests + démos Vite). Restent la
> réécriture TypeScript du scheduler (#12) et `react-mui-webcam` (stub).

Migration **v5 → v9 en une passe** (pas de v8 Material UI), par paquet, codemods officiels à chaque étape.

1. **Dépendances** : `@mui/material@^9.6`, `@mui/icons-material@^9`, `@mui/system@^9`, `@mui/x-date-pickers@^9`, `@emotion/*@^11.13`, React 18/19 en peer. `@mui/lab` **supprimé** (Timeline maison).
2. **Codemods** : `npx @mui/codemod@latest deprecations/*` (alert-props, dialog-props, grid-props, button-classes…) puis relecture manuelle ; `preset-safe` pour la base.
3. **Ruptures ciblées** :
   - `Hidden` → `useMediaQuery` / `sx={{ display: { xs, sm, md } }}` (Toolbar ×3, FileUpload ×2) ;
   - `Grid item xs` → `<Grid size={{ xs, sm, md }}>` (Toolbar ×3), pas de `direction="column"` ;
   - `PlayCircleOutline` → `PlayCircleOutlineOutlined` (EventItem, FileUpload) ;
   - `@mui/lab/StaticDatePicker` + `AdapterDateFns` → `@mui/x-date-pickers` `DateCalendar` + `AdapterDateFns` v9 ;
   - `@mui/lab/Timeline*` → `Timeline` maison (plus de dépendance beta) ;
   - API publique : `AlertProps`/`PaperProps`/`components`/`componentsProps` → `slots`/`slotProps`/`sx` ;
   - `disableEscapeKeyDown` → vérification du `reason` dans `onClose` ;
   - `browserslist` aligné v9 (Chrome 117, Safari 17).
4. **TypeScript** : migration complète du scheduler (#12), `prop-types` supprimé, `forwardRef` conservé, types exportés ; fileuploader déjà TS.
5. **Correctifs partagés** : `@rouftomb/core` fournit dates/locales/layout chevauchements → #5/#21 aussi côté MUI ; double-clic #10, clic cellule #20, SSR #17, locale custom #15.
6. **Interop MUI X** : adaptateur `fromXEvents`/`toXEvents` (`@rouftomb/core`) + page de comparaison dans `apps/docs` ; notre scheduler reste sans dépendance `@mui/x-*`.
7. **Publications** : `react-mui-fileuploader@1.0.0` (dist propre, `exports`, props dépréciées supprimées), `react-mui-webcam@0.1.0` (nouveau), `react-mui-scheduler@3.0.0` + guide v2 → v3.

**Sortie** : les 3 paquets tournent sous React 19 + MUI 9, démos Vite équivalentes, `npm ls` sans peer warnings.

### Phase 5 — `license-keygen-next` (1 j)

- [ ] TypeScript + ESM/CJS (tsdown), `node:crypto` à la place de `md5`/`uid-safe`, `moment` retiré.
- [ ] API publique inchangée (`createLicense`, `validateLicense`, `License`, erreurs) + types générés.
- [ ] `bun test` : couverture des cas licence valide/expirée/malformée/signature altérée.
- [ ] `files: ["dist"]`, `exports` complet, `attw`/`publint` verts.
- [ ] `0.3.0` publié (breaking interne seulement), README + exemples.

**Sortie** : paquet Node moderne, zéro dépendance runtime (hors optionnelle), publié.

### Phase 6 — Fonctionnalités nouvelles (en continu, priorisées par les issues)

Scheduler : récurrence (RRULE, paquet optionnel `@rouftomb/scheduler-rrule`), vue ressources, `allDay` multi-jours, fuseaux horaires (`Intl`), export ICS, mini-calendrier, thèmes prédéfinis, preset « médical ».
Uploader : upload résumable, glisser-déposer entre listes, réordonnancement, compression client, capture webcam → upload direct.

### Phase 7 — Qualité, docs, release (2 à 3 j)

- [ ] Couverture ≥ 80 % sur `core`, `scheduler`, `license-keygen-next`.
- [ ] Playwright : 4 vues × clair/sombre × fr/ar + drag/resize.
- [ ] `size-limit` par paquet (`scheduler` ≤ 40 ko gzip hors React/date-fns), en CI.
- [ ] `apps/docs` : installation, props, slots, theming, migration MUI → Tailwind, notes v9.
- [ ] README/GIF, bandeaux sur les dépôts miroirs, keywords npm, badges.
- [ ] Pas de `npm deprecate` : la gamme MUI reste supportée.

**Sortie** : `1.0.0` gamme Tailwind, `3.x` MUI, `0.3.x` license-keygen, docs publiées.

---

## 5. Correspondance backlog → livrable

| Issue | Phase | Traitement |
|---|---|---|
| scheduler #5 durée > 1 h | 2.1 | modèle start/end réel + layout colonnes |
| scheduler #21 multi-événements | 2.1 | chevauchement côte à côte |
| scheduler #10 double-clic | 2.5 | gestionnaire unique pointer/click + test |
| scheduler #20 clic cellule occupée | 2.5 | `pointer-events` explicite sur l'événement |
| scheduler #19 libellés jours | 2.3 | `messages` + `startWeekOn` testé |
| scheduler #17 localStorage SSR | 2.4 | suppression de l'écriture au render |
| scheduler #15 locale custom | 2.4 | `messages`/`locales` extensible |
| scheduler #12 TypeScript | 2 + 4.4 | TS dès la gamme Tailwind, MUI migré |
| scheduler #11 date DatePicker | 2.3 | `onDateChange` contrôlé |
| scheduler #24 callbacks toolbar | 2.3 | `onViewChange`, `onDateChange`, `onSearch` |
| uploader #32/#33/#25 extensions | 3 | parseur unique + tests paramétrés |
| uploader #31 defaultFiles | 3 | sync par `id` |
| uploader #30 fichier non supporté | 3 | erreurs typées |
| uploader #26 removeFile/index | 3 | identité par `id` |
| uploader #24 maxUploadFiles | 3 | validation centralisée |
| uploader #19 messages | 3 | dictionnaire i18n |
| uploader #18/#23/#28 | 3 + 4 | réécriture, packaging propre, MUI v9 |
| uploader #14 style override | 3 | `className` + tokens |

---

## 6. Risques

| Risque | Impact | Mitigation |
|---|---|---|
| Disque à 98 % | bloquant | purge avant install, store unique bun |
| `@mui/lab@9` encore en **beta** | moyen | ne conserver que ce qui est promu ; Timeline maison |
| `@mui/x-scheduler` (MIT) concurrence la gamme MUI | moyen | positionnement « léger / multilingue / sans Premium », interop `toXEvents`, effort produit sur Tailwind |
| Pas de v8 Material UI : saut v5 → v9 direct | moyen | codemods officiels + relecture, migration paquet par paquet |
| `@mui/x-date-pickers@9` exige `@mui/material ^7.3 || ^9` | moyen | migration MUI et X ensemble, pas de demi-mesure |
| Miroirs `git subtree` (historique aplati à l'import) | faible | monorepo = source ; pas de push sur `main` sans validation |
| Tailwind v4 mal consommé (scan des sources) | moyen | deux modes de styling + doc + `publint` |
| RTL / fuseaux horaires | moyen | Playwright `ar` + `timeZone` explicite |
| Webcam non testable en CI | moyen | mocks `navigator.mediaDevices`, E2E local |
| Divergence gamme MUI / Tailwind | moyen | socle `@rouftomb/core` partagé, tests communs |
| `license-keygen-next` utilisé par d'autres projets | moyen | API publique figée, `0.3.0` + tests de non-régression |

---

## 7. Ordre d'exécution

```
Phase 0 (0,5 j) → Phase 1 (1 j) → Phase 2 (5-7 j) → Phase 3 (3-4 j)
                → Phase 4 (3-4 j) → Phase 5 (1 j) → Phase 7 (2-3 j) → Phase 6 en continu
```

Premier jalon visible : **démo scheduler Tailwind publiée** (fin de Phase 2).
Deuxième jalon : **gamme MUI en v9 publiée** (fin de Phase 4).
