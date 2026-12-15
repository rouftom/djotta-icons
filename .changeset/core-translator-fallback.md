---
'@rouftomb/core': patch
---

`TranslatorContext` vaut `null` par défaut au lieu d'un traducteur anglais : un
composant peut ainsi distinguer « aucun provider » de « traducteur fourni » et
déduire le sien de sa prop `locale`. `useTranslator()` continue de renvoyer
l'anglais hors provider.
