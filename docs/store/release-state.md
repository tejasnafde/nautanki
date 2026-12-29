# Release state: Nautanki 0.1.0 (versionCode 1)

Updated 2026-12-29. Read this first when you pick the release up again.

## Facts

- Package and bundle id: `app.tn07.nautanki`. Store title: "Nautanki: Desi Party Games".
- Play account: the GlycoCare organisation account (see INFRA.md, "App store developer accounts").
- AdMob (GlycoCare account, publisher `pub-8366452176995091`):
  - Android app `ca-app-pub-8366452176995091~9556134110`, interstitial `ca-app-pub-8366452176995091/3636546840`
  - iPhone app `ca-app-pub-8366452176995091~5936453309`, interstitial `ca-app-pub-8366452176995091/6646899744`
  - unit name `nautanki-interstitial-after-round`; non-personalized ads only; max content rating PG.
- Upload key: Secret Manager `TN07_ANDROID_UPLOAD_KEYSTORES`, key `nautanki`, alias `nautanki-upload`,
  certificate SHA-256 `D9:C2:A9:9C:6C:B9:28:CD:5E:60:45:42:A1:1D:AB:4D:85:BB:F8:46:73:CF:8D:20:DA:59:50:EF:50:16:56:E9`.
- Apple: bundle id `app.tn07.nautanki` registered on team `4GHRM59326`, record `GHY53NY79D` (2026-12-29). No app record yet:
  App Store Connect in the signed-in Chromium asked for a login.
- Privacy policy: `https://tn07.dev/privacy#nautanki` (tejasnafde.github.io PR 59; live once merged).
- Name search: `docs/name-check.md`.

## Done

- Dock build of `de051fd`: typecheck, tests, APK `D:\a\nautanki-de051fd.apk`, bundle `D:\a\nautanki-de051fd.aab`.
- Bundle signed with `scripts/sign-aab.sh`; `greenlight playscan --aab` found 0 warnings (targetSdk 36).
- Listing text `listing.json`, Play icon and feature graphic (drawn by `scripts/gen-icon.mjs`, original art,
  fonts Shrikhand and Anton under the SIL Open Font License).

## Not done

- Nothing has run on a phone. Test on the Galaxy M30s only (a registered AdMob test device; never tap a real ad).
- Play app record: the owner must tick the two declarations and click Create app.
- App Store app record, iPhone build on EAS (ONE build approved; ask before a second).
- RevenueCat project, the one-time product (about INR 150) in both stores, the public SDK keys in
  `app.json` `extra.revenuecat`. Until then the app hides the remove-ads offer.
- Screenshots (from the M30s), content rating, target audience (not children; spicy mode means about 16+),
  data safety (advertising ID and device ids go to Google for ads; purchases; no account), ads declaration: yes.
- Grant `play-publisher@teejayproject` release access to this app (INFRA.md, "Publishing to Play without a browser").
- After release: add the store links in AdMob, turn on review notification emails in both consoles.
- Owner has not yet approved the real ad ids in release builds.
