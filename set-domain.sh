#!/bin/sh
# Usage: ./set-domain.sh https://www.example.it
# Replaces the placeholder domain in the head tags, robots.txt and sitemap.xml.
[ -z "$1" ] && { echo "Usage: $0 https://your-domain.tld"; exit 1; }
D="${1%/}"
sed -i "s#https://YOUR-DOMAIN.it#$D#g" *.html robots.txt sitemap.xml
echo "Domain set to $D"
