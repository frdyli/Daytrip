# Daytrip

[Open Daytrip on a phone or laptop](https://frdyli.github.io/Daytrip/)

A calendar, journal and flip phone on one open desk. Drag in any direction, or choose **Explore** to find the whole collection. Select an object and drag it to see the sides and back. On the desk, a light, a clock and a little companion follow your day.

**Daytrip is not medical care or emergency response.** It cannot monitor you, check your safety or contact anyone. Support, Grounding and Low energy stay within reach on the canvas and in dialogs. There are no activity quotas, streaks or missed-day penalties.

## Start here

- **Calendar** opens from the date at the top. Select any day, add a stop, then open Meals, Record or Journal. Dots show dates with plans or saved moments. **Today** returns you to the current day in the calendar. My day shows the selected date, its tasks, meal ideas and saved moments.
- **Journal** opens by tapping its cover. Write directly on the paper. Add a photo, a voice clip or stickers. Drag a sticker or use the arrow keys to place it. Select it to turn or resize it. Choose **Save page**. Use **+ Page** for another on the same day. Press the arrows or swipe the page number to flip. On a small screen, tap the date for the full calendar.
- **Record** opens the flip phone. Tap the lid, then use keys 1–6 for Food, Mood, Movement, Water, Sleep and Body. 7 opens Journal, 8 Calendar and 9 Logbook. The centre key or 0 toggles voice recording. # stops, and * folds the phone. Preview a clip before choosing **Keep voice note** to add it as a journal page. All primary actions also have text controls.
- **Assistant** uses the active plan and pantry on this device. Try adding a reminder, bringing forward a task from yesterday or planning tomorrow. Reminders live inside the app. The assistant has no access to journal text through its suggestion logic.
- **Meals → Pantry** matches ingredients against a short local recipe collection. Review what's missing, make a shopping list and choose **Plan this**. Meal ideas and actual check-ins are separate. **Record this** starts a draft that you can change before saving.
- **Companions** lets you name a bunny, puppy or bear, turn it around and play together. Choose **Follow me** to follow a mouse or respond to a tap in empty space. Reduced motion keeps the companion still. Play is independent of your logs and days away.
- **Logbook** can search and filter older entries, delete a note, show what appeared together and pause review for 1, 24 or 72 hours. The optional label scan and graph use fictional examples only. A review pause is a local preference. It does not hide meal plans or cards.
- **Menu** finds every tool. Search for Settings to turn on device saving or change the light, weather, motion and name.

## Your data

A new session is temporary. Enable **Menu → Settings → Save on this device** to keep a local copy before closing or refreshing. Saves are plain text within this browser profile. The phone and laptop have separate saves. **Backup & restore** exports an encrypted file for manual transfer. Keep the passphrase safe. Erasing site storage, browser eviction and losing the device can remove your copy.

This release reads previous Daytrip data. The old postcard accessory index now selects a headphones, star or moon motif. Existing drawing files, messages, stamps and dates stay intact. Optional fields preserve dated plans, meals, recipes, the handheld finish, journal media, pantry and companion preferences. A page holds one photo, one voice note of up to 45 seconds and up to 20 stickers. Add pages for more. Drafts stay in this tab until saved. Closing or reloading can discard them.

## Explore the collection

| Object | Interaction |
| --- | --- |
| Organizer | The screen opens today or the current timer. Three physical keys open Plan, Record and Focus. The right side switch changes the finish. |
| Journal and phone | Write a note, or use the flip phone for a quick mood reply. Review it before saving. |
| Headphones | Set a 5, 10 or 25 minute focus session or take a break. The organizer can display the timer and progress. It runs while this tab stays open. |
| Mixtape CD | Place, rotate, resize, move and remove stickers. Play your design as a melody. Save it as your journal cover. |
| Calendar | Make a menu and save things you’d like to try. Use the idea jar to pick one at random. |
| Camera and letter | Collect postcards in Passport, pick a story ending, make a card for later or download a PNG. A card retains the full note. Its PNG uses the first 167 characters. |
| Coloured pencils | Doodle with a pointer or arrow keys and Space. Keep a card or download a PNG. |
| Stereo and cassette | Listen to locally made waves, play a word on the piano or arrange four notes across eight beats. Closing the loop studio ends playback. |
| Moon | Follow the light, drop stars into the tide or draw a constellation. Reach sleep and grounding here too. |
| Game and star charm | Steer under a falling star and give it a ride. Look for eight souvenirs, with hints in Side quests. No losing streak or time pressure. |
| Laptop | Plan your next stop in Assistant. Open Blueprint to see application modules, follow a command, inspect revision counts or run isolated fault drills. The scale and sync designs are exercises. The learning lab trains a toy route agent and searches the built-in engineering notes. |

## Keys and gestures

- Drag or scroll in any direction. Pinch or Shift-scroll to zoom. Use **E** for Explore, **0** or **Home** to return, **+** and **−** to zoom and arrow keys to move.
- **Cmd/Ctrl + K**, **K** or **/** opens Menu. Use **Tab**, **Enter**, the arrow keys and **Esc**. Press **?** for help.
- **H**, **G** and **L** open Support, Grounding and Low energy. Add **Alt** while typing.
- **C** opens Calendar, **I** Day assistant, **V** Companions and **R** Pantry. In a 3D view, focus the object and use arrows to rotate, then Home to reset. In the journal, Page Up and Page Down turn pages outside the text area.
- **D** opens My day, **Q** Record, **B** Logbook, **M** Meal planner, **J** Journal, **F** Focus, **P** Passport, **U** Quiet space, **A** Star ferry, **X** Blueprint and **,** Settings.
- With sound off by default, audio starts only by choice. Try `sudo`, `gravity off`, `gravity on` or `xyzzy` in Menu. There is also an old keyboard code to discover.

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
| `art/` | [Blender models and render instructions](art/README.md). |
| `public/`, `type.css` | Shell, manifest, embedded fonts, Blender renders, layout and motion fallbacks. |
| `src/domain/` | Pure model, migration, projection, typed registry and ADR corpus. |
| `src/storage/` | Temporary session, transactional event log, peer coordination and authenticated backups. |
| `src/simulation/` | Wrapped camera simulation, adaptive quality, capacity model and learning experiments. |
| `src/rendering/`, `src/audio/` | Indexed 3D mesh renderer, worker effects, executable URL policy, weather and Web Audio synthesis. |
| `src/ui/` | DOM primitives, command shell, daily tools, spatial controls, toys and Blueprint. |
| `scripts/` | Build, boundary checks, versioned service worker and server. |
| `tests/` | Domain, storage, accessibility, migration and browser journeys using synthetic fixtures. |

Read the [interaction brief](docs/brief.md), [architecture and scale exercise](docs/architecture.md), [decision index](docs/decisions.md), [security model](docs/security.md) and [testing and operations runbook](docs/operations.md).

## Known limits

- Personal data is local to a browser and origin. Hard deletion, restore and switching off saving reset history. Backups are portable current state, without event history. Large artwork and long journals increase local storage use.
- The desk uses lightweight Cycles renders. Selecting an object loads its 3D viewer. Without WebGL2 or gzip decompression the text controls and stills remain usable. Voice needs a secure origin, microphone permission and a supported MediaRecorder format. A browser may not play audio recorded in another format.
- CI emulates desktop and phone viewports in Chrome. It cannot certify real-device frame rate, every assistive technology or Safari behavior. The local learning exercises are deliberately small. There is no remote language model or health inference.
