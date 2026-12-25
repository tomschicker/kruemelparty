#!/bin/sh
# Baut die fertige Webseite für GitHub Pages in den Ordner "seite"
set -e
cd "$(dirname "$0")"; rm -rf seite; cp -r public seite; touch seite/.nojekyll
printf "export default { mode: 'p2p' };\n" > seite/js/config.js
