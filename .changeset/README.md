# Changesets

Chaque changement publié s'accompagne d'un fichier de changeset :

```bash
bun run changeset        # décrire le changement et choisir les paquets touchés
```

Au merge sur `main`, la CI ouvre une PR « Version Packages » ; la publication se
fait ensuite par `changeset publish` via npm trusted publishing (OIDC), sans
`NPM_TOKEN`.
