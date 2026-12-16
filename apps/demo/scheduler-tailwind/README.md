# `@rouftomb/scheduler` demo (Tailwind)

Vite 8 + Tailwind v4 playground for the Tailwind line.

```bash
bun run build            # from the root: builds @rouftomb/core and @rouftomb/scheduler
cd apps/demo/scheduler-tailwind && bun run dev   # http://localhost:3002
```

Unlike the MUI demos, **no alias** to the source: the demo imports the built
package (`dist/index.js`), so it validates what a user will see:

- `exports` resolution (`import` → ESM, `require` → CJS);
- styling contract `@source '../../../../packages/tailwind/scheduler/dist'`
  in `src/index.css` - without it, no Tailwind class from the components is
  generated;
- injection of the `--rt-*` tokens by `tokensToCssText()` (`src/theme.js`).

Consequence: after a change in `packages/tailwind/**`, run `bun run build` again
before reloading the page.

## What the demo shows

- language switch (`fr-FR`, `en`, `de`, `es`, `ja`, `ar` - RTL);
- Monday / Sunday week start;
- live theme switch (blue, purple, green, pink) without a rebuild;
- dataset covering transitive overlaps, all-day events and an overnight event;
- interaction log (`onEventClick`, `onDayClick`, `onShowMore`).
