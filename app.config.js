const { existsSync } = require('node:fs');
const { join } = require('node:path');

// Firebase config files are not in git. Without them telemetry is off and the plugins that need them are
// left out, so the build still works. Put in the file of the platform you build before prebuild.
const android = existsSync(join(__dirname, 'google-services.json'));
const ios = existsSync(join(__dirname, 'GoogleService-Info.plist'));
const firebase = android || ios;
const SHOTS = process.env.APP_SHOTS === '1';

const PLUGINS = [
  // Firebase's native code is always linked, so these two apply with or without the config files.
  // Firebase 13 for iPhone needs dynamic frameworks. The AdMob SDK is a static binary, so its pod stays static.
  ['expo-build-properties', { ios: { useFrameworks: 'dynamic', forceStaticLinking: ['RNGoogleMobileAds'] } }],
  ['@react-native-firebase/analytics', { ios: { withoutAdIdSupport: true } }],
  ...(firebase ? ['@react-native-firebase/app', '@react-native-firebase/crashlytics'] : []),
];

// The Mac has no node_modules, so the EAS CLI cannot resolve config plugins here.
// NAUTANKI_NO_PLUGINS=1 is set only for the CLI on this Mac; the build server and dock see every plugin.
module.exports = ({ config }) => ({
  ...config,
  plugins: process.env.NAUTANKI_NO_PLUGINS ? [] : [...(config.plugins ?? []), ...PLUGINS],
  android: { ...config.android, ...(android ? { googleServicesFile: './google-services.json' } : {}) },
  ios: { ...config.ios, ...(ios ? { googleServicesFile: './GoogleService-Info.plist' } : {}) },
  // APP_TEST_TOOLS=1 adds the test crash row to a build that is not for release. Never set it for a store build.
  // APP_SHOTS=1 is for the simulator screenshot build only: no ads, no consent form, no telemetry.
  extra: { ...config.extra, firebase: firebase && !SHOTS, testTools: process.env.APP_TEST_TOOLS === '1', shots: SHOTS },
});
