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

- Play app record: app id `4976037734810293699` (draft). Internal testing track `4701637279913920270` holds release
  "1 (0.1.0)" as a DRAFT with the signed bundle from commit `af8ddb5` (API 24+, target SDK 36, two ABIs). Not rolled out,
  nothing sent for review.
- Play declarations saved: privacy policy, ads (yes), sign-in (none), target audience (18 and over only), data safety
  (AdMob rows copied from ChronoChakra plus purchase history), advertising ID (yes, advertising), government, financial,
  health. Store settings: Game > Casual, tags Party games and Word. Listing saved as a draft with icon, feature graphic
  and eight screenshots (`docs/store/shots`).
- Tested on the Galaxy M30s (Android 11) at commit `641036f`: all three games, custom pack, spicy mode, ad timing with
  labelled test ads, feedback mail chooser. Layout bugs found there are fixed and re-checked.
- Bundle signed with `scripts/sign-aab.sh`; `greenlight playscan --aab` found 0 warnings.
- Listing text `listing.json`, Play icon and feature graphic (drawn by `scripts/gen-icon.mjs`, original art,
  fonts Shrikhand and Anton under the SIL Open Font License).

## Not done

- Owner by hand on the phone: tilt direction, sound, vibration.
- Play: content rating (the owner must tick the IARC terms box first), the AI label choice on the listing's Review step
  and its final Save, testers for the internal track, sending for review (only when the owner says go).
- App Store app record (App Store Connect in the shared Chromium needs the Account Holder to sign in), iPhone build on
  EAS (ONE build approved; ask before a second).
- RevenueCat project, the one-time product (about INR 150) in both stores, the public SDK keys in
  `app.json` `extra.revenuecat`. Until then the app hides the remove-ads offer.
- Grant `play-publisher@teejayproject` release access to this app (INFRA.md, "Publishing to Play without a browser").
- After release: add the store links in AdMob, turn on review notification emails in both consoles.
