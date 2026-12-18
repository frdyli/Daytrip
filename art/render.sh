#!/bin/sh
set -eu
export DAYTRIP_OUTPUT="${DAYTRIP_OUTPUT:-renders}"
mkdir -p "$DAYTRIP_OUTPUT" public/objects
blender --background --factory-startup -t 7 --python-exit-code 1 --python "art/${COLLECTION:-collection}.py" -- "$@"
if [ -n "${SOURCE_ONLY:-}" ]; then exit 0; fi
for file in "$DAYTRIP_OUTPUT"/*.png; do
  name="$(basename "$file" .png)"
  convert "$file" -quality 93 -define webp:method=6 "public/objects/$name.webp"
done
