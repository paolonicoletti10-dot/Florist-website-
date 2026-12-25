#!/bin/sh
# Run before publishing. Fails while anything is still missing.
# On the site itself a gap is not drawn (Paolo's choice, 2026-12-25): it is a
# ph("…") in content/, and only the privacy page still shows its own.
cd "$(dirname "$0")/.." || exit 1
BAD=0
# (-H -n -o: the file, the line and only what is missing. Comments don't count.)
GAPS=$(grep -v -n '^//' content/riccardo.mjs | grep -o '^[0-9]*:\|ph(["`][^"`]*["`])' | awk '/^[0-9]+:$/{n=$0;next}{print "content/riccardo.mjs:" n " " $0}'
       grep -v -n '^//' content/pages.mjs | grep -o '^[0-9]*:\|ph(["`][^"`]*["`])' | awk '/^[0-9]+:$/{n=$0;next}{print "content/pages.mjs:" n " " $0}')
if [ -n "$GAPS" ]; then
  BAD=1; echo "$GAPS"; echo; echo "MISSING, and so not on the site: write each answer in place of its ph(…), then run node tools/build-pages.mjs."; echo
fi
FILES=$(find . -name '*.html' -not -path './tools/*' -not -path './node_modules/*' -not -path './.git/*'; echo robots.txt sitemap.xml)
if grep -n -o '\[DA COMPLETARE: [^]]*\]' $FILES; then
  BAD=1; echo; echo "MARKED ON THE PAGES: fill the lines above by hand (the studio's address comes from content/riccardo.mjs)."; echo
fi
if grep -l 'YOUR-DOMAIN' $FILES; then
  BAD=1; echo; echo "NO ADDRESS YET for the site in the files above: ./set-domain.sh https://www.example.it"; echo
fi
[ $BAD = 1 ] && { echo "NOT READY."; exit 1; }
echo "OK: nothing is missing."
