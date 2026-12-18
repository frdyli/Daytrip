# Daytrip · Pocket World

[Open Daytrip on a laptop or phone](https://frdyli.github.io/Daytrip/)

A pearl handheld, a picnic blanket and a cat named Pip. Plan one thing, write a private note, take a break or poke around the engineering lab. There are no streaks, deadlines or missed-day penalties.

**Daytrip is not medical care or emergency response.** It cannot monitor you, check your safety or contact anyone. Support, Grounding and Low energy stay within reach from every scene and dialog.

## Start here

Press **Power on** and **Enter world**. Or swipe up, scroll, pinch, press the arrows or choose a scene from Menu. The screen, D-pad, A, B, Select and Start work. Press A to open the selected cartridge and B to back out. Sound starts off.

New sessions are temporary. Turn on **Menu → Settings → Save on this device** to keep a local copy. Saves are plain text within this browser profile. The phone and laptop do not sync. **Backup & restore** exports an encrypted file for manual transfer. Keep the passphrase safe. Erasing site storage removes your local copy. Browser private mode, evictions and device loss can also remove it.

## All the stops

| Where | What to do |
| --- | --- |
| Anywhere | Use the three persistent help controls for an urge, a draft message to a friend, a short sensory exercise or a single low-energy choice. Nothing gets sent. |
| Menu | Search a scene or feature. Use arrows and Enter to choose it. Use How to play for controls. |
| Pocket | D-pad to change cartridges. Tap the star keychain. Open Side quests for eight hints. Find souvenirs in Passport and extra symbols in Mixtape. |
| Meadow | Open the thought bubbles. Tap Pip to pet, chase or nap. The illustrated door leads to the picnic. |
| My day | Add, rename, mark or reopen a stop. Custom stops can be removed. The route restarts at local midnight. Check-ins and saved cards stay. |
| Quick log | Food, mood, movement or rest, water, sleep and body experience, with optional context and notes. Hide individual shortcuts from Settings. |
| Logbook | Review earlier entries, delete a note, see co-occurring moods and supports, or pause review for 1, 24 or 72 hours. A pause is a local reminder. The graph and scan are fictional sample previews only. |
| Pip’s phone / Mood TV | Choose a text reply or dial a channel. Review the suggested mood before saving. |
| Picnic | Pinned objects open Logbook, Journal, Passport, Postcard, Pip’s letters and Mixtape. |
| Journal / Mixtape | Write a note. Add, move, resize, rotate or remove disc stickers. Use arrow keys on the selected sticker. Spin to play a melody and keep the disc as the cover. |
| Passport | Dress Pip in headphones, a flower or a beret. Pick Cloud Bay, Apricot Pier or Moonlit Cove and Apricot, Iris or Sage decor. Review, export or delete postcards. |
| Postcard / Pip’s letters | Pick a stamp, write to your future self or choose a story ending. The PNG preview fits the first 167 characters. The card keeps the full note. Cards stay visible during a review pause. |
| Sky | Set a 5, 10 or 25 minute Focus session or a break. Watch the balloon rise or drift down. Pause, resume or end any time. A running timer stays in the tab when the window closes. |
| Coastal radio / Cloud piano | Play locally synthesised waves or convert a word into a short pentatonic melody. Use the top audio control to mute. |
| Aurora | Open Sleep, Star tide or Follow the light. Hold the backdrop to hide nonessential controls. Quiet retains the help bar. |
| Star tide / Star thread | Drop stars into water or connect them into a constellation. Save to the Passport or export a PNG. |
| Star ferry | Move left or right under the star. Use Step to advance by hand in reduced motion. Another star is always available. |
| Doodle card | Draw by touch, mouse, or arrows and Space. Pick ink, clear the canvas, keep a card or export a PNG. |
| Settings | Save locally, switch back to temporary, undo or redo, choose a name, control weather and clock lighting, reduce motion, back up, restore or erase. |
| Blueprint | Open the corner control or search for Blueprint. Drag the title bar. Inspect manifests and event boats, replay the last local command, scrub read-only revisions, compare capacity assumptions, run fault drills or browse 14 decision cards. Sync is hypothetical. |
| Learning lab | Train a Q-learning agent in a toy maze and compare with random exploration. Search public product and engineering decisions and inspect eight retrieval tests. No model sees notes. |

## Keys and secrets

- **Cmd/Ctrl + K** or **/** opens Menu. **Tab**, **Enter** and **Esc** work with native dialogs.
- **H**, **G**, **L** open Support, Grounding and Low energy. Use **Alt** with the letter while typing. The three buttons also work inside dialogs.
- **D** My day, **Q** Quick log, **B** Logbook, **J** Journal, **P** Passport, **F** Focus, **A** Star ferry, **X** Blueprint, **,** Settings and **?** Help.
- **↑ ↓**, **Page Up/Down** change scenes. **← →** double as cartridge controls when the handheld is on.
- Type `sudo` in Menu and press Enter. Drag DaytripOS 98 by the title bar, hunt for a flower using the distance clues, launch Paint, play waves or try the joke error. The joke cannot erase data.
- Other commands include `gravity off`, `gravity on` and `xyzzy`. The old **↑ ↑ ↓ ↓ ← → ← → B A** sequence opens a secret with dialogs closed. Try the door at night and play the word “Pip”.

## Run, test and deploy

Use Node.js 24, npm and Chrome Stable. No Blender, runtime CDN, API key or database service is required.

```sh
npm ci --ignore-scripts --no-fund --no-audit
npm test
npm start
```

Open [localhost:8040](http://127.0.0.1:8040/). With the server running, use a second terminal for the browser suite.

```sh
npm run browser
```

Use `npm run build` after changes. Close all app tabs and reopen to activate a newly cached version. The test script runs strict TypeScript, layer checks, unit tests, property tests, IndexedDB integration tests and the build. Browser tests are separate. Only the contents of `dist/` are published. GitHub Actions tests the development branch and gates automatic Pages deployment on main.

## Source map

| Path | Responsibility |
| --- | --- |
| `public/`, `type.css` | Shell, manifest, inline-font licenses, art direction, touch and motion fallbacks. |
| `src/domain/` | Pure model, migration, projection, typed registry and ADR corpus. |
| `src/storage/` | Temporary session, transactional event log, peer coordination and authenticated backups. |
| `src/simulation/` | World state machines, adaptive quality, capacity model and learning experiments. |
| `src/rendering/`, `src/audio/` | Worker renderer, executable URL policy, weather and Web Audio synthesis. |
| `src/ui/` | DOM primitives, command shell, instruments, scene controls, toys and Blueprint. |
| `scripts/` | Deterministic art generation, build, boundary checks, versioned service worker and server. |
| `tests/` | Domain, storage, accessibility, migration and browser journeys using synthetic fixtures. |

Read the [original audit and brief](docs/brief.md), [architecture and scale exercise](docs/architecture.md), [decision index](docs/decisions.md), [security model](docs/security.md) and [testing and operations runbook](docs/operations.md).

## Known limits

- Personal data is local to a browser and origin. Hard deletion, restore and switching off saving reset history. Backups are portable current state, without event history. Large artwork and long journals increase local storage use.
- The world uses layered illustrations, camera transforms and a GPU aurora. The UI is a responsive stage with illustrated locations. The worker and sound depend on browser support. The moonlight theme follows the clock on landscape and tool surfaces. The opening picnic stays sunny.
- CI emulates desktop and phone viewports in Chrome. It cannot certify real-device frame rate, every assistive technology or Safari behavior. The local learning exercises are deliberately small. There is no remote language model or health inference.
