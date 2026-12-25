#!/bin/sh
# Baut die Webseite und stellt sie in den Zweig gh-pages
set -e
cd "$(dirname "$0")"; ./seite.sh; U=$(git remote get-url origin); T=$(mktemp -d)
git clone -q --depth 1 -b gh-pages "$U" "$T"; find "$T" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +; cp -r seite/. "$T"/
cd "$T"; git config user.name "$(git -C "$OLDPWD" log -1 --format=%an)"; git config user.email "$(git -C "$OLDPWD" log -1 --format=%ae)"; git add -A; git commit -qm "${1:-Neue Fassung der Webseite}"; git push -q origin gh-pages; git log --oneline -1
