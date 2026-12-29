# @djotta/icons

## 2.0.0

### Major Changes

- 7c9fb17: Every icon now has an English name: `DjChefferie` becomes `DjChiefdom`, `<dj-icon name="panier">` becomes `<dj-icon name="cart">`. Names that are the same in both languages, or that have no translation, stay: `ndole`, `toghu`, `kora`, `bendskin`, `call-box`, `koutoubia`.
  
  `DjAnime` becomes `DjAnimated`. The icon data (`@djotta/icons/data`) carries `label`, `keywords` and `category` in English, and `labelEn` is gone.
  
  Some 1.x names now belong to another icon, so TypeScript will not report them. Check them first:
  
  - `basket` / `DjBasket` was the basketball (now `basketball`); it is now the shopping basket.
  - `camera` / `DjCamera` was the video camera (now `video-camera`); it is now the photo camera.
  - `chat` / `DjChat` was the cat (now `cat`); it is now the speech bubble.
  
  To rename a whole project, run `node v2.mjs ./src --write` from `packages/djotta/icons/migration`. The full table is in `packages/djotta/icons/migration/v2.json`.

### Patch Changes

- 11784dd: Namespace the colour example as `ibd-menu` so it cannot collide with a Tailwind or UI kit class.

## 1.4.1

### Patch Changes

- 8685936: Rebrand the package page as Icons By Djotta: new banner and showcase on icons.djotta.com.
