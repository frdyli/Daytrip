# Privacy and threat model

| Boundary | Threat | Current control | Residual risk |
| --- | --- | --- | --- |
| Device and origin | Shared browser, extensions, another Pages project on the same origin | Temporary by default. Clear local data. No off-site scripts. | The same origin can use the saved non-extractable key. A project path is not origin isolation. Prefer a dedicated origin for broader use. |
| DOM | Markup or script in a note, imported sticker or label | Text nodes, typed elements, shape validation, PNG-only inline art. No HTML injection sinks. | Same-origin compromise can still ship other code. |
| Supply chain | Partial release or tampered asset | Pinned build dependency integrity in package-lock. Manifest hashes each delivered asset. No CDN libraries. | The host serves the worker and hashes too. This cannot authenticate a malicious host. |
| Persistence | File tampering, lost passphrase | AES-GCM with fresh 96-bit IV, 128-bit salt, PBKDF2-SHA-256 at 600,000 iterations. Validate before replacing. | No recovery key. Weak passphrases can be guessed offline. The separate local key protects stored payloads but offers no protection against a compromised origin. |
| History | Erase followed by replay | Deletion starts a new generation and clears IDB event and snapshot stores. New writes check the generation. | Other exported files, old device backups or unrefreshed tabs may retain copies. |
| Rendering | Lost GPU or message flood | One in-flight paint, CSS layers, bounded retries. | Device-specific graphics issues are possible. |
| Engineering tools | Exposing journal text in diagrams | Receipt metadata, count-only replay, isolated chaos DB, static retrieval corpus. | People looking at the screen can still see event types and counts. |
| Health and safety | Mistaking an app for monitoring | No goals, streaks, silent alerts, autonomous interventions or diagnostic scores. Help shortcuts remain on screen. | The app cannot assess physical risk, contact anyone or enforce a pause outside the browser. |

## Browser policy

The entry document denies all resources by default. Local module scripts, workers, manifest, stylesheet, same-origin static requests, data fonts and local images are allowed. Individual style attributes position the game objects, update progress and express transforms. Script attributes and evaluation remain disallowed. The Trusted Types policy can issue only the two hard-coded worker URLs. It never accepts HTML. Daytrip requests the microphone only on a recording action, with video disabled. It releases audio on stop, after 45 seconds, when the document hides or when leaving the tool. Only a saved page or a confirmed phone clip enters the journal. Local media URLs are allowed for playback. Photo files are chosen by the user, decoded and redrawn as JPEGs up to 1024 pixels on the long side. The app does not request a camera stream. There are no remote fonts or analytics. No note or recording goes to a network service.

Pictures and audio are part of the entry, including local snapshots, undo history and backup exports. Base64 encoding is not encryption. Files and voice can identify people. Deleting an entry rebuilds local history. Replacing a photo or clip in an edit can leave the prior version in history. Backups stay outside the app’s control. Removing the saved copy, restoring a backup and erasing close affected tools. Erasure also clears in-memory page drafts.

Pages cannot set every useful response header via a meta element. On a dedicated host add frame-ancestors, Permissions-Policy, isolation headers after testing and a CSP on worker responses. The present PWA has no access control for visitors to the public site. No personal save is shipped in the site bundle.

A separate same-origin reader document loads the bundled Tesseract.js worker, English trained data, WebAssembly core and ZXing decoder on demand. Only this document opts into WebAssembly compilation. The parent validates the sending window and origin and limits the returned text. File contents stay local. The file size limit cannot bound the decoded memory of a compressed image. The reader frame is a CSP boundary, not origin isolation. Release only reviewed, pinned code.

The Our table editor shares only its five text fields after an explicit action and preview. Cards contain untrusted text, are validated at import and never rendered as HTML. The clipboard and recipients can retain them. No social server or address book is involved.

## Recovery and boundaries

New saves are opt-in. Older v1 saves are copied only after validating a recognised object. The migration keeps unknown fields and removes the original key only after a successful durable commit. Invalid data is left in place and the app reports temporary mode. Export before changing devices or clearing browser data. Temporary sessions disappear on reload, including when storage has been deliberately switched off. Backups contain the current application data, with no undo or telemetry history.

Review pauses hide history and example previews from ordinary use. The clock, device and backups remain under the owner's control. This is a convenience feature. A person needing urgent help should use appropriate local care. Daytrip is not medical care or emergency response.
