# A pocket world, from button to disk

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
  S --> V[CSS and vector objects]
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

## Rendering

The design uses five DOM scenes in a single camera stack. Each viewport has real, focusable targets. SVG character layers, perspective transforms and pre-baked textures supply depth. No full 3D mesh, camera library or physics engine is necessary for this layout. A 60 Hz simulation advances independently of drawing and caps catch-up after sleeping. The clock for study uses a deadline so a backgrounded tab can resume. The flight does not survive a page reload.

The aurora uses a dedicated module worker with one outstanding frame. It receives surface dimensions, time, amplitude and an optional diagnostic fault. A WGSL pass is preferred, then GLSL ES 3.0 where a context can be opened. A lost device or unsupported surface exposes the CSS bands. The CSS art is always present underneath. Effect resolution starts from device pixel ratio capped at two and is downsampled for the soft light layer. Vector controls stay at native resolution. The quality controller trades particle count and effect rate for responsiveness. Reduced motion, data saving and Lightweight use the still route. A worker crash drill terminates only rendering. Re-entering Aurora after the retry delay can restore it.

## Architecture that stays out of the journal

The retrieval corpus contains only feature manifests and decision records. BM25 with k1 = 1.2 and b = 0.75 ranks documents, returns three source passages and abstains when there is no token overlap. Eight fixed cases include an abstention. This small suite can catch ranking regressions, but does not measure general question answering. There is no generative model and no RAG generation step. A future opt-in local model would need a separate download, evidence checks, latency tests, explicit scope and a privacy review.

The reinforcement-learning lab has a deterministic 5 by 5 map, four actions, discount 0.91, learning rate 0.35 and a decaying exploration probability. It compares a greedy rollout with 100 random trials under the same 36-move evaluation cap. It rewards reaching a fictional star. There is no optimisation of mood, food, weight, app use or time spent. The public experiment inputs and outputs are ephemeral.

## If the product grew

The ten-million-user view in Blueprint is a capacity exercise. A device-only app scales through static distribution. Adding sync introduces account security, retention, abuse prevention, conflict resolution and data residency work. Start with manual encrypted transfer. If automatic multi-device editing became necessary, use per-device envelopes and per-user home-region logs, per-device counters, version vectors and a deletion epoch. Concurrent journal text becomes siblings requiring a user decision. Do not infer consent from previous local saves.

At 12 events per person per day, 600 bytes each and 10 million people, the model yields about 1,389 writes/s average and 13,889 at a 10× peak. Raw daily ingress is 72 GB and five years of three-way replicas use 394.2 TB before overhead. A gateway throttles authenticated devices. A writer atomically records a deduplication key and outbox. Consumers tolerate duplicates. Metadata caches expire. Random encrypted object IDs isolate artwork. Regional failover needs fencing and a tested key recovery model. None of these backend services is deployed.
