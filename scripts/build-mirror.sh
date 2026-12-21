#!/usr/bin/env bash
# Mirror build for the Appwrite deployment of this static export.
# index.html hardcodes the canonical Vercel origin in absolute og:/twitter:
# image URLs — correct for the canonical site, wrong for a mirror: shares of
# the mirror URL would render previews fetched from (and dependent on) the
# Vercel host. Same guarded pattern as Portfolio's build-mirror.sh.
set -euo pipefail

if [ -z "${SITE_ORIGIN:-}" ]; then
  echo "build-mirror: SITE_ORIGIN must be set to the mirror's public origin" >&2
  echo "  example: SITE_ORIGIN=https://onestopdev.appwrite.network $0" >&2
  exit 1
fi

npm run build

ORIGIN_REWRITE='https://onestopdev-hub.vercel.app'
if ! grep -q "$ORIGIN_REWRITE" dist/index.html; then
  echo "build-mirror: FAIL — expected canonical origin not found in built index.html" >&2
  exit 1
fi
sed -i "s|$ORIGIN_REWRITE|$SITE_ORIGIN|g" dist/index.html

if grep -q "$ORIGIN_REWRITE" dist/index.html; then
  echo "build-mirror: FAIL — canonical origin still present after rewrite" >&2
  exit 1
fi
echo "build-mirror: origin rewritten to $SITE_ORIGIN"
