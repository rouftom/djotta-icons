# djotta-libs-oss

Monorepo des libs open source Djotta : calendrier, upload de fichiers, webcam et
génération de licences, en deux gammes.

| Gamme | Paquets | Statut |
|---|---|---|
| **Tailwind** (principale) | `@rouftomb/core`, `@rouftomb/scheduler`, `@rouftomb/uploader`, `@rouftomb/webcam` | `core` (socle + i18n), `scheduler` (modèle, layout, 5 vues, toolbar, interaction), `uploader` (validation, dropzone, progression) et `webcam` (capture, enregistrement, galerie) |
| **MUI** (maintenue) | `react-mui-scheduler@3.0.0`, `react-mui-fileuploader@1.0.0`, `react-mui-webcam` | **migrée en MUI v9** (webcam encore stub) |
| **Node** | `license-keygen-next@0.2.2` | publiée, à moderniser (Phase 5) |

Le plan complet, l'état des lieux et les décisions techniques sont dans
[`PLAN.md`](./PLAN.md).

## Arborescence

```
packages/
  mui/
    scheduler/          react-mui-scheduler      v3 · MUI v9 + React 19
    fileuploader/       react-mui-fileuploader   v1 · MUI v9 + React 19
    webcam/             react-mui-webcam         jamais publié, stub
  node/
    license-keygen-next/ license-keygen-next     0.2.2 = version npm
  tailwind/
    core/               @rouftomb/core          0.1.0 · cn/tokens/hooks/dates — zéro dépendance
    scheduler/          @rouftomb/scheduler     0.1.0 · modèle, layout, 5 vues, toolbar
    uploader/           @rouftomb/uploader      0.1.0 · validation, dropzone, useFileUpload
    webcam/             @rouftomb/webcam        0.1.0 · capture, MediaRecorder, galerie
apps/
  demo/
    scheduler/          démo Vite 8 du scheduler MUI (alias source)
    fileuploader/       démo Vite 8 de l'uploader MUI (alias source)
    scheduler-tailwind/ démo Vite 8 + Tailwind v4 de @rouftomb/scheduler (dist)
    uploader-tailwind/  démo Vite 8 + Tailwind v4 de @rouftomb/uploader (dist)
    webcam-tailwind/    démo Vite 8 + Tailwind v4 de @rouftomb/webcam (dist)
```

Les démos MUI sont dans les workspaces : elles consomment les paquets via
`workspace:*` et un alias Vite vers la **source**, donc pas besoin de rebuild ni
de publication pour tester une modification. La démo Tailwind fait l'inverse :
elle importe le paquet **construit**, pour valider le contrat de styling
(`@source` sur `dist/`) exactement comme le ferait un utilisateur.

## Outillage

| Rôle | Outil |
|---|---|
| Gestionnaire de paquets | bun 1.4 (workspaces, `bun.lock`) |
| Orchestration | turbo 2.11 |
| Build des libs | tsdown 0.23 (ESM + CJS + `.d.ts`, sourcemaps) |
| Démos | Vite 8 + React 19 |
| Lint / format | ESLint 9 (flat) + Prettier 3.10 |
| Types | TypeScript 5.9 (typescript-eslint exige `<6.1`) |
| Tests | `bun test` + happy-dom + Testing Library |
| Versions / publication | changesets 3 + `publint` + `attw` |

## Démarrage

```bash
bun install
bun run check            # lint + typecheck + build + test
bun run dev              # démos Vite (scheduler :3000, fileuploader :3001,
                         # scheduler-tailwind :3002, uploader-tailwind :3003
                         # et webcam-tailwind :3004 après un `bun run build`)
```

Scripts par paquet : `build`, `dev`, `typecheck`, `lint`, `test`. Le paquet MUI
`fileuploader` ajoute `assets`, qui régénère son placeholder SVG en data URI.

## Dépôts GitHub

Le monorepo est la source de vérité (`origin` →
<https://github.com/rouftom/djotta-libs-oss>, encore **privé**) ; chaque paquet
a son dépôt dédié (npm `repository`, issues, étoiles) et sera alimenté par
`scripts/mirror-packages.sh` sur une branche `monorepo` après la première
release. Les dépôts MUI et `license-keygen-next` sont publics ; les quatre
dépôts Tailwind sont **privés** jusqu'à leur première release npm :

| Paquet | Dépôt |
|---|---|
| `packages/mui/scheduler` | <https://github.com/rouftom/react-mui-scheduler> |
| `packages/mui/fileuploader` | <https://github.com/rouftom/react-mui-fileuploader> |
| `packages/node/license-keygen-next` | <https://github.com/rouftom/license-keygen-next> |
| `packages/tailwind/core` | <https://github.com/rouftom/react-tailwind-core> |
| `packages/tailwind/scheduler` | <https://github.com/rouftom/react-tailwind-scheduler> |
| `packages/tailwind/uploader` | <https://github.com/rouftom/react-tailwind-uploader> |
| `packages/tailwind/webcam` | <https://github.com/rouftom/react-tailwind-webcam> |

```bash
./scripts/mirror-packages.sh            # dry-run possible : DRY_RUN=1 ./scripts/mirror-packages.sh
BRANCH=main ./scripts/mirror-packages.sh   # uniquement après validation explicite
```

## Historique

Les paquets de `packages/mui/*` et `packages/node/*` ont été importés avec leur
historique git complet depuis leurs dépôts d'origine, y compris le travail non
commité qui y traînait. `apps/demo/scheduler` provient de
`rouftom/react-mui-scheduler-demo`.

L'import a été fait par `git merge -s ours` + `git read-tree --prefix`, donc
pour suivre un fichier à travers l'import il faut `-m` :

```bash
git log --follow -m -- packages/mui/scheduler/src/MonthModeView.jsx
```

## Licence

MIT — voir `LICENSE`.
