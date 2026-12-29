# djotta-libs-oss

Open source React libraries monorepo: icon library, calendar, file upload,
webcam and license key generation, in three product lines.

| Line                   | Packages                                                                          | Status                                                                                                                                                                         |
| ---------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Tailwind** (primary) | `@rouftomb/core`, `@rouftomb/scheduler`, `@rouftomb/uploader`, `@rouftomb/webcam` | `core` (foundation + i18n), `scheduler` (model, layout, 5 views, toolbar, interaction), `uploader` (validation, dropzone, progress) and `webcam` (capture, recording, gallery) |
| **MUI**                | `react-mui-scheduler@3.7.0`, `react-mui-fileuploader@1.3.0`, `react-mui-webcam`   | MUI v9 + React 19 (webcam is still a stub)                                                                                                                                     |
| **Node**               | `license-keygen-next@1.0.0`                                                       | published                                                                                                                                                                      |
| **Djotta**             | `@djotta/icons@1.4.0`                                                             | 2 181 original icons (Cameroon, African cultures, landmarks, apps, interface) as React, SVG and web component                                                                  |

## Layout

```
packages/
  mui/
    scheduler/          react-mui-scheduler      v3 · MUI v9 + React 19
    fileuploader/       react-mui-fileuploader   v1 · MUI v9 + React 19
    webcam/             react-mui-webcam         stub, not published yet
  node/
    license-keygen-next/ license-keygen-next     1.0.0 = npm version
  djotta/
    icons/              @djotta/icons            1.4.0 · React, SVG, web component
  tailwind/
    core/               @rouftomb/core          0.3.0 · cn/tokens/hooks/dates - zero dependency
    scheduler/          @rouftomb/scheduler     0.5.1 · model, layout, 5 views, toolbar
    uploader/           @rouftomb/uploader      0.2.2 · validation, dropzone, useFileUpload
    webcam/             @rouftomb/webcam        0.2.2 · capture, MediaRecorder, gallery
apps/
  demo/
    scheduler/          Vite 8 demo of the MUI scheduler (source alias)
    fileuploader/       Vite 8 demo of the MUI uploader (source alias)
    scheduler-tailwind/ Vite 8 + Tailwind v4 demo of @rouftomb/scheduler (dist)
    uploader-tailwind/  Vite 8 + Tailwind v4 demo of @rouftomb/uploader (dist)
    webcam-tailwind/    Vite 8 + Tailwind v4 demo of @rouftomb/webcam (dist)
  brand/
    brand-by-djotta/    Brand By Djotta site: icon browser, tour, guide
```

The MUI demos live in the workspaces: they consume the packages through
`workspace:*` and a Vite alias pointing at the **source**, so no rebuild and no
publication is needed to test a change. The Tailwind demos do the opposite: they
import the **built** package, to validate the styling contract (`@source` on
`dist/`) exactly as a user would.

## Live demos

The scheduler demos and the icon showcase run as Cloudflare Workers, built from
the npm packages:

- MUI: <https://react-mui-scheduler-demo.muller-roufaou.workers.dev/>
- Tailwind: <https://react-tailwind-scheduler-demo.muller-roufaou.workers.dev/>
- Djotta icons: <https://brand-by-djotta.muller-roufaou.workers.dev/>

## Tooling

| Role                  | Tool                                               |
| --------------------- | -------------------------------------------------- |
| Package manager       | bun 1.4 (workspaces, `bun.lock`)                   |
| Orchestration         | turbo 2.11                                         |
| Library build         | tsdown 0.23 (ESM + CJS + `.d.ts`, sourcemaps)      |
| Demos                 | Vite 8 + React 19                                  |
| Lint / format         | ESLint 9 (flat) + Prettier 3.10                    |
| Types                 | TypeScript 5.9 (typescript-eslint requires `<6.1`) |
| Tests                 | `bun test` + happy-dom + Testing Library           |
| Versions / publishing | changesets 3 + `publint` + `attw`                  |

## Getting started

```bash
bun install
bun run check            # lint + typecheck + build + test
bun run dev              # Vite demos (scheduler :3000, fileuploader :3001,
                         # scheduler-tailwind :3002, uploader-tailwind :3003
                         # and webcam-tailwind :3004 after a `bun run build`)
```

Per-package scripts: `build`, `dev`, `typecheck`, `lint`, `test`. The MUI
`fileuploader` package adds `assets`, which regenerates its SVG placeholder as a
data URI.

## Branch workflow

Changes land on `dev`. Once the checks pass, `dev` is merged into `test` for
validation, then `test` is merged into `main`; releases and npm publishing run
from `main` via changesets. Do not commit directly to `test` or `main`: promote
them with fast-forward merges. CI runs on pushes to `dev`, `test` and `main`,
while the release workflow listens to `main` only.

## GitHub repositories

The monorepo is the source of truth (`origin` →
<https://github.com/rouftom/djotta-libs-oss>, still **private**); each package
has its own dedicated mirror repository (issues, stars), kept in sync by
`scripts/mirror-packages.sh` on a `monorepo` branch after each release.
`@djotta/icons` and `license-keygen-next` declare the monorepo as their npm
`repository` so npm trusted publishing (OIDC) can authenticate the release; the
other packages still declare their mirror repository. The package repositories also carry the `main`
(default), `dev` and `test` branches. All packages are published on npm:

| Package                             | Repository                                            |
| ----------------------------------- | ----------------------------------------------------- |
| `packages/djotta/icons`             | <https://github.com/rouftom/djotta-icons>             |
| `packages/mui/scheduler`            | <https://github.com/rouftom/react-mui-scheduler>      |
| `packages/mui/fileuploader`         | <https://github.com/rouftom/react-mui-fileuploader>   |
| `packages/node/license-keygen-next` | <https://github.com/rouftom/license-keygen-next>      |
| `packages/tailwind/core`            | <https://github.com/rouftom/react-tailwind-core>      |
| `packages/tailwind/scheduler`       | <https://github.com/rouftom/react-tailwind-scheduler> |
| `packages/tailwind/uploader`        | <https://github.com/rouftom/react-tailwind-uploader>  |
| `packages/tailwind/webcam`          | <https://github.com/rouftom/react-tailwind-webcam>    |

```bash
./scripts/mirror-packages.sh            # dry-run possible: DRY_RUN=1 ./scripts/mirror-packages.sh
BRANCH=main ./scripts/mirror-packages.sh   # only after explicit approval
```

## History

The `packages/mui/*` and `packages/node/*` trees keep their original git
history. They were imported with `git merge -s ours` + `git read-tree --prefix`,
so following a file across the import requires `-m`:

```bash
git log --follow -m -- packages/mui/scheduler/src/MonthModeView.jsx
```

## License

MIT - see `LICENSE`.
