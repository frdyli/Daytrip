# Daytrip, from object to disk

## System context

```mermaid
flowchart LR
  A[Visitor] -->|touch or keyboard| B[Daytrip PWA]
  C[GitHub Pages] -->|versioned static release| B
  B <-->|opt-in| D[(Browser IndexedDB)]
  B <-->|passphrase| E[Local backup file]
```

The site distributes code and artwork. There is no remote application API, tracking pixel, sign-in or remote inference. The browser still requests static assets and checks for service-worker updates. It can make these requests to the Pages host each time the site opens. The hosting provider can observe ordinary request metadata.

## Containers and components

```mermaid
flowchart TD
  M[Feature manifests] --> U[DOM and keyboard shell]
  U --> Q[Store command queue]
  Q --> W[Exclusive writer]
  W --> T[IndexedDB transaction or temporary buffer]
  T --> R[Pure reducer and read models]
  R --> U
  T --> B[Other tabs receive a revision]
  U --> S[Fixed step world]
  S --> V[Controls, Blender renders and 3D viewer]
  S --> L[Aurora worker]
  U --> A[Opt-in Web Audio]
  M --> J[Local learning lab]
  D[ADR corpus] --> J
  C[Versioned service worker] --> U
```

## Durable command path

```mermaid
sequenceDiagram
  participant View
  participant Queue
  participant DB as IndexedDB
  participant Domain
  participant Peer
  View->>Queue: Action and expected sequence
  Queue->>DB: Get head inside a write transaction
  DB-->>Queue: Generation and sequence
  opt Newer head in this generation
    Queue->>DB: Load snapshot and ordered tail
  end
  Queue->>Domain: Validate and project next event
  Domain-->>Queue: Candidate frame
  Queue->>DB: Add event, head and any checkpoint
  DB-->>Queue: Commit or rollback
  opt Committed
    Queue-->>View: Install projection
    Queue-->>Peer: Revision only
  end
```

One IDB transaction covers the domain change, event append, head and periodic snapshot. An in-process queue protects the tab and a Web Lock covers co-operating tabs. The IDB transaction still checks generation and version when locks are unavailable. Append-only actions can rebase on a fresher head. A stale edit fails so the user can reopen the tool. Broadcast messages carry no notes. A browser without BroadcastChannel may require a reload to see a peer.

The snapshot materialises the shared state and ten bounded undo frames. Day, log, postcard, decoration and souvenir projections are selectors, so there are no independently stale query tables. A snapshot reduces replay work but does not cap disk usage. At scale I would normalise art blobs, replace full-state inverses with small reversible patches and benchmark long histories before promising years of retention. The last 250 receipts feed the UI. Sequence replay is an ordered explanation of the last local command, with no individual step timings. Revision inspection folds events up to a slider position and exposes only aggregate counts. A deletion or restore intentionally starts a fresh history.

## Health and food projections

The primary selectors use one local day key across the four areas and the calendar. A food note can have an optional match, ingredient names, interval snapshot, provenance, serving assumption and one correction. Corrections train only the matching dish and venue. Movement feedback uses a separate selector. Meals affect neither the activity candidates nor their ordering. The calendar shows independent presence marks. New pages link to entry timestamps and hold normalized pressure strokes. Existing pages and cards remain valid.

Saved frames and events are individually sealed with AES-GCM. The role and sequence enter the authenticated data. The browser stores the non-extractable key in the state store. The head retains generation and sequence. An upgrade validates the existing frame, replays its tail, converts every row and commits a format flag inside one transaction. The device key does not unlock exported backups. See [security](security.md).

## Rendering

The desk keeps a stable DOM identity for each interactive object. The 21 mesh files include the three companion options and the new plate, basket and gym bag. A 60 Hz integrator advances camera position and scale, interpolates display frames and caps catch-up after sleeping. Dragging updates the projection directly. Pinch and wheel zoom use the pointer as their reference. Headings, daily tools and help remain stationary. Distant items work as native buttons in the overview and have equivalent entries in the command palette.

The product geometry, lights and materials live in [the art source](../art/README.md). Offline Cycles renders preserve highlights and transparent edges at a small transfer size. Ordinary browsing needs no mesh loader or WebGL device. The LCD, battery, time, active focus display, hardware keys and case tints are browser layers on the organizer. The countdown uses a deadline so a backgrounded tab can resume. The timer ends on a page reload.

Opening a tool imports a small WebGL2 viewer. The original Blender builders also emit quantized, indexed meshes with material and joint indices. One shader handles the closed and open states, the moving cover, the pressed keys and the optional ribbon. A second projection of each key into DOM coordinates keeps the click targets aligned with the device as it turns. Pointer, keyboard and text controls share the same actions. Each active model uses a single draw call per update. Closing releases its GPU resources. A still image and ordinary controls cover unsupported devices.

The selected local date belongs to the session. The current day's route keeps the original stops field. On rollover the reducer archives that list under its previous date and reads any plan already made for the new date. Calendar and Journal share the date selector. Calendar uses the stored day key for an entry when available. Journal writes a note with optional media and sticker positions. A review pause excludes past notes and their markers. Drafts stay in memory until saved or discarded. Pantry ranks a fixed recipe set by ingredient matches and reports missing ingredients. Assistant reads tasks and pantry contents. Neither depends on the learning lab or a cloud service.

The meal planner uses a local calendar key and stores a list of slot and text pairs per day. Planning and check-in records are independent. The Today action records a planned meal directly. Opening a draft in the organizer still gives you an edit step. Menu data, the idea jar and case tint are optional extensions to v2, so a pre-existing snapshot or backup is still valid.

The aurora uses a dedicated module worker with one outstanding frame. It receives surface dimensions, time, amplitude and an optional diagnostic fault. A WGSL pass is preferred, then GLSL ES 3.0 where a context can be opened. A lost device or unsupported surface exposes the CSS bands. The CSS art is always present underneath. Effect resolution starts from device pixel ratio capped at two and is downsampled for the soft light layer. Vector controls stay at native resolution. The quality controller trades particle count and effect rate for responsiveness. Reduced motion, data saving and Lightweight use the still route. A worker crash drill terminates only rendering. Re-entering Quiet space after the retry delay can restore it.

## Architecture that stays out of the journal

The retrieval corpus contains only feature manifests and decision records. BM25 with k1 = 1.2 and b = 0.75 ranks documents, returns three source passages and abstains when there is no token overlap. Eight fixed cases include an abstention. This small suite can catch ranking regressions, but does not measure general question answering. There is no generative model and no RAG generation step. A future opt-in local model would need a separate download, evidence checks, latency tests, explicit scope and a privacy review.

The reinforcement-learning lab has a deterministic 5 by 5 map, four actions, discount 0.91, learning rate 0.35 and a decaying exploration probability. It compares a greedy rollout with 100 random trials under the same 36-move evaluation cap. It rewards reaching a fictional star. There is no optimisation of mood, food, weight, app use or time spent. The public experiment inputs and outputs are ephemeral.

## If the product grew

The ten-million-user view in Blueprint is a capacity exercise. A device-only app scales through static distribution. Adding sync introduces account security, retention, abuse prevention, conflict resolution and data residency work. Start with manual encrypted transfer. If automatic multi-device editing became necessary, use per-device envelopes and per-user home-region logs, per-device counters, version vectors and a deletion epoch. Concurrent journal text becomes siblings requiring a user decision. Do not infer consent from previous local saves.

At 12 events per person per day, 600 bytes each and 10 million people, the model yields about 1,389 writes/s average and 13,889 at a 10× peak. Raw daily ingress is 72 GB and five years of three-way replicas use 394.2 TB before overhead. A gateway throttles authenticated devices. A writer atomically records a deduplication key and outbox. Consumers tolerate duplicates. Metadata caches expire. Random encrypted object IDs isolate artwork. Regional failover needs fencing and a tested key recovery model. None of these backend services is deployed.
