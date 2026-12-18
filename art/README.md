# Daytrip object collection

The art in this version is original geometry, type and procedural materials built with the Blender Python API. The camera is orthographic. Cycles lights the products with area lights, a cool fill and reflection flags. The product cutouts have transparency. The app adds its ground shadows, LCD, case tints and controls in the browser.

## Rebuild the artwork

Use Blender 4.3.2 and ImageMagick 6 for the same command line as the development render. The WebP images in `public/objects/` are ready for the web build. Only install the art tools if you intend to change them. The type in the object models uses DejaVu if installed at the Linux paths in `collection.py`. Set these paths for your system or use the built-in fallback.

Run from the repository root.

```sh
# Render the entire collection
sh art/render.sh

# Regenerate selected images and keep editable model files
SAMPLES=44 SAVE_SOURCE=1 sh art/render.sh organizer phone disc

# Export just the 16 .blend files with cameras, lights and packed type
SOURCE_ONLY=1 sh art/render.sh
```

The script writes intermediate PNGs and optional Blender files to `renders/`. Set `DAYTRIP_OUTPUT` to a new directory to keep exports separate. The shell script converts PNGs there to `public/objects/*.webp`. Vary `SCALE` or `SAMPLES` to change resolution or sampling. Different Blender builds and sample counts produce small pixel differences. When sharing models with the DejaVu fonts packed, include the font license.

## Edit an object

Open the corresponding Blender project. The top-level empty carries the product rotation, and parts, text, meshes, lights and the orthographic camera stay editable. The solid viewport shows shape. Use Rendered preview or F12 for the actual materials. Press the number pad 0 key for the camera view and toggle Show Overlays in the viewport header to see the rig. Render the transparent PNG with the same square frame. The organizer cutout should keep its current crop and orientation unless you also realign the display and button targets in `public/style.css`.

## Object names

`organizer`, `journal`, `phone`, `headphones`, `disc`, `calendar`, `camera`, `letter`, `stereo`, `game`, `laptop`, `moon`, `tape`, `charm`, `pencils` and the decorative `spark`.

## Companions and 3D geometry

`friends.py` uses the product lighting rig for the bunny, pup and bear plus bow, heart and orbit stickers. Run these commands from the project root after changing the models.

```sh
COLLECTION=friends SAVE_SOURCE=1 sh art/render.sh
blender --background --factory-startup --python-exit-code 1 --python art/export.py --
# Rebuild the food and movement objects
COLLECTION=daily SAVE_SOURCE=1 sh art/render.sh plate basket sport
blender --background --factory-startup --python-exit-code 1 --python art/export.py -- plate basket sport
# To rebuild just the two hinged objects
blender --background --factory-startup --python-exit-code 1 --python art/export.py -- phone journal
```

The exporter sets `DAYTRIP_MESH` for the interactive version, which reduces subdivision, straightens the open phone and adds detail on its outside. Each of the 21 files in `public/shapes/` stores one indexed mesh in a gzip stream. A little-endian uint32 header size precedes space-padded JSON with a material palette, framing and vertex count. Each 12-byte vertex holds three signed 16-bit coordinates scaled by 4,000, three signed 8-bit normal components and unsigned bytes for material, joint and padding. The rest is a list of unsigned 16-bit triangle indices.

Joint 1 hinges the phone or book. Joint 2 is the optional ribbon. The 17 keypad and navigation parts use IDs 10 through 26. Keep pivot coordinates in `src/rendering/mesh.ts` and key projections in `src/ui/viewer.ts` aligned with any Blender geometry edits. The renderer reads the mesh on demand and repaints on interaction or display changes. Direct edits to a saved Blender file are independent of the Python builders.
