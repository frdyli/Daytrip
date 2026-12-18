# Daytrip on iPad and iPhone

## Install the web edition

Open [Daytrip](https://frdyli.github.io/Daytrip/) online in Safari. Use Share → Add to Home Screen. Start the installed copy online, verify that it opens offline and opt into saving in Settings before keeping real notes. Use the installed copy consistently. Browser tabs, the installed app and another device can have separate storage. An encrypted backup allows a manual transfer.

In Journal, open the book and tap the text area for typing or the system’s Scribble input when supported. Tap Pen to draw. Stroke data is a series of normalized positions and pressures. A pen, finger and mouse use the same Pointer Events path. The app also has photo selection, optional voice clips, draggable stickers, date links, undo and redo. There is no native PencilKit or handwriting recognition engine. Check palm rejection, scrolling, memory, orientation changes and playback on actual iPads.

## Generate the native prototype

Use Node 24 and a Mac with the [Capacitor iOS toolchain](https://capacitorjs.com/docs/ios). Review the app identifier with the signing team. From the repo root, run

```sh
npm ci --ignore-scripts
npm test
cd native
npm ci --ignore-scripts
npm run prepareios
npx cap open ios
```

The generator adds a Swift Package Manager project when absent, syncs the local web bundle, registers the [custom bridge](https://capacitorjs.com/docs/ios/custom-code), sets purpose strings and adds a HealthKit entitlement to the application target. Re-run it after a web build. Make changes in the tracked Swift files, outside the generated folder. The generator replaces only its marked bridge in the app delegate. Preserve signing and widget target changes in version control before a team release. The current generated project is disposable and ignored.

The development workflow checks that generation works twice and parses the Swift bridge and widget source. It does not link against Apple frameworks, sign a build or run on iOS. The web site has no Apple Health bridge.

## Device validation

1. In Signing & Capabilities, confirm the HealthKit capability for the application team, entitlement and bundle ID. Review [configuration](https://developer.apple.com/documentation/xcode/configuring-healthkit-access) and [authorization](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data). Confirm the controller loads in the installed build and no sensitive data reaches debug logs.
2. Settings → Apple Health & reminders only appears on iOS in the shell. Request one data type on an explicit tap. A preview reads up to 100 sleep samples or workouts ending on the selected day, excludes awake and in-bed segments and lets the user select individual records. An empty result can also mean access is unavailable. Check overlapping sources and permissions revoked between actions. Each import retains a UUID to avoid importing that sample twice. Nothing reads weight, steps, activity energy or nutrition.
3. A user-entered sleep interval has its own review and write action. Confirm the time range, request write access only for sleep and verify with the Health app. Test time zones, daylight-saving transitions and repeated submissions. Apple records and copies in Daytrip have independent lifecycles. No automatic reconciliation or background delivery.
4. Reminders require a separate opt-in and a time. They show a generic phrase. Test disabling, changing the time, erasing local records and permission denial. The native app still needs the same controls as the PWA when all permissions are denied.
5. Add a Widget Extension target for iOS 17 or later. Replace its template entry point with [DaytripWidget.swift](../native/DaytripWidget.swift), assign extension membership only, configure a unique identifier and sign it. The widget presents the weekday and opens Daytrip. No shared health data or app group is needed.
6. Test install, update, storage retention, camera choice, audio interruption, offline label reading in WKWebView, accessibility and multitasking on device. Evaluate a dedicated protected database with a Keychain-backed key. Exclude sensitive data from iCloud backup and verify the exclusion by a restore test before enabling HealthKit in any distributed build. Do not assume WebKit defaults are sufficient.

## Release review checklist

Use the current [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) before submission. This prototype has no App Store approval.

| Review topic | Required follow-up |
| --- | --- |
| 1.4.1 · physical harm | Keep wellness positioning, sources, assumptions, reviewable estimates and limitations explicit. Do not claim diagnostic, treatment or measurement accuracy. Include sample walkthroughs using synthetic data. |
| 5.1.1 and 5.1.3 · privacy and health | Minimize types and permissions, document each read and write, check backups and logs, avoid advertising and third-party reuse, and verify that incorrect records cannot be silently written. Publish an accessible privacy policy, deletion procedure and support contact. |
| App privacy and SDKs | Inventory actual on-device processing, network requests, third-party SDK behaviour, required-reason APIs, manifests and encryption declarations. Complete App Store Connect answers from the final signed build. |
| 4.2 · minimum functionality | Demonstrate real offline use, Pencil input, meaningful native tools and the widget in review notes. Test without permissions or network. A shell alone does not establish acceptance. |
| 1.2 · user content | Sharing currently uses individual cards through a user-selected channel. A public community requires a separate design for moderation, reporting, blocking, abuse handling, privacy and contact. |
| Operations | Arrange TestFlight device coverage, review the age rating, provide screenshots and sample review steps, check signing and entitlements, and validate the privacy notice against the release binary. |
