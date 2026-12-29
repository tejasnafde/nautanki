import { Anton_400Regular } from '@expo-google-fonts/anton';
import { BricolageGrotesque_600SemiBold, BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Shrikhand_400Regular } from '@expo-google-fonts/shrikhand';
import { useFonts } from 'expo-font';
import { useKeepAwake } from 'expo-keep-awake';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { BackHandler, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Count, Decks, Play, Ready, Results } from './screens/Forehead';
import { PackEditor } from './screens/Pack';
import { Home, NoAds, Settings } from './screens/Home';
import { Pass, Reveal, Setup, Talk, Vote } from './screens/Imposter';
import { TenBut } from './screens/TenBut';
import { initAds } from './ads';
import { ErrorBoundary } from './ErrorBoundary';
import { track } from './events';
import { initPurchases } from './purchases';
import { BACK_TO, LANDSCAPE, useApp, type Route } from './store';
import { initTelemetry } from './telemetry';
import { C } from './theme';

const SCREENS: Record<Route, React.ComponentType> = {
  home: Home, settings: Settings, noads: NoAds,
  'fh-decks': Decks, pack: PackEditor, 'fh-ready': Ready, 'fh-count': Count, 'fh-play': Play, 'fh-results': Results,
  tb: TenBut,
  'im-setup': Setup, 'im-pass': Pass, 'im-talk': Talk, 'im-vote': Vote, 'im-reveal': Reveal,
};

// Before anything draws, so an error on the first screen is recorded too.
initTelemetry();
track('app_open');
track('screen_view', { screen: useApp.getState().route });

/** Each game has its own error boundary, and so do the menus: the key below makes a new one for each. */
const gameOf = (r: Route) => (r === 'pack' || r.startsWith('fh-') ? 'forehead' : r.startsWith('im-') ? 'imposter' : r === 'tb' ? 'tenbut' : 'menu');
const openScreen = () => useApp.getState().route;
const goHome = () => useApp.getState().go('home');

export default function App() {
  return <ErrorBoundary screen={openScreen} onHome={goHome}><Main /></ErrorBoundary>;
}

function Main() {
  const [loaded] = useFonts({ Anton_400Regular, Shrikhand_400Regular, BricolageGrotesque_600SemiBold, BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold });
  const route = useApp((s) => s.route);
  const nonce = useApp((s) => s.nonce);
  const land = LANDSCAPE.includes(route);
  // A party phone lies on a table between turns: never let it sleep while the app is open.
  useKeepAwake();

  useEffect(() => {
    const lock = land ? ScreenOrientation.OrientationLock.LANDSCAPE : ScreenOrientation.OrientationLock.PORTRAIT_UP;
    void ScreenOrientation.lockAsync(lock).catch(() => {});
  }, [land]);

  useEffect(() => { void initAds(); void initPurchases(); }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const s = useApp.getState(), to = BACK_TO[s.route];
      if (!to) return false;
      s.go(to);
      return true;
    });
    return () => sub.remove();
  }, []);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.ink }} />;
  const Current = SCREENS[route];
  return (
    <SafeAreaProvider>
      <StatusBar style="light" hidden={land} />
      <View style={{ flex: 1, backgroundColor: C.ink }}>
        <ErrorBoundary key={gameOf(route)} screen={openScreen} onHome={goHome}>
          <Current key={`${route}-${nonce}`} />
        </ErrorBoundary>
      </View>
    </SafeAreaProvider>
  );
}
