# Accepted decisions

The same records appear in Blueprint.

## 1 · Local first

Sensitive journal and check-in data. Options included account service or device only.

Store in memory until saving is enabled. A private session works offline.

No cross-device sync. Clearing browser data loses the local copy. Export first.

## 2 · Event history

Undo and explain a change. Options included overwrite CRUD rows or append events.

Append ordered changes and fold into projections with a ten-step undo stack.

Snapshots add write cost. Delete, pause, restore and day changes cut undo. Erasure rewrites history.

## 3 · Snapshots

Long replays on startup. Options included replay from zero or checkpoint.

Atomically snapshot on start and every 24 events, then validate the tail.

Snapshots grow with history and undo. A bad head stops loading. Inspect replays can be slower.

## 4 · Write contention

Several tabs edit one save. Options included last writer wins or serialise.

Web Locks serialise writes. IndexedDB checks generation and sequence inside one transaction. BroadcastChannel invalidates peers.

Concurrent appends can merge. Conflicting edits require reopening the tool. A missed broadcast can leave an old view.

## 5 · Migration

A legacy browser key may be the only copy. Options included delete first or retire after commit.

Validate v1 and preserve unknown fields. Start one generation, then retire the old key.

If import fails, keep the original and offer a temporary session. A newer schema needs an explicit reader.

## 6 · Backup encryption

Export without a server. Options included plain JSON or authenticated envelope.

AES-GCM with a random IV and salt. Derive the key with PBKDF2-SHA256, 600000 iterations.

No password recovery. Saved events have a separate device key accessible to this browser profile. Reject invalid ciphertext before mutation.

## 7 · Renderer

A fluid aurora across uneven hardware. Options included one GPU target or a layered fallback.

Run the shader in an OffscreenCanvas worker. Try WebGPU and WebGL2. Keep CSS underneath.

Extra shader maintenance. Context loss falls back to CSS and bounded retries. Browser support varies.

## 8 · Motion budget

Frame times vary. Options included unbounded effects or feedback control.

Use a 60 Hz fixed step, interpolate camera position and reduce particles on slow frames.

Clamped time drops simulation ticks. Use a wall-clock deadline for focus. Reduced motion skips camera animation.

## 9 · Offline updates

A partial release can mix versions. Options included network first or pinned caches.

Cache same-origin files after SHA-256 checks. Wait until old tabs close to activate.

First visit needs connectivity. An interrupted install keeps the previous build. Cache eviction is outside our control.

## 10 · Feature manifest

Many tool entry points drift. Options included separate menus or one registry.

Use typed manifests for palette, shortcuts, scene actions, the canvas and Blueprint.

A bad label affects multiple surfaces. Registry tests check uniqueness. TypeScript cannot prove every handler runs.

## 11 · Code boundaries

Offline privacy with a small surface. Options included runtime CDN dependencies or native modules.

Ship local TypeScript output, system APIs, local fonts and a restrictive CSP. Use text nodes for user input.

Style attributes position interactive objects. Build tooling is trusted. A compromised host can still replace the site.

## 12 · Learning lab

Make engineering questions inspectable. Options included hosted generative AI or local retrieval.

Rank public decisions with BM25. Return exact decision text and source IDs. Train Q-learning only on a synthetic grid.

No model downloads, chat agent or personal recommendations. Lexical search misses paraphrases. A toy route cannot predict a person.

## 13 · Blender objects

Small shiny objects need believable reflections. Options included live meshes, offline Cycles or a hybrid renderer.

Use transparent Cycles images on the desk. Open an indexed WebGL2 model with a working screen, separate buttons and hinged parts when selected.

The viewer needs WebGL2 and gzip decompression. Images and ordinary controls work without them. Geometry edits need a fresh export.

## 14 · Peer recovery

A destructive action cannot be silently reversed. Options included tombstones or reset history.

Start a fresh save generation when deleting notes, erasing or restoring. Reject stale writes.

This clears unrelated undo entries. Already exported files, open drafts on disconnected devices and physical disk remnants are out of scope.
