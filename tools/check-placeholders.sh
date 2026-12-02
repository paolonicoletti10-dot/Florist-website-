#!/bin/sh
# Run before publishing. Fails while any placeholder is still in the site.
cd "$(dirname "$0")/.." || exit 1
if grep -n -E 'DA COMPLETARE|YOUR-DOMAIN' *.html robots.txt sitemap.xml; then
  echo; echo "NOT READY: fill the lines above (and run ./set-domain.sh), then check again."; exit 1
fi
echo "OK: no placeholders left."
