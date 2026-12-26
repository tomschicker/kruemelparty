#!/bin/sh
# Baut die fertige Webseite für GitHub Pages in den Ordner "seite".
# Alle Dateien liegen zusätzlich in einem Ordner je Fassung, damit nie alte und neue Teile gemischt geladen werden.
set -e
cd "$(dirname "$0")"; node alt.mjs; rm -rf seite; cp -r public seite; touch seite/.nojekyll
printf "window.KP_CONFIG = window.KP_CONFIG || { mode: 'p2p' };\n" > seite/js/config-seite.js
V="v$(sed -n 's/.*"version": "\([0-9.]*\)".*/\1/p' public/version.json | tr . -)"; mkdir "seite/$V"
for d in alt css fonts img js vendor; do cp -r "seite/$d" "seite/$V/$d"; done
sed -i "s#\(href\|src\)=\"\(css\|js\|img\|vendor\)/#\1=\"$V/\2/#g; s#KP_BASIS=\"./\"#KP_BASIS=\"./$V/\"#" seite/index.html
sed -i "s#\(href\|src\)=\"../\(css\|js\|img\|vendor\)/#\1=\"../$V/\2/#g; s#KP_BASIS=\"../\"#KP_BASIS=\"../$V/\"#" seite/pad/index.html
