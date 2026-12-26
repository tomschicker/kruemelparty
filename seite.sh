#!/bin/sh
# Baut die fertige Webseite für GitHub Pages in den Ordner "seite"
set -e
cd "$(dirname "$0")"; node alt.mjs; rm -rf seite; cp -r public seite; touch seite/.nojekyll
printf "window.KP_CONFIG = window.KP_CONFIG || { mode: 'p2p' };\n" > seite/js/config-seite.js
