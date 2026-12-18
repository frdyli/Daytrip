# Daytrip · Cloud Bay

[Open Cloud Bay](https://frdyli.github.io/Daytrip/) on a laptop or phone.

Explore the harbour by dragging, scrolling or pinching. Tap a street to move Pip. A building sign opens its tools. The dock offers direct access to My day, Logbook, Quick log, Focus and Passport. Support stays at the top of the map. Sound is off until you press play.

| Where | What to try |
| --- | --- |
| Home | Tap the miniature room to change its decor, plan the day or dress Pip. |
| Library | Tap the headphones for a focus session or open your journal. |
| Post Office | Open a branching letter, use the camera to compose a postcard or view your collection. |
| Café | Choose a quick check-in. |
| Lighthouse | Open grounding, low-energy mode or a draft asking for company. |
| Record Shop | Spin the iridescent disc to switch ocean sounds on and off. |

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). There is no build step or app dependency to install. Use a web server so that the browser can load the 3D module and local assets.

- `index.html` defines the map, controls and accessible dialog.
- `app.js` holds check-ins, journal, settings, planner, timer, postcards and previous storage format.
- `town.js` connects the destinations, keyboard search, home decor and tool sheets.
- `map.js` controls the camera, pointer input, motion preferences, shortcuts, visitor and pin positions.
- `renderer.js` is loaded on demand. It draws the Blender mesh using WebGL 2 with one indexed draw per camera update. A depth pass projects the original rendered lighting onto visible surfaces. Newly visible surfaces use a directional light approximation.
- `assets/` contains the compressed model, rendered island, room objects and water. The flat view uses the same camera and artwork. The materialized map is one island with different colour themes.
- `base.css`, `bay.css` and `type.css` style the tools, town and embedded Fraunces and DM Sans fonts. The font licenses are in the stylesheet.
- `art/` contains the procedural Blender source. Runtime users do not need Blender.
- `tests/browser.cjs` exercises the app with invented entries in Chromium. GitHub Actions runs it on the preview branch. The Pages workflow publishes runtime files on main and compares the live HTML with the source.

## Shortcuts

Use Tab and Enter to reach every building. Press Cmd/Ctrl + K or / to search. Type a destination or tool, use the arrow keys and press Enter. Escape closes a sheet. Use ? for help, H for support, L for low energy, D for My day, F for Focus or J for Journal. The arrow keys pan the map, plus and minus change zoom and 0 recentres. R or Shift-drag rotates the full 3D view within a limited angle. Try typing "sudo" in search.

The app respects reduced motion and data saving, and offers Lightweight mode in Settings. This keeps the flat map interactive without the WebGL scene. The renderer also falls back if initialization fails or the device is slow.

## Storage

Temporary mode clears on refresh. Optional local storage keeps the existing `daytrip.private.v1` data in the same browser profile and origin. Sites under the same origin may read that unencrypted storage. There is no account, cross-device sync or backup. Keep personal information out of the public repository and use fictional data when testing. Previously saved check-ins, cards and preferences work with this version. Use a single tab when saving data.

Daytrip is a personal prototype. It does not provide medical care, monitoring or emergency response. The label scan and graph are fictional interaction demos. The app does not send messages or use a camera.

For an optional local browser test with Chrome installed, run `npm install --no-save --ignore-scripts playwright-core@1.55.1`, start the server on port 8040, then run `node tests/browser.cjs` in a second terminal. Screenshots are created from synthetic fixtures in `captures/`.

To regenerate the artwork, use a clean working copy with Blender 4.3, ImageMagick and Node with Sharp. Run `bash art/bake.sh` from the root. It replaces generated files in `assets/` and writes intermediate PNGs at the root.
