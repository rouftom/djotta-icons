---
'@rouftomb/core': patch
---

Première version du socle Tailwind :

- `cn()` — classes conditionnelles, sans `clsx` ni `tailwind-merge` ;
- tokens CSS (`createTokens`, `tokensToCssVars`, `tokensToCssText`) ;
- hooks `useControllableState`, `useMediaQuery` (SSR), `useIsomorphicLayoutEffect` ;
- helpers de dates en heure locale et registre de 8 locales (`ar`, `de`, `en`,
  `es`, `fr`, `ja`, `ko`, `zh`) ;
- i18n interne : dictionnaires des 8 langues, `createTranslator` (surcharges,
  interpolation), `TranslatorContext`/`useTranslator` — sans `i18next`.
