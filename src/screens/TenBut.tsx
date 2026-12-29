import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { BUTS, WHO, butLine, type Who } from '../content/lines';
import { SPICY_BUTS } from '../content/spicy';
import { finishFeature, startFeature } from '../feature';
import { buzz, sfx, stopSfx } from '../fx';
import { TENBUT_MAX_PLAYERS, TENBUT_MIN_PLAYERS, countSpin, pickNoRepeat, rand10, spinDelays } from '../logic';
import { endRound, useApp } from '../store';
import { BACK, C, EXPO, F } from '../theme';
import { IconBtn, Pop, RaysFull, Ring, Rise, Screen, Seg, SpicyBadge, mix, tween, useK, useLater } from '../ui';

const HOLD_MS = 650;
const CONFETTI = [C.gold, C.cream, C.ink, C.green, C.blue];

export function TenBut() {
  const out = useApp((s) => s.out);
  const who = useApp((s) => s.settings.who);
  const players = useApp((s) => s.settings.tbPlayers);
  const spicy = useApp((s) => s.settings.spicy);
  const save = useApp((s) => s.save);
  const { width } = useWindowDimensions();
  const k = useK();
  const later = useLater();

  const [num, setNum] = useState<number | null>(null);
  const [landed, setLanded] = useState(false);
  const [down, setDown] = useState(false);
  const [but, setBut] = useState<[string, string] | null>(null);
  const [sub, setSub] = useState('Hold to spin');
  const [burst, setBurst] = useState(0);
  const g = useRef({ progress: 0, busy: false }).current;

  const ring = useRef(new Animated.Value(0)).current, roll = useRef(new Animated.Value(1)).current, land = useRef(new Animated.Value(1)).current;
  const jit = useRef(new Animated.Value(0)).current, card = useRef(new Animated.Value(1)).current, conf = useRef(new Animated.Value(0)).current;
  const jitter = useRef<Animated.CompositeAnimation | null>(null);

  const leave = useCallback(() => {
    stopSfx('spin');
    // No results screen here, so the ad rule is checked only now, on the way out, never between spins.
    out('home');
  }, [g, out]);
  useEffect(() => {
    const sub2 = BackHandler.addEventListener('hardwareBackPress', () => { leave(); return true; });
    return () => sub2.remove();
  }, [leave]);

  const spin = () => {
    g.busy = true;
    // A round is one spin per player (at least five). It only counts rounds; nothing shows between spins.
    const s = useApp.getState();
    if (g.progress === 0) startFeature({ feature: 'tenbut', players: s.settings.tbPlayers, round: s.rounds + 1, spicy: s.settings.spicy });
    const r = countSpin(g.progress, s.settings.tbPlayers);
    g.progress = r.progress;
    if (r.round) { finishFeature(); endRound(); }
    setLanded(false); setBut(null); setSub('Spinning...');
    sfx('spin');
    let at = 0;
    for (const d of spinDelays()) {
      later(at, () => {
        setNum(rand10());
        roll.setValue(0);
        Animated.timing(roll, { toValue: 1, duration: d, easing: Easing.linear, useNativeDriver: true }).start();
      });
      at += d;
    }
    later(at, () => {
      const fin = rand10();
      setNum(fin); setLanded(true);
      roll.setValue(1); land.setValue(0); tween(land, 1, 600, BACK).start();
      sfx(fin === 10 ? 'jackpot' : 'land'); buzz(fin === 10 ? 'success' : 'heavy');
      if (fin === 10) { setBurst((b) => b + 1); conf.setValue(0); tween(conf, 1, 1500).start(); }
      setSub(fin === 10 ? "A 10. So what's the catch?" : 'Hold to spin again');
      g.busy = false;
    });
  };

  const release = () => {
    setDown(false);
    jitter.current?.stop(); jit.setValue(0);
    ring.stopAnimation();
    Animated.timing(ring, { toValue: 0, duration: 180, easing: EXPO, useNativeDriver: false }).start();
  };
  const press = () => {
    if (g.busy) return;
    setDown(true); buzz('light');
    jitter.current = Animated.loop(Animated.sequence([tween(jit, 1, 45, Easing.linear), tween(jit, 0, 45, Easing.linear)]));
    jitter.current.start();
    // Holding fills the ring; letting go early drains it. A full ring spins.
    Animated.timing(ring, { toValue: 1, duration: HOLD_MS, easing: Easing.linear, useNativeDriver: false }).start(({ finished }) => {
      if (!finished) return;
      release(); spin();
    });
  };

  const ask = () => {
    setBut((last) => pickNoRepeat(spicy ? [...SPICY_BUTS, ...BUTS.slice(0, 6)] : BUTS, last ?? undefined));
    sfx('tap'); buzz('select');
    card.setValue(0); tween(card, 1, 500, BACK).start();
  };

  const pieces = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    const a = Math.random() * Math.PI * 2, r = 160 + Math.random() * 260;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r + 120, rot: `${Math.round(Math.random() * 720)}deg`, c: CONFETTI[i % CONFETTI.length]! };
  }), [burst]);

  return (
    <Screen bg={C.pink} style={{ alignItems: 'center' }}>
      <RaysFull color={landed ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.11)'} />
      <Rise style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconBtn name="back" label="Back" color={C.white} onPress={leave} />
        <Seg<Who> value={who} onChange={(v) => save({ who: v })} options={WHO.map((w) => ({ label: w, value: w }))} on={C.white} onText={C.pink} text={C.white} style={{ flex: 1, marginRight: 60 }} />
      </Rise>

      <Rise i={1} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10, height: 36, paddingHorizontal: 6, borderRadius: 18, backgroundColor: C.shade }}>
        {([-1, 1] as const).map((step) => {
          const to = players + step, off = to < TENBUT_MIN_PLAYERS || to > TENBUT_MAX_PLAYERS;
          const btn = (
            <Pressable key={step} accessibilityRole="button" accessibilityLabel={step < 0 ? 'One player fewer' : 'One player more'} disabled={off} hitSlop={8} onPress={() => { buzz('select'); save({ tbPlayers: to, tbOwn: true }); }}
              style={{ width: 32, height: 36, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.35 : 1 }}>
              <Text style={{ fontFamily: F.b8, fontSize: 20, lineHeight: 24, color: C.white }}>{step < 0 ? '-' : '+'}</Text>
            </Pressable>
          );
          return step < 0 ? [btn, <Text key="n" style={{ fontFamily: F.b8, fontSize: 14, color: C.white, minWidth: 84, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{players} playing</Text>] : btn;
        })}
      </Rise>
      <Rise i={1} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
        <Text style={{ fontFamily: F.b8, fontSize: 38 * k, color: C.white }}>{who} a</Text>
        {spicy ? <SpicyBadge label="Spicy" /> : null}
      </Rise>
      <Rise i={2} style={{ height: 250 * k, justifyContent: 'center' }}>
        <Animated.View style={{ transform: [{ scale: mix(land, 1.7, 1) }, { rotate: land.interpolate({ inputRange: [0, 1], outputRange: ['-9deg', '0deg'] }) }, { translateX: mix(jit, 0, 2) }, { translateY: mix(jit, 0, -3) }] }}>
          <Animated.View style={{ opacity: mix(roll, 0.25, 1), transform: [{ translateY: mix(roll, -90 * k, 0) }, { scaleY: mix(roll, 1.25, 1) }] }}>
            <Pop text={num == null ? '?' : String(num)} shadow={C.ink} d={8} style={{ fontFamily: F.shri, fontSize: 230 * k, lineHeight: 250 * k, color: C.gold, textAlign: 'center', minWidth: width * 0.8, fontVariant: ['tabular-nums'] }} />
          </Animated.View>
        </Animated.View>
      </Rise>
      <Rise i={3}><View style={{ transform: [{ rotate: '-4deg' }] }}><Text style={{ fontFamily: F.shri, fontSize: 62 * k, lineHeight: 70 * k, color: C.ink }}>but...</Text></View></Rise>

      <Rise i={4} style={{ minHeight: 84, marginTop: 10, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}>
        {but ? (
          <Pressable onPress={ask} accessibilityRole="button" accessibilityHint="Another line">
            <Animated.View style={{ paddingHorizontal: 18, paddingVertical: 14, borderRadius: 18, backgroundColor: C.ink, boxShadow: '5px 6px 0px rgba(0,0,0,0.3)', opacity: card.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }), transform: [{ rotate: '1.5deg' }, { scale: mix(card, 0.8, 1) }, { rotateX: card.interpolate({ inputRange: [0, 1], outputRange: ['90deg', '0deg'] }) }] }}>
              <Text style={{ fontFamily: F.b7, fontSize: 19, lineHeight: 24, color: C.cream, textAlign: 'center' }}>{butLine(who, but)}</Text>
            </Animated.View>
          </Pressable>
        ) : (
          <Pressable onPress={ask} accessibilityRole="button" style={({ pressed }) => ({ height: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: C.shade, justifyContent: 'center', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
            <Text style={{ fontFamily: F.b8, fontSize: 15, color: C.white }}>Stuck? Give us a "but"</Text>
          </Pressable>
        )}
      </Rise>

      <Rise i={5} style={{ marginTop: 'auto', width: 156, height: 156, alignItems: 'center', justifyContent: 'center' }}>
        <Ring size={156} stroke={9} p={ring} color={C.white} />
        <Pressable accessibilityRole="button" accessibilityLabel="Hold to spin" onPressIn={press} onPressOut={release}
          style={{ width: 132, height: 132, borderRadius: 66, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', boxShadow: down ? '0px 3px 0px rgba(0,0,0,0.4)' : '0px 8px 0px rgba(0,0,0,0.4)', transform: [{ translateY: down ? 5 : 0 }, { scale: down ? 0.96 : 1 }] }}>
          <Text style={{ fontFamily: F.anton, fontSize: 30, color: C.gold, letterSpacing: 1 }}>HOLD</Text>
        </Pressable>
      </Rise>
      <Rise i={6}><Text style={{ fontFamily: F.b7, fontSize: 14, color: C.white, opacity: 0.9, marginTop: 12 }}>{sub}</Text></Rise>

      {burst ? pieces.map((p, i) => (
        <Animated.View key={`${burst}-${i}`} pointerEvents="none" style={{ position: 'absolute', left: width / 2 - 8, top: 330 * k, width: 16, height: 16, backgroundColor: p.c, opacity: conf.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: mix(conf, 0, p.x) }, { translateY: mix(conf, 0, p.y) }, { rotate: conf.interpolate({ inputRange: [0, 1], outputRange: ['45deg', p.rot] }) }, { scale: mix(conf, 1, 0.4) }] }} />
      )) : null}
    </Screen>
  );
}
