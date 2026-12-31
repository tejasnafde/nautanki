# Release state: Nautanki 0.1.0 (Android versionCode 3, iPhone build 2)

Updated 2027-01-01. Read this first when you pick the release up again.
Nothing has been sent to store review. That needs the owner's go.

## Facts

- Package and bundle id: `app.tn07.nautanki`. Store title: "Nautanki: Desi Party Games".
- Repo: `tejasnafde/nautanki` (public). Builds run on GitHub Actions only. No EAS builds, no builds on the Mac.
- Play: app id `4976037734810293699`, internal track `4701637279913920270`, organisation account
  (INFRA.md, "App store developer accounts").
- Apple: team `4GHRM59326`, app `6853738403`, bundle id record `GHY53NY79D`, distribution certificate
  `R3KKBS2H3G`, profile "Nautanki App Store" `TSU6P6CHVC`.
- AdMob (publisher `pub-8366452176995091`):
  - Android app `ca-app-pub-8366452176995091~9556134110`, interstitial `ca-app-pub-8366452176995091/3636546840`
  - iPhone app `ca-app-pub-8366452176995091~5936453309`, interstitial `ca-app-pub-8366452176995091/6646899744`
  - non-personalized ads only; max content rating PG.
  - European consent message "Nautanki consent" is published for Android and iPhone (2026-12-30): English, with
    "Do not consent", no IDFA explainer, linked to the privacy page. Nobody has seen it on a device yet.
- Remove ads: product `nautanki_remove_ads` in both stores, RevenueCat entitlement `no_ads`, offering `default`.
  Prices are set (base USD 2.99, India INR 99). The app only ever shows the store's own price string.
- Upload key: Secret Manager `TN07_ANDROID_UPLOAD_KEYSTORES`, key `nautanki`, certificate SHA-256
  `D9:C2:A9:9C:6C:B9:28:CD:5E:60:45:42:A1:1D:AB:4D:85:BB:F8:46:73:CF:8D:20:DA:59:50:EF:50:16:56:E9`.
- Privacy policy: `https://tn07.dev/privacy#nautanki`. The crash and usage section is in tejasnafde.github.io PR 61.

## Done

- **Android bundle.** Commit `ace7472`, run 52602201142: versionCode 3, signed on the Mac with
  `scripts/sign-aab.sh`, `greenlight playscan` 0 warnings, uploaded to the Play internal track.
  Released to internal testers on 2026-12-30 (see "Play internal testing" below). Still current: `main` has only lockfile, docs and screenshot commits
  after `ace7472`, and the telemetry and consent commits (`ef051a2`, `9f52272`) are inside it. No
  versionCode 4 is needed.
- **iPhone build.** Commit `d9cdbeb`, run 52608090071: 0.1.0 build 1 is `VALID` in TestFlight
  (expires 2027-03-29, minimum iOS 16.4). Sent for Apple's external beta review on 2026-12-30 with the
  owner's yes: group "Nautanki testers", one tester, no public link. Approved 2026-12-31; build 1 is in
  external testing. Build 1 has a display fault on iPhone: the tops of the big titles are cut.
- **iPhone build 2.** Commit `a35650d`, run 52935653417 (2026-12-31): 0.1.0 build 2 is `VALID` in
  TestFlight. It has the display fixes below. With the owner's yes it was added to the outside testers'
  group and sent for beta review on 2026-12-31; it is approved and in external testing.
- **iPhone display fixes (2026-12-31).** All in two shared places, checked in simulator pictures only.
  `anton()` and `shri()` in `src/theme.ts`: iOS cuts glyphs at the text box, and takes a short line height
  off the top only, so the display fonts were cut and sat higher than on Android. `Pop` in `src/ui.tsx`:
  the shadow copy is laid out in a moved box, not placed by its own offsets.
- **Telemetry.** Firebase Analytics and Crashlytics with a typed event list, error boundaries (root and one
  per game), consent gating in the EEA, UK and Switzerland (`WAIT_FOR_CONSENT` in `src/telemetry.ts`).
- **Play.** Declarations, data safety (with crash logs), store settings, product and prices. Listing saved
  as a draft on 2026-12-30 with all required fields: name, short and full description, icon, feature
  graphic and 8 phone screenshots (order: home, 10 but, play, peek, reveal, decks, results, talk; home,
  decks, play and results are the versionCode 3 retakes). The dashboard shows 10 of 11 setup tasks done;
  the one left is the content rating.
- **Play internal testing.** Release "3 (0.1.0)" is live for internal testers since 2026-12-30, with the
  owner's yes. Only the tester list "Core" is ticked. Join link:
  https://play.google.com/apps/internaltest/4701637279913920270 . This build shows REAL ads: never tap one.
  The owner's account is a Play licence tester, so a purchase there is a free test order. Until the app is
  reviewed, testers see the name "app.tn07.nautanki (unreviewed)". No other track has a release, and
  nothing was sent for review.
- **Play product.** `nautanki_remove_ads` has one purchase option, `lifetime`, and it is ACTIVE in 174
  countries (INR 99.00, USD 2.99, GBP 2.99, EUR 2.99, CAD 3.99, AUD 4.99, AED 12.99, JPY 540).
- **App Store.** Name, subtitle, description, keywords, promotional text, support URL, privacy URL, category
  Games, age rating answers (17+), review contact and notes, app price schedule, purchase name, description
  and prices. App Privacy answers are saved but not published.
- **Apple agreements.** The Paid Apps Agreement, bank account and tax form are active since 2026-12-25
  (INFRA.md, Radix iOS section). They do not block the purchase.
- **GitHub `release` environment.** `can_admins_bypass` is false (set and read back 2026-12-30), `main`
  only, one required reviewer. Six iOS secrets, unchanged.
- **Checked on the Galaxy M30s (Android 11), test-ads APK of versionCode 3, 2026-12-30.** All three games,
  custom pack (kept across a crash), spicy mode (18+ sheet, no ad after a spicy round), a test ad after
  the second round on the way out of results, store price on the remove-ads screen. Analytics: 43 uploads
  accepted, events hold counts and fixed labels only, no typed text. Crash test: the test crash shows in
  the Crashlytics console (1 crash, 1 user).
- **Review prompt.** `review_prompt_asked` fired once, on leaving results after the third finished round,
  with no ad on that exit and spicy mode off. That matches `reviewDue` in `src/logic.ts`. No change.

## Not checked

- Analytics events in the Firebase console (the events report had not reached 30 Dec yet).
- The consent form on a device. The build has no debug location.
- A purchase and a restore, on either platform. A sideloaded build can show the price but not buy: it
  needs an install from the Play internal track by a licence tester. The owner is one (list "Radix
  internal").
- Anything on a real iPhone. The iPhone build has only been compiled, signed and accepted by Apple.
  The iPad check (`docs/ipad-hand-check.md`) covers iPhone-size mode only; vibration and iPhone screen
  sizes stay untested.

## Missing before a review could be sent

Play:

- Content rating (IARC): the owner, by hand.
- The listing's Review step has "Label assets as created or edited using AI" selected, but no single
  asset is labelled. The icon and feature graphic are drawn by `scripts/gen-icon.mjs`. Whether to label
  them is the owner's declaration.
- "Send for review" on Publishing overview: the owner's go.

App Store:

- Screenshots: seven uploaded as a draft on 2027-01-01 to the 6.9 inch iPhone set, all `COMPLETE`
  (order: home, 10 but, Forehead card sideways, pass, reveal, decks, talk). The files are in
  `docs/store/shots-ios/`. They are made on GitHub by `.github/workflows/screenshots-ios.yml` (see
  `docs/store/screenshots-ios.md`), from a build with no ads and no consent form. Not submitted.
- The purchase's review screenshot. `nautanki_remove_ads` is `MISSING_METADATA` until it has one. The
  workflow makes it (`9-noads.png`, with the simulator store's own price); the file is
  `docs/store/shots-ios/9-noads.png`, not uploaded yet.
- No build is attached to version 0.1.0. Attach build 2, not build 1.
- App Privacy: Publish.
- Korea: no GRAC classification number. Only needed if the game is sold in Korea; otherwise remove
  Korea from availability.

Other:

- Owner by hand: merging the privacy PR, the go for review.
- RevenueCat Play credentials were uploaded 2026-12-29 23:30 IST and can take 36 hours to validate.
- Later: crash alert relay, store links in AdMob after release, review notification emails,
  `play-publisher@teejayproject` release access.

## Building (proven 2026-12-30, copy this for the next app)

Both workflows are `workflow_dispatch` only, `permissions: contents: read`, every action pinned to a commit SHA.

**Android** (`.github/workflows/build-android.yml`): builds an APK with `APP_TEST_TOOLS=1` (Google test ad
units plus a test crash row in Settings) and a store bundle with the real units. The bundle comes out signed
with a debug key; download it and sign it on the Mac with `scripts/sign-aab.sh`. The upload key never leaves
the Mac.

**iPhone** (`.github/workflows/build-ios.yml`): two jobs.

1. `compile` has no secrets except the Firebase config. It runs `expo prebuild`, `pod install` and an
   unsigned `xcodebuild archive` (`CODE_SIGNING_ALLOWED=NO`), and uploads the `.app` as an artifact.
2. `sign` runs only with `upload=true` on `main`, in the `release` environment, so the owner approves each
   run. It checks out no repo code: it downloads the artifact, imports the certificate into a temporary
   keychain, signs the frameworks and then the app with entitlements read from the profile, zips the ipa and
   uploads it with `xcrun altool`. An `always()` step deletes the keychain and key files.

What a copy needs:

- A `release` environment limited to `main` with a required reviewer, created and read back BEFORE any
  secret is added. Environment secrets: `IOS_DIST_P12_B64`, `IOS_DIST_P12_PASSWORD`, `IOS_PROFILE_B64`,
  `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (App Manager key, not Admin). Repository secrets:
  `GOOGLE_SERVICES_JSON_B64`, `GOOGLE_SERVICE_INFO_PLIST_B64`.
- Its own App Store provisioning profile for its bundle id, made with the shared distribution certificate.
- `react-native-purchases` pinned to `11.1.1`. The 12.x line needs a `PurchasesHybridCommon` pod that is not
  on CocoaPods trunk, so `pod install` fails.
- `expo-build-properties` with `ios.useFrameworks: 'dynamic'` and `forceStaticLinking: ['RNGoogleMobileAds']`,
  which Firebase and AdMob need together.
- Runner `macos-26-intel`. The arm64 macOS runners had no capacity and jobs were never picked up.
- `set -o pipefail` before `pod install | tail`, or a failed install looks like a pass.
- A failed `pod install` with "Could not resolve host" is the runner's network: re-run the failed job.
- `ios.config.usesNonExemptEncryption: false` in `app.json`, so Apple asks no export question per build.
- The upload warns that from April 2027 Apple wants the iOS 27 SDK. Move the runner image before then.
- The iPhone workflow sets no `APP_TEST_TOOLS`, so a TestFlight build shows REAL ads. Never tap one.

## For the next build

- Forehead results with no card answered said "No cards played" and "The round ended before the first
  card", also when a card had been on screen for the whole round. Words corrected on `main` on 2026-12-31
  (both platforms); not in Android versionCode 3 or iPhone build 2.
- To check by hand on an iPhone: on first run, dismiss the tip on Home, then tap the Forehead card. In the
  simulator, driven by Maestro, that tap left the card pressed and opened nothing, twice. In later launches
  the same tap worked. Not known whether a finger does the same.
