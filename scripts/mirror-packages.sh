#!/usr/bin/env bash
#
# Miroir des paquets du monorepo vers leurs dépôts GitHub historiques.
#
#   ./scripts/mirror-packages.sh            # pousse sur la branche "monorepo"
#   BRANCH=main ./scripts/mirror-packages.sh  # à ne faire qu'après validation explicite
#   ONLY=packages/tailwind ./scripts/mirror-packages.sh  # un sous-ensemble
#
# Le monorepo reste la source de vérité. Les dépôts historiques servent de
# vitrine publique (npm "repository", étoiles, issues). La branche "monorepo"
# est le miroir automatique du paquet ; les branches principales (main, dev,
# test) sont gérées séparément. On ne pousse jamais sur "main" sans accord, ce
# serait une réécriture d'historique.
#
set -euo pipefail

BRANCH="${BRANCH:-monorepo}"
DRY_RUN="${DRY_RUN:-0}"
# Préfixe facultatif : ne miroite que les paquets qui commencent par cette chaîne.
ONLY="${ONLY:-}"

# paquet:remote (les remotes sont déclarés dans .git/config)
MIRRORS=(
  "packages/djotta/icons:icons"
  "packages/mui/scheduler:scheduler"
  "packages/mui/fileuploader:fileuploader"
  "packages/node/license-keygen-next:license-keygen"
  "packages/tailwind/core:tailwind-core"
  "packages/tailwind/scheduler:tailwind-scheduler"
  "packages/tailwind/uploader:tailwind-uploader"
  "packages/tailwind/webcam:tailwind-webcam"
)

git rev-parse --verify HEAD >/dev/null

for entry in "${MIRRORS[@]}"; do
  prefix="${entry%%:*}"
  remote="${entry##*:}"
  branch="mirror-$(basename "$prefix")"

  if [ -n "$ONLY" ] && [[ "$prefix" != "$ONLY"* ]]; then
    continue
  fi

  if [ ! -d "$prefix" ]; then
    echo "!! $prefix introuvable, miroir ignoré" >&2
    continue
  fi

  if ! git remote get-url "$remote" >/dev/null 2>&1; then
    echo "!! remote '$remote' absent (git remote add $remote <url>), miroir ignoré" >&2
    continue
  fi

  echo "== $prefix -> $remote:$BRANCH"
  if ! git subtree split -P "$prefix" -b "$branch" >/dev/null 2>&1; then
    echo "!! échec du split de $prefix" >&2
    continue
  fi

  if [ "$DRY_RUN" = "1" ]; then
    echo "   (dry-run) $(git rev-list --count "$branch") commit(s), $(git rev-parse --short "$branch")"
  else
    git push --force-with-lease "$remote" "$branch:refs/heads/$BRANCH"
  fi

  git branch -D "$branch" >/dev/null
done

echo "OK"
