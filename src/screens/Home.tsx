import React, { useEffect, useRef, useState } from 'react';
import { Animated, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { BRAND } from '../brand';
import { track } from '../events';
import { buzz, sfx } from '../fx';
import { useApp, type Route } from '../store';
import { BACK, C, F } from '../theme';
import { buyNoAds, restoreNoAds } from '../purchases';
import { openMail } from '../report';
import { TEST_TOOLS, testCrash } from '../telemetry';
import { Btn, Header, Icon, IconBtn, Pop, Rays, RaysFull, Rise, Screen, Seg, SpicyBadge, Toggle, useEnter, useK, mix } from '../ui';
import * as Clipboard from 'expo-clipboard';
import * as StoreReview from 'expo-store-review';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adChoicesNeeded, showAdChoices } from '../ads';

/** Loops 0 to 1 and back with a pause: the small movements in the card art. */
function useNod(period: number) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(period * 0.55),
      Animated.timing(v, { toValue: 1, duration: period * 0.12, easing: BACK, useNativeDriver: true }),
      Animated.delay(period * 0.18),
      Animated.timing(v, { toValue: 0, duration: period * 0.15, easing: BACK, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, period]);
  return v;
}

function Card({ i, to, bg, fg, rot, meta, sub, title, art, rays }: { i: number; to: Route; bg: string; fg: string; rot: string; meta: string; sub: string; title: React.ReactNode; art?: React.ReactNode; rays?: boolean }) {
  const go = useApp((s) => s.go);
  const k = useK();
  return (
    <Rise i={i} style={{ flex: 1, minHeight: 178 * k }}>
      <Pressable accessibilityRole="button" onPress={() => { sfx('tap'); buzz('medium'); go(to); }}
        style={({ pressed }) => ({ flex: 1, borderRadius: 28, backgroundColor: bg, borderWidth: 3, borderColor: C.black, boxShadow: pressed ? '2px 3px 0px #000000' : '6px 7px 0px #000000', transform: [{ rotate: rot }, { translateX: pressed ? 3 : 0 }, { translateY: pressed ? 4 : 0 }, { scale: pressed ? 0.97 : 1 }] })}>
        <View style={{ flex: 1, borderRadius: 25, overflow: 'hidden', paddingHorizontal: 18, paddingTop: 12, paddingBottom: 16 }}>
          {rays ? <Rays size={300} style={{ right: -90, top: -110 }} /> : null}
          {art}
          <View style={{ alignSelf: 'flex-start', marginLeft: -2, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: C.ink }}>
            <Text style={{ fontFamily: F.b7, fontSize: 12, color: C.cream }}>{meta}</Text>
          </View>
          <View style={{ flex: 1 }} />
          {title}
          <Text style={{ fontFamily: F.b7, fontSize: 14.5 * k, lineHeight: 18 * k, color: fg, maxWidth: 215 * k, marginTop: 4 }}>{sub}</Text>
        </View>
      </Pressable>
    </Rise>
  );
}

export function Home() {
  const go = useApp((s) => s.go);
  const firstRun = useApp((s) => s.settings.firstRun);
  const spicy = useApp((s) => s.settings.spicy);
  const save = useApp((s) => s.save);
  const k = useK();
  const nod = useNod(2600), peek = useNod(3400);
  const name = { fontFamily: F.anton, textTransform: 'uppercase' as const };
  return (
    <Screen>
      <Rise style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <View style={{ alignSelf: 'flex-start', transform: [{ rotate: '-3deg' }] }}>
            <Pop fit text={BRAND.name} shadow={C.pink} d={4} style={{ fontFamily: F.shri, fontSize: 52 * k, lineHeight: 64 * k, color: C.gold }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <Text style={{ fontFamily: F.b7, fontSize: 15, color: C.mute }}>Party games on one phone</Text>
            {spicy ? <SpicyBadge /> : null}
          </View>
        </View>
        <IconBtn name="set" label="Settings" bg={C.ink2} onPress={() => go('settings')} />
      </Rise>

      {/* Cards share the height; on a short phone they keep their floor and the list scrolls. */}
      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1, marginTop: 8, marginHorizontal: -8 }} contentContainerStyle={{ flexGrow: 1, gap: 16, paddingTop: 8, paddingBottom: 10, paddingHorizontal: 8 }}>
        <Card i={1} to="fh-decks" bg={C.gold} fg={C.ink} rot="-1.6deg" rays meta="2+ players · sideways" sub="Phone on your forehead. Friends give clues, you guess."
          title={<Text style={[name, { fontSize: 54 * k, lineHeight: 58 * k, color: C.ink }]}>Forehead</Text>}
          art={<Animated.View style={{ position: 'absolute', right: 22, top: '22%', width: 62, height: 104, borderRadius: 14, borderWidth: 5, borderColor: C.ink, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center', gap: 7, transform: [{ rotate: nod.interpolate({ inputRange: [0, 1], outputRange: ['14deg', '34deg'] }) }] }}>
            <View style={{ width: 32, height: 7, borderRadius: 4, backgroundColor: C.ink }} /><View style={{ width: 32, height: 7, borderRadius: 4, backgroundColor: C.ink }} />
          </Animated.View>} />
        <Card i={2} to="tb" bg={C.pink} fg={C.white} rot="1.3deg" meta="Any group" sub="Spin a number, then argue."
          title={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[name, { fontSize: 40 * k, lineHeight: 46 * k, color: C.white }]}>He's a</Text>
            <View style={{ transform: [{ rotate: '-7deg' }], marginTop: -8 * k }}><Pop text="10" shadow={C.ink} d={4} style={{ fontFamily: F.shri, fontSize: 58 * k, lineHeight: 64 * k, color: C.gold }} /></View>
            <Text style={[name, { fontSize: 40 * k, lineHeight: 46 * k, color: C.white }]}>but...</Text>
          </View>} />
        <Card i={3} to="im-setup" bg={C.blue} fg={C.white} rot="-0.9deg" meta="3 to 10 players" sub="Everyone knows the word except one of you."
          title={<Text style={[name, { fontSize: 54 * k, lineHeight: 58 * k, color: C.white }]}>Imposter</Text>}
          art={<View style={{ position: 'absolute', right: 16, top: 12, flexDirection: 'row', gap: 7 }}>
            {[0, 1, 2, 3].map((n) => n === 2
              ? <Animated.View key={n} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.red, borderWidth: 3, borderColor: C.ink, flexDirection: 'row', gap: 4, justifyContent: 'center', paddingTop: 7, transform: [{ translateY: peek.interpolate({ inputRange: [0, 1], outputRange: [0, -9] }) }] }}>
                  <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.ink }} /><View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.ink }} />
                </Animated.View>
              : <View key={n} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink }} />)}
          </View>} />
      </ScrollView>

      {firstRun ? (
        <Rise i={4} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingLeft: 16, paddingRight: 4, paddingVertical: 6, borderRadius: 18, backgroundColor: C.ink2 }}>
          <Text style={{ flex: 1, fontFamily: F.b6, fontSize: 14, lineHeight: 18, color: C.cream }}><Text style={{ color: C.gold, fontFamily: F.b8 }}>First time? </Text>Start with Forehead, it is the easiest to pick up.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" hitSlop={8} onPress={() => save({ firstRun: false })} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name="x" size={18} /></Pressable>
        </Rise>
      ) : null}
    </Screen>
  );
}

/** The 18+ confirmation for spicy mode. Says what it adds and that ads stop while it is on. */
function Sheet18({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  const v = useEnter(450);
  const ins = useSafeAreaInsets();
  return (
    <Animated.View style={{ padding: 22, paddingBottom: 18 + ins.bottom, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: C.red, transform: [{ translateY: mix(v, 400, 0) }] }}>
      <Text style={{ fontFamily: F.anton, fontSize: 54, color: C.ink, textTransform: 'uppercase' }}>Spicy mode</Text>
      <Text style={{ fontFamily: F.b7, fontSize: 16, lineHeight: 22, color: C.ink, marginTop: 8, marginBottom: 18 }}>For adults only. It adds the After dark deck and cheekier "but" lines. They are suggestive, not explicit. No ads are shown while it is on, and a badge shows that it is on.</Text>
      <Btn label="I am 18 or older. Turn it on" bg={C.ink} fg={C.cream} size={21} onPress={onYes} />
      <Pressable accessibilityRole="button" onPress={onNo} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
        <Text style={{ fontFamily: F.b8, fontSize: 15, color: C.ink, textDecorationLine: 'underline' }}>Keep it family-friendly</Text>
      </Pressable>
    </Animated.View>
  );
}

/** Pay once, no ads for life. Reached from Settings and a quiet link on results; never a pop-up. */
export function NoAds() {
  const go = useApp((s) => s.go);
  const price = useApp((s) => s.price);
  const owned = useApp((s) => s.settings.noAds);
  const k = useK();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => track('noads_viewed'), []);
  const run = (fn: () => Promise<boolean>, fail: string) => {
    setBusy(true); setNote('');
    void fn().then((ok) => { setBusy(false); if (!ok) setNote(fail); });
  };
  return (
    <Screen bg={C.gold} style={{ alignItems: 'center' }}>
      <RaysFull />
      <View style={{ alignSelf: 'stretch' }}><IconBtn name="back" label="Back" color={C.ink} onPress={() => go('settings')} /></View>
      <Rise><Text style={{ fontFamily: F.anton, fontSize: 104 * k, lineHeight: 106 * k, color: C.ink, textTransform: 'uppercase', textAlign: 'center', marginTop: 24 }}>No more{'\n'}ads</Text></Rise>
      <Rise i={1}><Text style={{ fontFamily: F.b7, fontSize: 17, lineHeight: 24, color: C.ink, textAlign: 'center', marginTop: 12 }}>{owned ? 'The ads are gone for good. Thank you.' : 'Pay once and the ads are gone for good. Nothing else changes, every game is already free.'}</Text></Rise>
      <View style={{ flex: 1 }} />
      {note ? <Text style={{ fontFamily: F.b7, fontSize: 14, color: C.ink, marginBottom: 10, textAlign: 'center' }}>{note}</Text> : null}
      {owned ? <View style={{ alignSelf: 'stretch' }}><Btn label="Back to the games" bg={C.ink} fg={C.gold} onPress={() => go('home')} /></View> : (
        <Rise i={2} style={{ alignSelf: 'stretch' }}>
          <Btn label={price ? `Remove ads · ${price}` : "Can't reach the store"} disabled={busy || !price} bg={C.ink} fg={C.gold} onPress={() => run(buyNoAds, 'Nothing was charged.')} />
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => run(restoreNoAds, 'No earlier purchase found on this account.')} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
            <Text style={{ fontFamily: F.b8, fontSize: 15, color: C.ink, textDecorationLine: 'underline' }}>Restore a purchase</Text>
          </Pressable>
        </Rise>
      )}
    </Screen>
  );
}

/** The store page for this app, from playStoreUrl or appStoreUrl in app.json. Null hides the row. */
const STORE_URL = StoreReview.storeUrl();

export function Settings() {
  const go = useApp((s) => s.go);
  const settings = useApp((s) => s.settings);
  const save = useApp((s) => s.save);
  const [noMail, setNoMail] = useState(false);
  const [copied, setCopied] = useState(false);
  const [adChoices, setAdChoices] = useState(false);
  useEffect(() => { void adChoicesNeeded().then(setAdChoices); }, []);
  const [ask18, setAsk18] = useState(false);
  const price = useApp((s) => s.price);
  const flip = (setting: 'sound' | 'buzz' | 'spicy') => {
    const on = !settings[setting];
    save(setting === 'sound' ? { sound: on } : setting === 'buzz' ? { buzz: on } : { spicy: on });
    track('settings_changed', { setting, on });
  };
  const row = { paddingHorizontal: 18, minHeight: 62, borderBottomWidth: 1.5, borderBottomColor: C.ink } as const;
  return (
    <Screen>
      <Header title="Settings" color={C.cream} btn={C.ink2} onBack={() => go('home')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
      <Rise i={1} style={{ marginTop: 18, borderRadius: 24, backgroundColor: C.ink2, overflow: 'hidden' }}>
        <Toggle label="Sounds" on={settings.sound} off={C.ink3} style={row} onPress={() => flip('sound')} />
        <Toggle label="Vibration" on={settings.buzz} off={C.ink3} style={row} onPress={() => flip('buzz')} />
        <View style={[row, { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 0 }]}>
          <Text style={{ flex: 1, fontFamily: F.b7, fontSize: 16, color: C.cream }}>Forehead round</Text>
          <Seg value={settings.secs} onChange={(secs) => { save({ secs }); track('settings_changed', { setting: 'round_secs', num: secs }); }} bg={C.ink} on={C.gold} onText={C.ink} text={C.cream} height={38} style={{ width: 190 }}
            options={[{ label: '30', value: 30 }, { label: '60', value: 60 }, { label: '90', value: 90 }]} />
        </View>
      </Rise>
      <Rise i={2} style={{ marginTop: 16, borderRadius: 24, backgroundColor: C.ink2, overflow: 'hidden' }}>
        <Toggle label="Spicy mode, 18+" on={settings.spicy} off={C.ink3} style={[row, settings.noAds || price ? null : { borderBottomWidth: 0 }]} onPress={() => (settings.spicy ? flip('spicy') : setAsk18(true))} />
        {settings.noAds ? (
          <View style={[row, { justifyContent: 'center', borderBottomWidth: 0 }]}><Text style={{ fontFamily: F.b7, fontSize: 16, color: C.green }}>Ads removed. Thank you.</Text></View>
        ) : price ? (
          <Pressable accessibilityRole="button" onPress={() => go('noads')} style={[row, { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 0 }]}>
            <Text style={{ flex: 1, fontFamily: F.b7, fontSize: 16, color: C.cream }}>Remove ads forever</Text>
            <Text style={{ fontFamily: F.b8, fontSize: 16, color: C.gold, marginRight: 8 }}>{price}</Text>
            <Icon name="next" size={18} color={C.mute} />
          </Pressable>
        ) : null}
      </Rise>
      <Rise i={2} style={{ marginTop: 16, padding: 18, borderRadius: 24, backgroundColor: C.ink2 }}>
        <Text style={{ fontFamily: F.b8, fontSize: 16, color: C.cream }}>How to play</Text>
        <Text style={{ fontFamily: F.b6, fontSize: 14.5, lineHeight: 21, color: C.mute, marginTop: 6 }}>
          Forehead: hold the phone on your forehead, screen out. Tilt down when you get it, up to pass.{'\n'}
          10 but: hold the button to spin a number, then argue.{'\n'}
          Imposter: pass the phone so each player peeks. One player has no word. Talk, then vote.
        </Text>
      </Rise>
      <Rise i={3} style={{ marginTop: 16, borderRadius: 24, backgroundColor: C.ink2, overflow: 'hidden' }}>
        {(['Feedback', 'Problem'] as const).map((kind) => (
          <Pressable key={kind} accessibilityRole="button" onPress={() => { void openMail(kind).then((ok) => { if (!ok) setNoMail(true); }); }} style={[row, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <Text style={{ fontFamily: F.b7, fontSize: 16, color: C.cream }}>{kind === 'Feedback' ? 'Send feedback' : 'Report a problem'}</Text>
            <Icon name="next" size={18} color={C.mute} />
          </Pressable>
        ))}
        {STORE_URL ? (
          <Pressable accessibilityRole="button" onPress={() => { void Linking.openURL(STORE_URL).catch(() => {}); }} style={[row, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <Text style={{ fontFamily: F.b7, fontSize: 16, color: C.cream }}>Rate the app</Text>
            <Icon name="next" size={18} color={C.mute} />
          </Pressable>
        ) : null}
        {adChoices && !settings.noAds ? (
          <Pressable accessibilityRole="button" onPress={showAdChoices} style={[row, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <Text style={{ fontFamily: F.b7, fontSize: 16, color: C.cream }}>Ad choices</Text>
            <Icon name="next" size={18} color={C.mute} />
          </Pressable>
        ) : null}
        {TEST_TOOLS ? (
          <Pressable accessibilityRole="button" onPress={testCrash} style={[row, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <Text style={{ fontFamily: F.b7, fontSize: 16, color: C.cream }}>Send a test crash</Text>
            <Icon name="next" size={18} color={C.mute} />
          </Pressable>
        ) : null}
        {noMail ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 18 }}>
            <Text selectable style={{ flex: 1, fontFamily: F.b6, fontSize: 14, lineHeight: 20, color: C.mute }}>No mail app opened. Write to <Text style={{ color: C.gold, fontFamily: F.b8 }}>{BRAND.email}</Text></Text>
            <Pressable accessibilityRole="button" hitSlop={12} onPress={() => { void Clipboard.setStringAsync(BRAND.email); setCopied(true); }} style={{ paddingHorizontal: 16, height: 40, borderRadius: 20, backgroundColor: C.ink, justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.b8, fontSize: 14, color: C.cream }}>{copied ? 'Copied' : 'Copy'}</Text>
            </Pressable>
          </View>
        ) : null}
      </Rise>
      <Text style={{ marginTop: 18, textAlign: 'center', fontFamily: F.b6, fontSize: 13, color: 'rgba(255,244,220,0.4)' }}>{BRAND.name} {BRAND.version} · works offline, no account</Text>
      </ScrollView>
      {ask18 ? (
        <Pressable onPress={() => setAsk18(false)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(18,13,24,0.82)', justifyContent: 'flex-end' }}>
          <Sheet18 onYes={() => { flip('spicy'); setAsk18(false); }} onNo={() => setAsk18(false)} />
        </Pressable>
      ) : null}
    </Screen>
  );
}
