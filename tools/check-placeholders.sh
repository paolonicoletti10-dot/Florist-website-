#!/bin/sh
# Run before publishing. Fails while any placeholder is still in the site:
# every page (the inner pages in their folders too), robots.txt, sitemap.xml.
cd "$(dirname "$0")/.." || exit 1
FILES=$(find . -name '*.html' -not -path './tools/*' -not -path './node_modules/*' -not -path './.git/*'; echo robots.txt sitemap.xml)
if grep -n -E 'DA COMPLETARE|YOUR-DOMAIN' $FILES; then
  echo; echo "NOT READY: fill the lines above (in content/pages.mjs for the inner pages, then node tools/build-pages.mjs; and run ./set-domain.sh), then check again."; exit 1
fi
echo "OK: no placeholders left."
