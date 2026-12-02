#!/bin/sh
# Usage: ./set-domain.sh https://www.example.it
# Replaces the placeholder domain in every page's head tags, robots.txt,
# sitemap.xml and the page builder (so a rebuild keeps it).
[ -z "$1" ] && { echo "Usage: $0 https://your-domain.tld"; exit 1; }
D="${1%/}"
FILES=$(find . -name '*.html' -not -path './tools/*' -not -path './.git/*'; echo robots.txt sitemap.xml tools/build-pages.mjs)
sed -i "s#https://YOUR-DOMAIN.it#$D#g" $FILES
echo "Domain set to $D"
