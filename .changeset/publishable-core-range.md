---
'@rouftomb/scheduler': patch
'@rouftomb/uploader': patch
'@rouftomb/webcam': patch
---

Déclarer `@rouftomb/core` avec une plage de versions publiable (`^0.3.0`) au
lieu du protocole `workspace:^`, que npm ne réécrit pas à la publication : le
paquet publié réclamait une dépendance inexistante sur le registre et
l'installation échouait avec `EUNSUPPORTEDPROTOCOL`. Le lien vers le paquet du
monorepo reste actif en développement, la version publiée satisfaisant la
plage.
