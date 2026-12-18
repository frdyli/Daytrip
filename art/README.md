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
