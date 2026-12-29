import { Accelerometer } from 'expo-sensors';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, AppState, BackHandler, Easing, Platform, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DECKS } from '../content/decks';
import { CHEERS, PASSES, verdict } from '../content/lines';
import { track } from '../events';
import { abandonFeature, finishFeature, startFeature } from '../feature';
import { buzz, sfx } from '../fx';
import { allDecks, buildWords, deckId, deckKey, pickNoRepeat, shuffle, tiltStep } from '../logic';
import { endRound, useApp } from '../store';
import { BACK, C, EXPO, F } from '../theme';
import { Btn, Header, Icon, IconBtn, Pop, Rays, RaysFull, Rise, Screen, Seg, mix, tween, useEnter, useK, useLater } from '../ui';

// Android reports +1 g on z with the screen up; iOS reports -1. tiltStep wants "screen to the floor" below zero.
const Z_SIGN = Platform.OS === 'ios' ? -1 : 1;

export function Decks() {
  const go = useApp((s) => s.go);
  const picked = useApp((s) => s.settings.picked);
  const secs = useApp((s) => s.settings.secs);
  const save = useApp((s) => s.save);
  const ins = useSafeAreaInsets();
  const packs = useApp((s) => s.settings.packs);
  const spicy = useApp((s) => s.settings.spicy);
  const decks = allDecks(packs, spicy);
  const on = decks.filter((d) => picked.includes(deckKey(d)));
  const n = on.length;
  const all = n === decks.length;
  const cards = new Set(on.flatMap((d) => d.words)).size;
  const edit = (id: string | null) => { useApp.setState({ editPack: id }); go('pack'); };
  const toggle = (name: string) => {
    const on = picked.includes(name);
    buzz('select'); sfx('tap');
    save({ picked: on ? picked.filter((p) => p !== name) : [...picked, name] });
  };
  const start = () => {
    useApp.setState({ words: buildWords(picked, Math.random, decks), results: [] });
    go('fh-ready');
  };
  return (
    <Screen bg={C.gold} style={{ paddingBottom: 0 }}>
      <Rays size={520} style={{ right: -240, top: -260 }} />
      <Header title="Forehead" onBack={() => go('home')} />
      <Rise i={1}><Text style={{ fontFamily: F.b7, fontSize: 15, lineHeight: 20, color: C.ink, marginTop: 8 }}>Hold the phone on your forehead. Tilt down when you get it, up to pass.</Text></Rise>
      <Rise i={2}>
        <Text style={{ fontFamily: F.b8, fontSize: 14, color: C.ink, opacity: 0.75, marginTop: 14, marginBottom: 8 }}>Round length</Text>
        <Seg value={secs} onChange={(v) => { save({ secs: v }); track('settings_changed', { setting: 'round_secs', num: v }); }} options={[{ label: '30 sec', value: 30 }, { label: '60 sec', value: 60 }, { label: '90 sec', value: 90 }]} />
      </Rise>
      <Rise i={3} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
        <Text style={{ fontFamily: F.b8, fontSize: 14, color: C.ink, opacity: 0.75 }}>Decks</Text>
        <Pressable accessibilityRole="button" hitSlop={10} onPress={() => { buzz('select'); save({ picked: all ? [] : decks.map(deckKey) }); }} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ fontFamily: F.b8, fontSize: 14, color: C.ink, textDecorationLine: 'underline' }}>{all ? 'Clear' : 'Pick all'}</Text>
        </Pressable>
      </Rise>
      <Rise i={4} style={{ flex: 1, marginHorizontal: -20 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 150 + ins.bottom }}>
          <Pressable accessibilityRole="button" onPress={() => edit(null)} style={({ pressed }) => ({ width: '48.5%', height: 84, borderRadius: 20, paddingHorizontal: 14, justifyContent: 'center', borderWidth: 3, borderStyle: 'dashed', borderColor: C.ink, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
            <Text style={{ fontFamily: F.anton, fontSize: 25, color: C.ink, textTransform: 'uppercase' }}>+ Your pack</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontFamily: F.b7, fontSize: 12.5, color: C.ink, opacity: 0.75 }}>Type your own words</Text>
          </Pressable>
          {decks.map((d, k) => {
            const on = picked.includes(deckKey(d));
            return (
              <Pressable key={deckKey(d)} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => toggle(deckKey(d))}
                style={({ pressed }) => ({ width: '48.5%', height: 84, borderRadius: 20, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: on ? d.color : C.ink, borderWidth: 3, borderColor: C.ink, transform: [{ rotate: on ? (k % 2 ? '1.4deg' : '-1.4deg') : '0deg' }, { scale: pressed ? 0.96 : 1 }] })}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.anton, fontSize: 25, color: on ? C.ink : d.color, textTransform: 'uppercase' }}>{d.name}</Text>
                <Text style={{ fontFamily: F.b7, fontSize: 12.5, color: on ? C.ink : d.color, opacity: 0.75 }}>{d.words.length} cards</Text>
                {on ? <View style={{ position: 'absolute', right: 8, top: 8, width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Icon name="tick" size={16} color={d.color} width={4} /></View> : null}
                {d.key && d.key !== 'spicy' ? <View style={{ position: 'absolute', left: 10, top: -9, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, backgroundColor: on ? C.ink : C.cream, transform: [{ rotate: '-4deg' }] }}><Text style={{ fontFamily: F.b8, fontSize: 11, color: on ? C.cream : C.ink }}>Yours</Text></View> : null}
                {d.key === 'spicy' ? <View style={{ position: 'absolute', left: 10, top: -9, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, backgroundColor: C.ink, transform: [{ rotate: '-4deg' }] }}><Text style={{ fontFamily: F.b8, fontSize: 11, color: C.red }}>18+</Text></View> : null}
                {d.key && d.key !== 'spicy' ? <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${d.name}`} hitSlop={8} onPress={() => edit(d.key!.slice(3))} style={{ position: 'absolute', right: on ? 40 : 8, bottom: 6, minWidth: 40, height: 34, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: F.b8, fontSize: 12.5, color: on ? C.ink : d.color, textDecorationLine: 'underline' }}>Edit</Text></Pressable> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </Rise>
      <Rise i={5} style={{ position: 'absolute', left: 20 + ins.left, right: 20 + ins.right, bottom: 18 + ins.bottom }}>
        <Btn label={n ? `Start · ${cards} cards` : 'Pick a deck'} disabled={!n} bg={C.ink} fg={C.gold} onPress={start} />
      </Rise>
    </Screen>
  );
}

export function Ready() {
  const go = useApp((s) => s.go);
  const k = useK();
  const breathe = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([tween(breathe, 1, 700, Easing.inOut(Easing.sin)), tween(breathe, 0, 700, Easing.inOut(Easing.sin))]));
    loop.start();
    return () => loop.stop();
  }, [breathe]);
  const start = () => {
    const { rounds, settings: { picked, packs, spicy } } = useApp.getState();
    const on = allDecks(packs, spicy).map(deckKey).filter((d) => picked.includes(d));
    startFeature({ feature: 'forehead', deck: deckId(on), decks: on.length, round: rounds + 1, spicy });
    go('fh-count');
  };
  return (
    <Pressable style={{ flex: 1 }} onPress={start} accessibilityRole="button" accessibilityLabel="Start the round">
      <Screen bg={C.gold} style={{ alignItems: 'center', justifyContent: 'center' }}>
        <RaysFull />
        <Rise><Text style={{ fontFamily: F.anton, fontSize: 96 * k, lineHeight: 98 * k, color: C.ink, textTransform: 'uppercase', textAlign: 'center' }}>Put it on{'\n'}your forehead</Text></Rise>
        <Rise i={1}><Text style={{ fontFamily: F.b7, fontSize: 20, color: C.ink, marginTop: 6 }}>Screen facing your friends. No peeking.</Text></Rise>
        <Rise i={2}><Animated.View style={{ marginTop: 14, paddingHorizontal: 24, paddingVertical: 11, borderRadius: 99, backgroundColor: C.ink, transform: [{ scale: mix(breathe, 1, 1.06) }] }}><Text style={{ fontFamily: F.b8, fontSize: 19, color: C.gold }}>Tap to start</Text></Animated.View></Rise>
        <IconBtn name="back" label="Back" color={C.ink} onPress={() => go('fh-decks')} style={{ position: 'absolute', left: 18, top: 18 }} />
      </Screen>
    </Pressable>
  );
}

const COUNT_BG = [C.green, C.gold, C.blue, C.pink];
export function Count() {
  const go = useApp((s) => s.go);
  const k = useK();
  const later = useLater();
  const [n, setN] = useState(3);
  const slam = useRef(new Animated.Value(0)).current, ring = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    slam.setValue(0); ring.setValue(0);
    Animated.parallel([tween(slam, 1, 1000, Easing.linear), tween(ring, 1, 900)]).start();
    sfx(n ? 'count' : 'go'); buzz(n ? 'medium' : 'heavy');
    later(n ? 1000 : 700, () => (n ? setN(n - 1) : go('fh-play')));
  }, [n, slam, ring, later, go]);
  // Slams in oversized, settles, then slowly shrinks until the next beat.
  const scale = slam.interpolate({ inputRange: [0, 0.32, 0.42, 1], outputRange: [2.8, 0.93, 1, 0.84] });
  return (
    <Screen bg={COUNT_BG[n]} style={{ alignItems: 'center', justifyContent: 'center' }}>
      <RaysFull color="rgba(0,0,0,0.15)" secs={14} />
      <Animated.View style={{ position: 'absolute', width: 300, height: 300, borderRadius: 150, borderWidth: 16, borderColor: C.cream, opacity: mix(ring, 0.9, 0), transform: [{ scale: mix(ring, 0.3, 3.4) }] }} />
      <Animated.View style={{ opacity: slam.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 1] }), transform: [{ scale }, { rotate: slam.interpolate({ inputRange: [0, 0.32, 1], outputRange: ['-10deg', '0deg', '0deg'] }) }] }}>
        <Pop text={n ? String(n) : 'GO!'} shadow={C.ink} d={10} style={{ fontFamily: F.anton, fontSize: (n ? 300 : 230) * k, lineHeight: (n ? 310 : 240) * k, color: C.cream, textAlign: 'center' }} />
      </Animated.View>
    </Screen>
  );
}

type Flash = { kind: 'ok' | 'pass' | 'time'; text: string };
const FLASH_BG = { ok: C.green, pass: C.red, time: C.pink };

export function Play() {
  const go = useApp((s) => s.go);
  const secs = useApp((s) => s.settings.secs);
  const { width, height } = useWindowDimensions();
  const ins = useSafeAreaInsets();
  const k = useK();
  const later = useLater();

  const [idx, setIdx] = useState(0);
  const [sec, setSec] = useState(secs);
  const [score, setScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [hint, setHint] = useState(true);

  const words = useRef<string[]>(useApp.getState().words.length ? useApp.getState().words : buildWords(DECKS.map(deckKey))).current;
  const g = useRef({ phase: 'word' as 'word' | 'flash' | 'done', left: secs * 1000, endAt: Date.now() + secs * 1000, armed: false, paused: false, res: [] as [string, boolean][], lastOk: '', lastPass: '', flashId: 0, idx: 0 }).current;

  const drain = useRef(new Animated.Value(1)).current, flood = useRef(new Animated.Value(0)).current, floodOp = useRef(new Animated.Value(1)).current;
  const slam = useRef(new Animated.Value(0)).current, wordV = useRef(new Animated.Value(0)).current, alarm = useRef(new Animated.Value(0)).current;
  const tick = useRef(new Animated.Value(1)).current, bump = useRef(new Animated.Value(1)).current, shake = useRef(new Animated.Value(0)).current;

  const word = words[idx % words.length] ?? '';
  useEffect(() => { wordV.setValue(0); tween(wordV, 1, 420, BACK).start(); }, [idx, wordV]);

  const showFlash = useCallback((f: Flash) => {
    g.flashId++;
    setFlash(f);
    flood.setValue(0); floodOp.setValue(1); slam.setValue(0);
    Animated.parallel([tween(flood, 1, 340), tween(slam, 1, 500, BACK)]).start();
  }, [g, flood, floodOp, slam]);

  const finish = useCallback(() => {
    if (g.phase === 'done') return;
    g.phase = 'done';
    drain.stopAnimation();
    useApp.setState({ results: g.res });
    finishFeature();
    endRound();
    showFlash({ kind: 'time', text: 'Time!' });
    sfx('time'); buzz('error');
    Animated.sequence([-12, 10, -7, 4, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 90, easing: Easing.linear, useNativeDriver: true }))).start();
    later(1300, () => go('fh-results'));
  }, [g, drain, showFlash, shake, later, go]);

  const answer = useCallback((ok: boolean) => {
    if (g.phase !== 'word' || g.paused) return;
    g.phase = 'flash';
    g.res.push([words[g.idx % words.length] ?? '', ok]);
    const text = ok ? (g.lastOk = pickNoRepeat(CHEERS, g.lastOk)) : (g.lastPass = pickNoRepeat(PASSES, g.lastPass));
    showFlash({ kind: ok ? 'ok' : 'pass', text });
    sfx(ok ? 'ok' : 'pass'); buzz(ok ? 'success' : 'medium');
    if (g.res.length >= 2) setHint(false);
    const id = g.flashId;
    later(620, () => {
      if (g.phase !== 'flash') return;
      g.idx++;
      if (g.idx % words.length === 0) words.splice(0, words.length, ...shuffle(words));
      setIdx(g.idx);
      if (ok) { setScore((s) => s + 1); bump.setValue(1.5); tween(bump, 1, 450, BACK).start(); }
      g.phase = 'word';
      tween(floodOp, 0, 200, Easing.linear).start(() => { if (g.flashId === id) setFlash(null); });
    });
  }, [g, words, showFlash, later, bump, floodOp]);

  // Clock: the wall clock decides, so a slow frame never stretches a round.
  const run = useCallback(() => {
    g.endAt = Date.now() + g.left;
    Animated.timing(drain, { toValue: 0, duration: g.left, easing: Easing.linear, useNativeDriver: true }).start();
  }, [g, drain]);
  useEffect(() => {
    run();
    const t = setInterval(() => {
      if (g.paused || g.phase === 'done') return;
      g.left = Math.max(0, g.endAt - Date.now());
      setSec(Math.ceil(g.left / 1000));
      if (g.left <= 0) finish();
    }, 100);
    return () => clearInterval(t);
  }, [g, run, finish]);

  const low = sec <= 10;
  useEffect(() => {
    if (sec > 5 || sec <= 0) return;
    sfx('tick'); buzz('light');
    tick.setValue(1.5); tween(tick, 1, 500).start();
    alarm.setValue(0.95); tween(alarm, 0, 900).start();
  }, [sec, tick, alarm]);

  const pause = useCallback(() => {
    if (g.phase === 'done' || g.paused) return;
    g.paused = true; g.left = Math.max(0, g.endAt - Date.now());
    drain.stopAnimation();
    setPaused(true);
  }, [g, drain]);
  const resume = () => { g.paused = false; setPaused(false); run(); };

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => { pause(); return true; });
    const app = AppState.addEventListener('change', (s) => { if (s !== 'active') pause(); });
    Accelerometer.setUpdateInterval(50);
    const acc = Accelerometer.addListener(({ z }) => {
      const r = tiltStep(z * Z_SIGN, g.armed);
      g.armed = r.armed;
      if (r.hit) answer(r.hit === 'ok');
    });
    return () => { back.remove(); app.remove(); acc.remove(); };
  }, [g, pause, answer]);

  // The flood grows from where the tilt went: the bottom for got it, the top for pass.
  const D = Math.hypot(width, height) * 2.2;
  const cy = flash?.kind === 'ok' ? height : flash?.kind === 'pass' ? 0 : height / 2;
  return (
    <Animated.View style={{ flex: 1, backgroundColor: C.ink, transform: [{ translateX: shake }] }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 16, backgroundColor: 'rgba(255,255,255,0.08)' }}>
        <Animated.View style={{ flex: 1, backgroundColor: low ? C.red : C.gold, borderTopRightRadius: 8, borderBottomRightRadius: 8, transformOrigin: 'left', transform: [{ scaleX: drain }] }} />
      </View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderWidth: 12, borderColor: C.red, opacity: alarm }} />

      <Animated.Text style={{ position: 'absolute', top: 24, alignSelf: 'center', fontFamily: F.anton, fontSize: (low ? 64 : 44) * k, color: low ? C.red : C.mute, fontVariant: ['tabular-nums'], transform: [{ scale: tick }] }}>{sec}</Animated.Text>
      <Animated.View style={{ position: 'absolute', right: 22 + ins.right, top: 30, height: 48, paddingLeft: 12, paddingRight: 16, borderRadius: 24, backgroundColor: C.ink2, flexDirection: 'row', alignItems: 'center', gap: 8, transform: [{ scale: bump }] }}>
        <Icon name="tick" color={C.green} width={4} />
        <Text style={{ fontFamily: F.anton, fontSize: 28, color: C.cream, fontVariant: ['tabular-nums'] }}>{score}</Text>
      </Animated.View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 96 * k, paddingBottom: 44, paddingHorizontal: width * 0.1 }}>
        <Animated.View style={{ opacity: wordV.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }), transform: [{ translateY: mix(wordV, 70, 0) }, { scale: mix(wordV, 0.7, 1) }] }}>
          <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.3} style={{ fontFamily: F.anton, fontSize: 132 * k, lineHeight: 136 * k, color: C.cream, textTransform: 'uppercase', textAlign: 'center' }}>{word}</Text>
        </Animated.View>
      </View>
      {hint ? <Text style={{ position: 'absolute', bottom: 16, alignSelf: 'center', fontFamily: F.b7, fontSize: 15, color: 'rgba(255,244,220,0.4)' }}>Tilt down: got it · Tilt up: pass</Text> : null}

      {/* Tap the sides as well as tilting: a fallback if a phone's sensor misbehaves. */}
      <Pressable accessibilityLabel="Pass" onPress={() => answer(false)} style={{ position: 'absolute', left: 0, top: 90, bottom: 0, width: '22%' }} />
      <Pressable accessibilityLabel="Got it" onPress={() => answer(true)} style={{ position: 'absolute', right: 0, top: 90, bottom: 0, width: '22%' }} />
      <IconBtn name="pause" label="Pause" bg={C.ink2} onPress={pause} style={{ position: 'absolute', left: 22 + ins.left, top: 30 }} />

      {flash ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden', opacity: floodOp, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{ position: 'absolute', width: D, height: D, borderRadius: D / 2, left: width / 2 - D / 2, top: cy - D / 2, backgroundColor: FLASH_BG[flash.kind], transform: [{ scale: flood }] }} />
          <Animated.View style={{ width: '86%', opacity: slam.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }), transform: [{ scale: mix(slam, 2.2, 1) }, { rotate: slam.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '0deg'] }) }] }}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.anton, fontSize: 200 * k, lineHeight: 210 * k, color: flash.kind === 'time' ? C.cream : C.ink, textTransform: 'uppercase', textAlign: 'center' }}>{flash.text}</Text>
          </Animated.View>
        </Animated.View>
      ) : null}

      {paused ? (
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <Text style={{ fontFamily: F.anton, fontSize: 70 * k, color: C.cream, textTransform: 'uppercase' }}>Paused</Text>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <Btn label="Keep going" onPress={resume} />
            <Btn label="End round" flat bg={C.ink2} fg={C.cream} onPress={() => { g.paused = false; setPaused(false); abandonFeature('fh-play'); finish(); }} />
          </View>
        </View>
      ) : null}
    </Animated.View>
  );
}

export function Results() {
  const out = useApp((s) => s.out);
  const results = useApp((s) => s.results);
  const picked = useApp((s) => s.settings.picked);
  const packs = useApp((s) => s.settings.packs);
  const spicy = useApp((s) => s.settings.spicy);
  const price = useApp((s) => s.price);
  const noAds = useApp((s) => s.settings.noAds);
  const ins = useSafeAreaInsets();
  const k = useK();
  const later = useLater();
  const got = results.filter((r) => r[1]).length;
  const [n, setN] = useState(0);
  const land = useRef(new Animated.Value(1)).current;
  const rise = useEnter(500);
  // The score counts up, a tick per point, then lands.
  useEffect(() => {
    if (n >= got) {
      if (got) { land.setValue(1.3); tween(land, 1, 500, BACK).start(); sfx('land'); buzz('success'); }
      return;
    }
    later(n === 0 ? 400 : Math.max(50, 420 / got), () => { sfx('tap'); setN(n + 1); });
  }, [n, got, land, later]);
  const next = () => { useApp.setState({ words: buildWords(picked.length ? picked : DECKS.map(deckKey), Math.random, allDecks(packs, spicy)), results: [] }); out('fh-ready'); };
  return (
    <View style={{ flex: 1, backgroundColor: C.ink, flexDirection: 'row', gap: 30, paddingTop: 24, paddingBottom: 22 + ins.bottom, paddingLeft: 56 + ins.left, paddingRight: 40 + ins.right }}>
      <Animated.View style={{ width: 270 * k, justifyContent: 'center', opacity: rise }}>
        <Animated.View style={{ alignSelf: 'flex-start', transform: [{ scale: land }] }}>
          <Pop text={String(n)} shadow={C.pink} d={7} style={{ fontFamily: F.shri, fontSize: 180 * k, lineHeight: 190 * k, color: C.gold, fontVariant: ['tabular-nums'] }} />
        </Animated.View>
        <Text style={{ fontFamily: F.b8, fontSize: 17, color: C.cream, marginTop: 6 }}>{results.length ? `${got} right, ${results.length - got} passed` : 'No cards played'}</Text>
        <Text style={{ fontFamily: F.b6, fontSize: 15, lineHeight: 20, color: C.mute, marginTop: 4 }}>{verdict(got)}</Text>
      </Animated.View>
      <View style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 12 }}>
          {results.length ? results.map(([w, ok], i) => (
            <Rise key={`${w}-${i}`} i={8 + i * 0.75}>
              <View style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, backgroundColor: ok ? C.green : C.ink3 }}>
                <Text style={{ fontFamily: F.b8, fontSize: 15, color: ok ? C.ink : 'rgba(255,244,220,0.5)', textDecorationLine: ok ? 'none' : 'line-through' }}>{w}</Text>
              </View>
            </Rise>
          )) : <Text style={{ fontFamily: F.b7, fontSize: 15, color: C.mute }}>The round ended before the first card.</Text>}
        </ScrollView>
        <Rise i={5} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 6 }}>
          <Btn label="Next player" height={60} size={24} style={{ flex: 1 }} onPress={next} />
          <Btn label="Decks" flat height={60} size={24} bg={C.ink2} fg={C.cream} onPress={() => out('fh-decks')} />
          <IconBtn name="home" label="Home" bg={C.ink2} size={56} onPress={() => out('home')} />
        </Rise>
        {price && !noAds && !spicy ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => useApp.getState().go('noads')} style={{ alignSelf: 'flex-end', minHeight: 30, justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.b7, fontSize: 13, color: C.mute, textDecorationLine: 'underline' }}>Remove ads forever</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
