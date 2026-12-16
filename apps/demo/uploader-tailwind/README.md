# `@rouftomb/uploader` demo (Tailwind)

Vite 8 + Tailwind v4 playground for the Tailwind line.

```bash
bun run build                                      # from the root: builds core and uploader
cd apps/demo/uploader-tailwind && bun run dev      # http://localhost:3003
```

Like the other Tailwind demos, **no alias** to the source: the demo imports the
built package (`dist/index.js`), so it validates what a user will see:

- `exports` resolution (`import` → ESM, `require` → CJS);
- styling contract `@source '../../../../packages/tailwind/uploader/dist'`
  in `src/index.css` - without it, no Tailwind class from the components is
  generated;
- injection of the `--rt-*` tokens by `tokensToCssText()` (`src/theme.js`).

Consequence: after a change in `packages/tailwind/**`, run `bun run build` again
before reloading the page.

## What the demo shows

- drag and drop, paste (`Ctrl+V`) and file picker;
- validation: `accept`, extensions, maximum size (message formatted in readable
  `ko`), file cap, duplicates, image dimensions;
- per-file progress, cancel and retry (a name containing `erreur` fails on
  purpose);
- `defaultFiles` resynchronised when the preload checkbox changes;
- language (`fr-FR`, `en`, `de`, `es`, `ja`, `ar` - RTL) and live theme switch;
- a second example wired to `useFileUpload` alone, with a custom interface:
  that is the headless API, without the styled component.
