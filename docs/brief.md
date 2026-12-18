# Daytrip · Pocket World
## Repository audit, before the rebuild

1. The root static site serves a harbour from a single HTML entry. Keep its Pages URL.
2. The current 65k-vertex town uses WebGL and a flat fallback. Retire the Blender build.
3. Six signs open JS dialogs. Replace the map with a meadow, picnic, sky and night journey.
4. Keep My day, timed focus, local postcards, the letter choices and all six check-ins.
5. Keep Pip, the original hats, decor and colour choices. Add a handheld as the launcher.
6. Replace full-state localStorage writes with versioned IndexedDB events and snapshots.
7. Keep temporary mode, review pauses, privacy controls and sample-only demos.
8. Replace duplicated commands and inline handlers with one typed registry and explicit listeners.
9. Keep Web Audio opt-in and move support, grounding and low energy above all scenes.
10. Replace the branch-specific smoke test and asset copy with strict checks, offline tests and a gated Pages build.

## Design brief

A little world fits in your pocket. On the picnic rug a pearl handheld is already alive. It is a working object, with a D-pad, A/B, a speaker and a shiny star charm. Its screen is a window into the same landscape. Power it up or step directly into any chapter. The route is reversible. No forced intro and no tracking to earn a visit.

| Stage | Story and tools |
| --- | --- |
| Pocket | Pick a cartridge, hear an optional chime, play, change the weather or open the lab. |
| Meadow | Pip meets the visitor among flowers. The door leads to the picnic. Plan a day or check in from a thought bubble. |
| Picnic | Objects on cork open the journal, postcard studio, letters, passport, record deck and logbook. |
| Sky | A balloon follows the focus clock. Pausing or taking a break never costs progress. |
| Aurora | Follow the ribbons, note sleep, or hold for quiet. Support, grounding and low energy also have persistent buttons. |

Use clear blue air, cream highlights, moss and lime hills, gingham, cherry plastic and luminous violet. Fraunces display, DM Sans controls and monospace captions. Let the objects explain themselves through motion, keyboard focus and sound that starts only by request. The still view has the same controls.

A strict TypeScript core projects events into the existing data shapes. The PWA keeps code offline. Personal data stays in memory until the user explicitly opts in or has already saved in v1. Code and decision records feed a separate live engineering view. It can answer questions about the application and run learning experiments on a toy world. It cannot read notes, diagnose people or optimise their habits.
