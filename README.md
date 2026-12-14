# djotta-libs-oss

Monorepo des libs open source Djotta : calendrier, upload de fichiers, webcam et
génération de licences, en deux gammes.

| Gamme | Paquets | Statut |
|---|---|---|
| **Tailwind** (principale) | `@rouftomb/scheduler`, `@rouftomb/file-uploader`, `@rouftomb/webcam`, `@rouftomb/core` | à créer — Phase 2/3 |
| **MUI** (maintenue) | `react-mui-scheduler`, `react-mui-fileuploader`, `react-mui-webcam` | existante, à migrer **MUI v5 → v9** |
| **Node** | `license-keygen-next` | `0.2.2` publiée, à moderniser |

Le plan complet, l'état des lieux et les décisions techniques sont dans
[`PLAN.md`](./PLAN.md).

## Arborescence

```
packages/
  mui/
    scheduler/          react-mui-scheduler      (2.0.4 sur npm, historique importé)
    fileuploader/       react-mui-fileuploader   (0.5.2 sur npm, historique importé)
    webcam/             react-mui-webcam         (jamais publié, à créer)
  node/
    license-keygen-next/ license-keygen-next     (0.2.2 = version npm)
  tailwind/             @rouftomb/*              (à venir)
apps/
  demo-scheduler/       démo CRA héritée, à migrer en Vite (Phase 2)
```

## Dépôts GitHub

Le monorepo est la source de vérité ; les dépôts historiques restent la vitrine
publique des paquets (npm `repository`, issues, étoiles) et sont alimentés par
`scripts/mirror-packages.sh` sur une branche `monorepo` :

| Paquet | Dépôt |
|---|---|
| `packages/mui/scheduler` | <https://github.com/rouftom/react-mui-scheduler> |
| `packages/mui/fileuploader` | <https://github.com/rouftom/react-mui-fileuploader> |
| `packages/node/license-keygen-next` | <https://github.com/rouftom/license-keygen-next> |

```bash
./scripts/mirror-packages.sh            # dry-run possible : DRY_RUN=1 ./scripts/mirror-packages.sh
BRANCH=main ./scripts/mirror-packages.sh   # uniquement après validation explicite
```

## Démarrage (après Phase 0)

```bash
bun install
bun run typecheck
bun run build
bun run test
```

> L'outillage (turbo, eslint flat, tsdown, changesets) n'est pas encore câblé :
> les scripts racine échouent volontairement tant que la Phase 0 n'est pas faite.

## Historique

Les paquets de `packages/mui/*` et `packages/node/*` ont été importés avec leur
historique git complet depuis leurs dépôts d'origine, y compris le travail non
commité qui y traînait. `apps/demo-scheduler` provient de
`rouftom/react-mui-scheduler-demo`.

L'import a été fait par `git merge -s ours` + `git read-tree --prefix`, donc
pour suivre un fichier à travers l'import il faut `-m` :

```bash
git log --follow -m -- packages/mui/scheduler/src/MonthModeView.jsx
```

## Licence

MIT — voir `LICENSE`.
