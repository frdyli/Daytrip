#!/usr/bin/env bash
# From repository root with Blender 4.3, ImageMagick and Node sharp installed.
# Use a dedicated output directory to avoid replacing unrelated image files.
set -e
blender -b -t 8 -P art/export.py -- 2560 56
convert bay.png -resize 2260x -quality 91 assets/harbour.webp
convert bay.png -resize 1080x -quality 85 assets/town.webp
ls -lh assets
blender -b -t 6 -P art/studio.py -- 640 20
montage item*.png -background none -tile 4x2 -geometry 480x480+0+0 -quality 88 assets/items.webp
node art/water.cjs
