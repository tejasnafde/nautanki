# Hand check on the iPad (TestFlight build)

Nautanki is an iPhone app. On an iPad it runs in iPhone-size mode (a phone-shaped window, 1x or 2x).
There is no iPhone to test on, so this list is the only real-device check on Apple hardware.

Install: open TestFlight on the iPad, sign in with an Apple ID that is an internal tester, install Nautanki.

1. **Opens.** The home screen shows the wordmark, three game cards and no error screen.
2. **Layout.** Nothing is cut off or overlapping on Home, Forehead decks, Settings and the remove-ads screen.
   Tap 2x and check again.
3. **Tilt (Forehead).** Pick a deck, start, hold the iPad sideways against your forehead. Tilt down counts a
   correct card, tilt up passes. If tilt is reversed or dead, note which way. Tapping the right or left edge
   must also work.
4. **Sound.** With the mute switch off and volume up, you hear the countdown, correct, pass and time-up sounds.
5. **Results stay sideways** after a Forehead round, and Home returns upright.
6. **10 but and Imposter.** One spin with a line shown; one Imposter game through peek, talk, vote and reveal.
7. **Text size.** In iPad Settings, Display, Text Size, set the largest size and reopen the app. Report any
   text that is cut off.
8. **Purchase.** Settings, Remove ads forever. The button shows a price from the App Store (not a blank, not
   "Can't reach the store"). Buy with a sandbox tester account. Ads must stop.
9. **Restore.** Delete the app, install it again, tap "Restore a purchase". The purchase must come back.
10. **Feedback email.** Settings, Send feedback and Report a problem each open a mail draft to review@tn07.dev.
    The problem report lists app version, system version and device model. With no mail account, a Copy
    button must appear instead.
11. **Ads.** After the second finished round, leaving the results shows one full-screen ad. Never tap it.
    In a TestFlight build this is a real ad unit, so close it with the X only.

## Not testable on an iPad

- **Vibration.** iPads have no vibration motor. Vibration on iPhone is untested on a device.
- **iPhone screen sizes.** Small phones (iPhone SE), the notch and the Dynamic Island are untested on a device.
- **Holding a phone on the forehead.** The iPad is heavier and its sensor sits differently; tilt angles on
  an iPhone may feel different.
