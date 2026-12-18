# Test, release and recovery guide

## Safe development

Use Node 24, Chrome Stable and a plain HTTP server bound to loopback. Install pinned build tools with `npm ci --ignore-scripts --no-fund --no-audit`. Run `npm test`. In one terminal run `npm start`, in another `npm run browser`. The server uses port 8040. Rebuild with `npm run build` after edits. Use a separate browser profile for synthetic fixtures. Never attach personal IndexedDB contents, exported notes or real screenshots of private records to a bug report.

## Test pyramid

1. The pure domain tests cover event ordering, undo, redo, migration, camera wrapping and zoom, separate meal drafts, authenticated decryption, deterministic search and policy evaluation. The registry test checks unique IDs and single-key commands.
2. Fast-check generates 250 legacy text and array cases. The fake-indexeddb integration tests start from an opted-in v1 fixture, open two writers, append beyond a snapshot and verify stale edits fail. A bounded property suite provides evidence for the tested shapes. It cannot prove every historical save is valid.
3. Playwright drives fresh 390 × 844 and 1366 × 820 Chrome contexts through Explore, free movement, personalization, menu planning, daily stops, recording, saved check-ins, art, focus, the hidden OS and the lab. It also tests a simulated microphone from the phone to journal playback, page turns, photo re-encoding and stickers, pet selection, dated tasks, the assistant and a grocery list. The geometry test parses every binary and checks the hinge and physical key IDs. A responsive pass checks object labels and controls on eight more viewport sizes. A touch pass tests the case switch, focus, recording and note search. These checks supplement screenshot review.
4. The motion-enabled browser pass covers a real localStorage migration, service-worker readiness, offline reload, a second tab, history pause and erasure. Axe runs in the test page through Playwright. Axe is not part of the deployed app. The accessibility gate checks WCAG A and AA rules for the opening, planner, support and overview. Test focus, assistive technology and text enlargement manually too.

## Budgets

- The build sums uncompressed deployable application assets. There are separate limits of 1,550,000 bytes for the 18 compressed meshes and 1,750,000 bytes for all other assets. The individual file ceiling is 520,000 bytes. This conservative sum includes lazily imported modules. The generated worker and metadata are a few additional KB. No third-party runtime bundle ships.
- The opening draws the handheld and local images. The module worker starts in Quiet space. The 3D viewer, toys, Blueprint and encrypted file code are imported on demand. A new service worker also fetches the offline set in the background. A warm session uses the verified cache.
- Target 60 Hz, or 16.7 ms per frame. The automated smoke guard fails when p95 of 120 camera and resting frames reaches 70 ms on the shared headless Linux runner. This generous regression threshold does not certify 60 fps. Benchmark interaction, device heat, battery and memory on physical phones before making performance claims. The live histogram includes slow tab activity and captures, so it can differ considerably from the isolated sample.
- Full, Balanced and Calm adapt particle density and shader rate to frame pressure. Lightweight or reduced motion disables optional visual effects. GPU timing and heap size are only shown when available. Frame samples and diagnostic traces are volatile.

## Delivery

Push development changes to `daytrip-studio` for a disposable screenshot artifact. Test images are generated from fixtures and retained for one day. A push to `main` runs tests before uploading only `dist/` to the GitHub Pages environment. The workflow compares the live HTML and manifest against the local build. The repository setting must use GitHub Actions as the Pages source.

## Failure playbook

| Symptom | Check and recovery |
| --- | --- |
| Page looks old | Finish any draft. Close every Daytrip tab, reopen online and allow the new worker to install. Verify the current Pages job. Avoid clearing storage for an update. |
| Page fails to load offline | Reconnect and check the build, asset paths, service worker and SHA-256 manifest. A complete successful installation is required first. |
| Save fails or a migration is rejected | Do not overwrite the original key. Preserve the affected profile. Export any current session before reload. Inspect the validation error with a synthetic copy. Free disk space or correct the migration and retry. |
| Another tab changed the save | Copy unsaved text privately. Reopen the editor for the new revision. Destructive restores and deletion start a fresh generation and invalidate stale writers. |
| Blank GPU surface | Try Lightweight. Inspect the worker status in Blueprint. Reopen Quiet space after the bounded recovery delay. The CSS layer works without GPU APIs. |
| Backup fails to restore | Check the chosen file and passphrase. A wrong key, tampering, invalid schema or a file over the 64 MB restore ceiling must not mutate the working save. |
| Need to roll back | Redeploy the last green compatible source revision through a normal reviewed commit. Never roll back the database by force. The original harbour cannot read v2 stores, so use a forward-compatible reader for any rollback. |
| Site removal | Erase from Settings on each device. Clear dedicated browser site data only after reviewing other projects sharing the origin. Remove exported backup files separately. |

## Visual review

The M0 placeholder exercised state only. M1 established the console and every scene. A missing power glyph, overlapping mobile star and weak titles led to an authored power icon, relocated navigation and ink-on-paper headings. M2 exposed expensive foliage repaints. M3 moved the scenery to build-time rasterisation and retained scalable foreground art. A cluttered flower grid and faint sticker selection were corrected. M4 confirmed that event boats, source excerpts and synthetic training outputs follow actual data. M5 isolated slow software composition, fixed keyboard focus and added the accessibility, peer and offline checks.
