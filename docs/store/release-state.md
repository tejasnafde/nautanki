# Release state: Nautanki 0.1.0 (Android versionCode 3, iPhone build 1)

Updated 2026-12-30. Read this first when you pick the release up again.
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
  `scripts/sign-aab.sh`, `greenlight playscan` 0 warnings, uploaded to the Play internal track as a DRAFT
  release "3 (0.1.0)". Not rolled out.
- **iPhone build.** Commit `d9cdbeb`, run 52608090071: 0.1.0 build 1 is `VALID` in TestFlight
  (ready for internal testing, expires 2027-03-29, minimum iOS 16.4). No tester group exists yet.
- **Telemetry.** Firebase Analytics and Crashlytics with a typed event list, error boundaries (root and one
  per game), consent gating in the EEA, UK and Switzerland (`WAIT_FOR_CONSENT` in `src/telemetry.ts`).
- **Play.** Declarations, data safety (with crash logs), store settings, listing draft with the new
  description and feature graphic, product and prices.
- **App Store.** Subtitle, description, age rating, price schedule for the purchase. App Privacy answers
  are saved but not published.
- **Checked on the Galaxy M30s (Android 11).** All three games, custom pack, spicy mode, ad timing with test
  ads and the feedback mail chooser at `641036f`; layout and the store price through RevenueCat on the
  versionCode 2 build.

## Not checked on a device

- The telemetry build on Android: analytics events, one test crash, the consent form.
- A purchase and a restore, on either platform.
- Anything on a real iPhone. The iPhone build has only been compiled, signed and accepted by Apple.
  The iPad check (`docs/ipad-hand-check.md`) covers iPhone-size mode only; vibration and iPhone screen
  sizes stay untested.

## Not done

- M30s: install the test-ads APK, check events and a test crash, retake the decks screenshot, then upload
  the changed screenshots to Play and do the listing's final Save with the AI label.
- TestFlight: an internal tester group with the owner's user, then the iPad check.
- Apple: iPhone screenshots, the purchase's review screenshot (it is `MISSING_METADATA` until then),
  publish App Privacy, attach build 1 to the version.
- Owner by hand: Play content rating, merging the privacy PR, the go for review.
- RevenueCat Play credentials were uploaded 2026-12-29 23:30 IST and can take 36 hours to validate. A real
  purchase test needs an internal testing rollout and a tester.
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
