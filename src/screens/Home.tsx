import React, { useEffect, useRef, useState } from 'react';
import { Animated, Linking, Platform, Pressable, Text, View } from 'react-native';
import { BRAND } from '../brand';
import { buzz, sfx } from '../fx';
import { useApp, type Route } from '../store';
import { BACK, C, F } from '../theme';
import { Header, Icon, IconBtn, Pop, Rays, Rise, Screen, Seg, Toggle, useK } from '../ui';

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
    <Rise i={i} style={{ flex: 1 }}>
      <Pressable accessibilityRole="button" onPress={() => { sfx('tap'); buzz('medium'); go(to); }}
        style={({ pressed }) => ({ flex: 1, borderRadius: 28, backgroundColor: bg, borderWidth: 3, borderColor: C.black, boxShadow: pressed ? '2px 3px 0px #000000' : '6px 7px 0px #000000', transform: [{ rotate: rot }, { translateX: pressed ? 3 : 0 }, { translateY: pressed ? 4 : 0 }, { scale: pressed ? 0.97 : 1 }] })}>
        <View style={{ flex: 1, borderRadius: 25, overflow: 'hidden', paddingHorizontal: 18, paddingBottom: 16, justifyContent: 'flex-end' }}>
          {rays ? <Rays size={300} style={{ right: -90, top: -110 }} /> : null}
          {art}
          <View style={{ position: 'absolute', left: 16, top: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: C.ink }}>
            <Text style={{ fontFamily: F.b7, fontSize: 12, color: C.cream }}>{meta}</Text>
          </View>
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
  const save = useApp((s) => s.save);
  const k = useK();
  const nod = useNod(2600), peek = useNod(3400);
  const name = { fontFamily: F.anton, textTransform: 'uppercase' as const };
  return (
    <Screen>
      <Rise style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <View style={{ alignSelf: 'flex-start', transform: [{ rotate: '-3deg' }] }}>
            <Pop text={BRAND.name} shadow={C.pink} d={4} style={{ fontFamily: F.shri, fontSize: 60 * k, lineHeight: 70 * k, color: C.gold }} />
          </View>
          <Text style={{ fontFamily: F.b7, fontSize: 15, color: C.mute, marginTop: 10 }}>One phone. Full drama.</Text>
        </View>
        <IconBtn name="set" label="Settings" bg={C.ink2} onPress={() => go('settings')} />
      </Rise>

      <View style={{ flex: 1, gap: 16, marginTop: 16 }}>
        <Card i={1} to="fh-decks" bg={C.gold} fg={C.ink} rot="-1.6deg" rays meta="2+ players · sideways" sub="Phone on your head. Friends shout clues. You guess."
          title={<Text style={[name, { fontSize: 54 * k, lineHeight: 58 * k, color: C.ink }]}>Forehead</Text>}
          art={<Animated.View style={{ position: 'absolute', right: 22, top: '22%', width: 62, height: 104, borderRadius: 14, borderWidth: 5, borderColor: C.ink, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center', gap: 7, transform: [{ rotate: nod.interpolate({ inputRange: [0, 1], outputRange: ['14deg', '34deg'] }) }] }}>
            <View style={{ width: 32, height: 7, borderRadius: 4, backgroundColor: C.ink }} /><View style={{ width: 32, height: 7, borderRadius: 4, backgroundColor: C.ink }} />
          </Animated.View>} />
        <Card i={2} to="tb" bg={C.pink} fg={C.white} rot="1.3deg" meta="Any group" sub="Spin a number. Argue about it."
          title={<View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[name, { fontSize: 46 * k, lineHeight: 50 * k, color: C.white }]}>He's a</Text>
              <View style={{ transform: [{ rotate: '-7deg' }], marginTop: -14 * k }}><Pop text="10" shadow={C.ink} d={4} style={{ fontFamily: F.shri, fontSize: 68 * k, lineHeight: 72 * k, color: C.gold }} /></View>
            </View>
            <Text style={[name, { fontSize: 46 * k, lineHeight: 50 * k, color: C.white, marginTop: -6 * k }]}>but...</Text>
          </View>} />
        <Card i={3} to="im-setup" bg={C.blue} fg={C.white} rot="-0.9deg" meta="3 to 10 players" sub="Everyone knows the word. Except one of you."
          title={<Text style={[name, { fontSize: 54 * k, lineHeight: 58 * k, color: C.white }]}>Imposter</Text>}
          art={<View style={{ position: 'absolute', right: 16, top: 12, flexDirection: 'row', gap: 7 }}>
            {[0, 1, 2, 3].map((n) => n === 2
              ? <Animated.View key={n} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.red, borderWidth: 3, borderColor: C.ink, flexDirection: 'row', gap: 4, justifyContent: 'center', paddingTop: 7, transform: [{ translateY: peek.interpolate({ inputRange: [0, 1], outputRange: [0, -9] }) }] }}>
                  <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.ink }} /><View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.ink }} />
                </Animated.View>
              : <View key={n} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink }} />)}
          </View>} />
      </View>

      {firstRun ? (
        <Rise i={4} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18, paddingLeft: 16, paddingRight: 4, paddingVertical: 6, borderRadius: 18, backgroundColor: C.ink2 }}>
          <Text style={{ flex: 1, fontFamily: F.b6, fontSize: 14, lineHeight: 18, color: C.cream }}><Text style={{ color: C.gold, fontFamily: F.b8 }}>First time? </Text>Start with Forehead. Nobody needs the rules explained.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" hitSlop={8} onPress={() => save({ firstRun: false })} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name="x" size={18} /></Pressable>
        </Rise>
      ) : null}
    </Screen>
  );
}

/** A mail draft to the owner. A problem report lists the app and phone details in the draft, where the user can delete them. */
function mailto(kind: 'Feedback' | 'Problem'): string {
  const model = (Platform.constants as { Model?: string }).Model;
  const details = kind === 'Problem' ? `\n\n---\nApp ${BRAND.version}\n${Platform.OS} ${Platform.Version}${model ? `\n${model}` : ''}` : '';
  return `mailto:${BRAND.email}?subject=${encodeURIComponent(`[${BRAND.name}] ${kind}`)}&body=${encodeURIComponent(details)}`;
}

export function Settings() {
  const go = useApp((s) => s.go);
  const settings = useApp((s) => s.settings);
  const save = useApp((s) => s.save);
  const [noMail, setNoMail] = useState(false);
  const row = { paddingHorizontal: 18, minHeight: 62, borderBottomWidth: 1.5, borderBottomColor: C.ink } as const;
  return (
    <Screen>
      <Header title="Settings" color={C.cream} btn={C.ink2} onBack={() => go('home')} />
      <Rise i={1} style={{ marginTop: 18, borderRadius: 24, backgroundColor: C.ink2, overflow: 'hidden' }}>
        <Toggle label="Sounds" on={settings.sound} off={C.ink3} style={row} onPress={() => save({ sound: !settings.sound })} />
        <Toggle label="Vibration" on={settings.buzz} off={C.ink3} style={row} onPress={() => save({ buzz: !settings.buzz })} />
        <View style={[row, { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 0 }]}>
          <Text style={{ flex: 1, fontFamily: F.b7, fontSize: 16, color: C.cream }}>Forehead round</Text>
          <Seg value={settings.secs} onChange={(secs) => save({ secs })} bg={C.ink} on={C.gold} onText={C.ink} text={C.cream} height={38} style={{ width: 190 }}
            options={[{ label: '30', value: 30 }, { label: '60', value: 60 }, { label: '90', value: 90 }]} />
        </View>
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
          <Pressable key={kind} accessibilityRole="button" onPress={() => { void Linking.openURL(mailto(kind)).catch(() => setNoMail(true)); }} style={[row, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <Text style={{ fontFamily: F.b7, fontSize: 16, color: C.cream }}>{kind === 'Feedback' ? 'Send feedback' : 'Report a problem'}</Text>
            <Icon name="next" size={18} color={C.mute} />
          </Pressable>
        ))}
        {noMail ? <Text selectable style={{ fontFamily: F.b6, fontSize: 14, lineHeight: 20, color: C.mute, padding: 18 }}>No mail app opened. Write to <Text style={{ color: C.gold, fontFamily: F.b8 }}>{BRAND.email}</Text></Text> : null}
      </Rise>
      <Text style={{ marginTop: 'auto', textAlign: 'center', fontFamily: F.b6, fontSize: 13, color: 'rgba(255,244,220,0.4)' }}>{BRAND.name} {BRAND.version} test build · no account, no internet needed</Text>
    </Screen>
  );
}
