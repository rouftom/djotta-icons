# Icons By Djotta

Package: `@djotta/icons`

<p align="center">
  <img src="https://icons.djotta.com/assets/icons-by-djotta-banner.gif" alt="Icons By Djotta: 2,181 original icons born in Cameroon, for React and SVG" width="800">
</p>

2,181 original Djotta icons: Cameroon, African monuments and cultures, food, animals, countries, apps and interface.

Showcase: <https://icons.djotta.com>

## Install

```sh
bun add @djotta/icons
# or
npm install @djotta/icons
pnpm add @djotta/icons
yarn add @djotta/icons
```

## Animated loaders

31 loaders animate on their own, with no framer-motion and no CSS. They take the text color, like every other icon.

```jsx
import { DjLoaderWeb } from "@djotta/icons";

<DjLoaderWeb size={32} title="Loading" />
<DjLoaderWeb animated={false} /> {/* frozen */}
```

When the device asks for less motion, the loader breathes gently instead of spinning. The `svg/loader-*.svg` files are animated too.

## React

```jsx
import { DjRobot, DjChiefdom, DjMobilePayment } from '@djotta/icons'

;<button className="text-sky-700">
  <DjRobot size={20} /> Chat
</button>
```

By default the icon takes the text color around it (`currentColor`). Nothing to set.

| Property              | Default                     | Role                         |
| --------------------- | --------------------------- | ---------------------------- |
| `size`                | `24`                        | Size in px or any CSS length |
| `color`               | `currentColor`              | Main stroke                  |
| `secondary`           | `--dj-2`, otherwise `color` | Details                      |
| `accent`              | `--dj-3`, otherwise `color` | Accent                       |
| `strokeWidth`         | `2`                         | Width on the 24 grid         |
| `absoluteStrokeWidth` | `false`                     | Same width at every size     |
| `title`               | none                        | Name read by screen readers  |

Every SVG property passes through too: `className`, `style`, `onClick`, `ref`.

## Two or three colors

Set two variables on a container and every icon inside follows. Keep your own class names under a prefix, here `ibd-`, so they cannot shadow a `.menu` or another class from Tailwind or a UI kit:

```css
.ibd-menu {
  color: #0a1e26;
  --dj-2: #1c8fad;
  --dj-3: #e0355e;
}
```

Or use a brand palette: `import "@djotta/icons/palettes.css"`, then `class="dj-sarkiai"`. The `.dj-dark` class, `.dark` or `[data-theme=dark]` switch the palette to its dark set.

## Animate with framer-motion

```jsx
import { LazyMotion, domAnimation } from 'framer-motion'
import { DjRobot } from '@djotta/icons'
import { DjAnimated } from '@djotta/icons/motion'

;<LazyMotion features={domAnimation}>
  <DjAnimated icon={DjRobot} effect="trace" size={48} />
</LazyMotion>
```

Effects: `trace`, `appear`, `bounce`, `beat`, `spin`. They stop when the device asks for less motion.

## Other usages

```jsx
import { DjIcon } from '@djotta/icons/dynamic' // by name, loads everything (about 1 MB)
;<DjIcon name="djenne" />
```

```html
<script type="module">
  import '@djotta/icons/element'
</script>
<dj-icon name="kora" size="32"></dj-icon>
```

```js
import url from '@djotta/icons/svg/robot.svg'
```

## Core helpers

```js
import { toSvg, colors, strokeScale, roundTo } from '@djotta/icons/core'
import { exists } from '@djotta/icons/dynamic'
import { palettes, paletteVars } from '@djotta/icons/palettes'
```

## Coming from 1.x

Version 2 gives every icon an English name. The table of old and new names and the script that renames a whole project are in [`migration/`](https://github.com/rouftom/djotta-libs-oss/tree/main/packages/djotta/icons/migration).

## License

MIT. The code and the drawings are free to use, modify and redistribute.

The Djotta, Amana, Xedu, Fada and SarkiAI names and logos are trademarks of Djotta. The MIT license does not grant any right to use them as brands.

## Map data

Country and region outlines come from Natural Earth, public domain. They are simplified silhouettes with no official value on borders.
