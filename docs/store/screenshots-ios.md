# iPhone store screenshots on GitHub

`.github/workflows/screenshots-ios.yml` builds the app for the iPhone simulator on a GitHub macOS runner,
drives it with Maestro and saves App Store pictures. No signing, no Apple secrets, no simulator on the Mac.
Start it by hand:

    gh workflow run screenshots-ios.yml --ref main -f runner=macos-26-intel
    gh workflow run screenshots-ios.yml --ref main -f runner=macos-26-intel -f app_run=<run id>

The second form skips the build and reuses the `ios-simulator-app` artifact of an earlier run (kept 7 days).
Use it when only the flow files changed. The app must be rebuilt when app code changed.

## What comes out

Artifact `ios-screenshots`:

- `shots/`: the pictures the flows asked for with `takeScreenshot`. 1320 x 2868, the size App Store Connect
  takes for the 6.9 inch iPhone (slot `APP_IPHONE_67`), no dynamic island drawn. Pictures named `-land-`
  are turned to 2868 x 1320.
- `timeline/`: a plain simulator picture every 20 seconds (5 in the Forehead flow), taken beside Maestro.
  They show the dynamic island and sideways screens are upright. They are the record when a flow stalls.
- `maestro-debug/`: Maestro's log, and a picture and the screen tree at each failed step.

Look at every picture at full size before using it: cut letters, a shadow out of place, an ad, the consent
form, a debug row, a name or an email. `9-noads.png` shows the simulator store's price; it is for the
purchase's review screenshot only, never for the store set.

## What the screenshot build is

`APP_SHOTS=1` at build time sets `extra.shots` in `app.config.js`. With it the app starts no ads, shows no
consent form and sends no JS telemetry. Only this workflow sets it; `build-ios.yml` and the Android bundle
never do, and there are no launch arguments or test-only routes. The status bar is set with
`simctl status_bar` (9:41, full signal, full battery).

Known gap: the Firebase plist is in the build, so native Firebase Analytics still starts in the simulator.

## Lessons paid for (December 2026)

- **Runner.** `macos-26` (arm) stayed queued; `macos-26-intel` works but is slow: build about 37 minutes,
  simulator boot 8, Maestro driver start 4, each Maestro command 5 to 60 seconds.
- **Build.** Own architecture only (`ARCHS="$(uname -m)"`), capped jobs, and the simulator booted only in
  the second job. An earlier single job lost the runner after 85 minutes with no log.
- **Start the app with `simctl launch`, not Maestro's `launchApp`.** Under `launchApp clearState` the app
  took 5 minutes to draw.
- **`MAESTRO_DRIVER_STARTUP_TIMEOUT: "900000"`.** The default failed with "iOS driver not ready in time".
- **Several short flows, not one long one.** One stall then costs one flow. The loop runs
  `.maestro/shots-*.yaml` in name order and relaunches the app before each.
- **Wait before every tap on a new screen** (`extendedWaitUntil`, 2 minutes). A tap looks for its element
  for 17 seconds only, and one look at the screen can take longer than that on this runner.
- **Maestro 2.14 saves `takeScreenshot` pictures inside the debug output**, not the working folder. The
  workflow copies them to `shots/`.
- **Sideways screens.** Once the screen has turned, Maestro found no element by text. It can still take
  pictures and tap points, so the Forehead flow does that blind and the good pictures are picked by eye.
- **A turned picture keeps its old rotation tag.** `sips -r 270` turns the pixels, but the PNG still
  says "rotate me" (eXIf and XMP text chunks). App Store Connect obeys it and shows the picture upright
  again, sideways content and all. `scripts/png-strip-meta.py` drops those chunks; the workflow runs it
  after `sips`. Found by hand on 2027-01-01; the workflow step is untested until the next run.
- **"Re-run failed jobs" uses the old workflow file.** After a fix, start a new run with `app_run`.
- **Fonts.** Check display fonts at full size on iPhone. iOS cuts glyphs at the text box and places a
  tight line higher than Android does (`src/theme.ts`, `anton` and `shri`).

## Copying this to another app

1. Copy `.github/workflows/screenshots-ios.yml` and `.maestro/shots-*.yaml`.
2. In the workflow set `APP_ID` (the scheme and workspace are found by themselves) and the Firebase plist
   secret name if the app has one.
3. Give the app a build-time flag like `APP_SHOTS` that turns off ads, the consent form and telemetry, and
   make sure the release workflows never set it.
4. Rewrite the flows for the app's screens. Give buttons without text an `accessibilityLabel`; Maestro
   finds elements by that or by their text, as a whole-string regex.
5. Keep the action pins, `permissions: contents: read` plus `actions: read`, and the Maestro version with
   its checksum. Logs and artifacts are public: print no secret and upload no config file.
6. Run it, read every picture, then upload by hand or with the App Store Connect API as drafts.
