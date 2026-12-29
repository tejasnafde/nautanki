import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMPOSTER_CATS } from '../content/decks';
import { finishFeature, startFeature } from '../feature';
import { buzz, sfx, stopSfx } from '../fx';
import { IM_MAX, IM_MIN, SURPRISE, allDecks, cleanNames, clock, dealImposter, deckId, pick } from '../logic';
import { endRound, useApp, type Imposter } from '../store';
import { BACK, C, F } from '../theme';
import { Btn, Header, Icon, IconBtn, Rays, RaysFull, Ring, Rise, Screen, Toggle, mix, tween, useK, useLater } from '../ui';

const setIm = (p: Partial<Imposter>) => useApp.setState((s) => ({ im: { ...s.im, ...p } }));
const NO_DEAL = { word: '', cat: '', imp: 0 };

/** New word, new imposter, same players. */
function deal(): void {
  const s = useApp.getState();
  const names = cleanNames(s.settings.names);
  s.save(s.settings.tbOwn ? { names } : { names, tbPlayers: names.length });
  setIm({ deal: dealImposter(names.length, s.im.cat, Math.random, allDecks(s.settings.packs, s.settings.spicy)), turn: 0, pick: -1 });
}

export function Setup() {
  const go = useApp((s) => s.go);
  const names = useApp((s) => s.settings.names);
  const save = useApp((s) => s.save);
  const im = useApp((s) => s.im);
  const packs = useApp((s) => s.settings.packs);
  const ins = useSafeAreaInsets();
  const spicy = useApp((s) => s.settings.spicy);
  const cats = [{ key: SURPRISE, name: SURPRISE }, ...(spicy ? [{ key: 'spicy', name: 'After dark 18+' }] : []), ...packs.map((p) => ({ key: `my:${p.id}`, name: p.name })), ...IMPOSTER_CATS.map((c) => ({ key: c as string, name: c as string }))];
  const label = { fontFamily: F.b8, fontSize: 14, color: C.white, opacity: 0.8, marginTop: 16, marginBottom: 8 } as const;
  return (
    <Screen bg={C.blue} style={{ paddingBottom: 0 }}>
      <Rays size={520} color="rgba(0,0,0,0.11)" style={{ right: -240, top: -260 }} />
      <Header title="Imposter" color={C.white} onBack={() => go('home')} />
      <Rise i={1}><Text style={{ fontFamily: F.b7, fontSize: 15, lineHeight: 20, color: C.white, marginTop: 8 }}>Everyone sees the same secret word. One of you sees nothing, and has to bluff.</Text></Rise>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 + ins.bottom }}>
        <Rise i={2}>
          <Text style={label}>Who's playing? ({names.length})</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {names.map((n, k) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 16, backgroundColor: C.ink, paddingLeft: 14, paddingRight: names.length > IM_MIN ? 0 : 12 }}>
                <TextInput value={n} maxLength={10} selectTextOnFocus accessibilityLabel={`Player ${k + 1} name`} placeholder={`Player ${k + 1}`} placeholderTextColor="rgba(255,244,220,0.4)"
                  onChangeText={(t) => save({ names: names.map((x, j) => (j === k ? t : x)) })}
                  style={{ minWidth: 76, padding: 0, fontFamily: F.b8, fontSize: 17, color: C.cream }} />
                {names.length > IM_MIN ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${n}`} hitSlop={6} onPress={() => { buzz('select'); save({ names: names.filter((_, j) => j !== k) }); }} style={{ width: 38, height: 48, alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
                    <Icon name="x" size={16} />
                  </Pressable>
                ) : null}
              </View>
            ))}
            {names.length < IM_MAX ? (
              <Pressable accessibilityRole="button" onPress={() => { buzz('select'); save({ names: [...names, `Player ${names.length + 1}`] }); }} style={{ height: 48, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.6)', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b8, fontSize: 16, color: C.white }}>+ Add</Text>
              </Pressable>
            ) : null}
          </View>
        </Rise>
        <Rise i={3}>
          <Text style={label}>Words from</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {cats.map((c) => (
              <Pressable key={c.key} accessibilityRole="button" accessibilityState={{ selected: im.cat === c.key }} onPress={() => { buzz('select'); setIm({ cat: c.key }); }}
                style={({ pressed }) => ({ height: 46, paddingHorizontal: 16, borderRadius: 23, justifyContent: 'center', backgroundColor: im.cat === c.key ? C.cream : C.shade, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
                <Text style={{ fontFamily: F.b8, fontSize: 16, color: im.cat === c.key ? C.ink : C.white }}>{c.name}</Text>
              </Pressable>
            ))}
          </View>
        </Rise>
        <Rise i={4}><Toggle label="Tell the imposter the category. Easier for new players." color={C.white} on={im.hint} onPress={() => setIm({ hint: !im.hint })} style={{ marginTop: 18 }} /></Rise>
      </ScrollView>
      <Rise i={5} style={{ position: 'absolute', left: 20 + ins.left, right: 20 + ins.right, bottom: 18 + ins.bottom }}>
        <Btn label="Deal the words" bg={C.cream} onPress={() => { deal(); go('im-pass'); }} />
      </Rise>
    </Screen>
  );
}

export function Pass() {
  const go = useApp((s) => s.go);
  const names = useApp((s) => s.settings.names);
  const im = useApp((s) => s.im);
  const k = useK();
  const d = im.deal ?? NO_DEAL;
  const isImp = im.turn === d.imp;
  const [h, setH] = useState(400);
  const [peeked, setPeeked] = useState(false);
  const shut = useRef(new Animated.Value(0)).current, nextV = useRef(new Animated.Value(0)).current;
  const last = im.turn >= names.length - 1;
  // The round starts when the first player gets the phone. This screen opens again for each player.
  useEffect(() => {
    const s = useApp.getState();
    if (s.im.turn === 0) startFeature({ feature: 'imposter', deck: deckId([s.im.cat]), players: s.settings.names.length, round: s.rounds + 1, spicy: s.settings.spicy });
  }, []);
  // The shutter is up only while a thumb holds it. Both cards are the same colour,
  // so in a dark room the glow does not give the imposter away.
  const open = () => { sfx('shutter'); buzz('light'); tween(shut, 1, 300).start(); };
  const close = () => {
    tween(shut, 0, 500, BACK).start();
    if (!peeked) { setPeeked(true); tween(nextV, 1, 300, BACK).start(); }
  };
  return (
    <Screen style={{ alignItems: 'center' }}>
      <Rise style={{ flexDirection: 'row', gap: 7 }}>
        {names.map((_, i) => <View key={i} style={{ width: 22, height: 7, borderRadius: 4, backgroundColor: i < im.turn ? C.blue : i === im.turn ? C.cream : C.ink3 }} />)}
      </Rise>
      <Rise i={1} style={{ alignItems: 'center', alignSelf: 'stretch' }}>
        <Text style={{ fontFamily: F.b7, fontSize: 16, color: C.mute, marginTop: 18 }}>Pass the phone to</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.anton, fontSize: 92 * k, lineHeight: 100 * k, color: C.cream, textTransform: 'uppercase', textAlign: 'center' }}>{names[im.turn]}</Text>
      </Rise>
      <Rise i={2} style={{ flex: 1, alignSelf: 'stretch', marginVertical: 16 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Hold to peek at your word" onPressIn={open} onPressOut={close} onLayout={(e) => setH(e.nativeEvent.layout.height)}
          style={{ flex: 1, borderRadius: 30, borderWidth: 4, borderColor: C.gold, backgroundColor: C.ink2, overflow: 'hidden' }}>
          <View style={{ height: '62%', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, gap: 6 }}>
            <Text style={{ fontFamily: F.b7, fontSize: 16, color: C.gold }}>{isImp ? 'You are the' : 'Your word'}</Text>
            <Text numberOfLines={2} adjustsFontSizeToFit style={{ fontFamily: F.anton, fontSize: 80 * k, lineHeight: 84 * k, color: C.cream, textTransform: 'uppercase', textAlign: 'center' }}>{isImp ? 'Imposter' : d.word}</Text>
            <Text style={{ fontFamily: F.b7, fontSize: 16, color: C.mute, textAlign: 'center' }}>{isImp ? (im.hint ? `The category is ${d.cat}. Blend in.` : 'No hints. Listen and bluff.') : `Category: ${d.cat}`}</Text>
          </View>
          <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#291f36', transform: [{ translateY: mix(shut, 0, -h * 0.97) }] }}>
            {Array.from({ length: Math.ceil(h / 28) }, (_, i) => <View key={i} style={{ height: 24, marginBottom: 4, backgroundColor: '#3b2f4c' }} />)}
            <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Text style={{ fontFamily: F.anton, fontSize: 44 * k, color: C.gold, textTransform: 'uppercase' }}>Hold to peek</Text>
              <Text style={{ fontFamily: F.b7, fontSize: 15, color: C.mute }}>Cover the screen. Let go to hide.</Text>
            </View>
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 18, backgroundColor: C.gold }} />
          </Animated.View>
        </Pressable>
      </Rise>
      <Animated.View pointerEvents={peeked ? 'auto' : 'none'} style={{ alignSelf: 'stretch', opacity: nextV, transform: [{ translateY: mix(nextV, 16, 0) }] }}>
        <Btn label={last ? 'Everyone has seen it' : 'Hidden. Pass it on'} onPress={() => { if (last) go('im-talk'); else { setIm({ turn: im.turn + 1 }); go('im-pass'); } }} />
      </Animated.View>
    </Screen>
  );
}

const TALK_SECS = 120;
export function Talk() {
  const go = useApp((s) => s.go);
  const names = useApp((s) => s.settings.names);
  const k = useK();
  const first = useRef(pick(names)).current;
  const [left, setLeft] = useState(TALK_SECS);
  useEffect(() => {
    const end = Date.now() + TALK_SECS * 1000;
    const t = setInterval(() => {
      const l = Math.max(0, (end - Date.now()) / 1000);
      setLeft(l);
      if (l <= 0) { clearInterval(t); sfx('time'); buzz('error'); }
    }, 250);
    return () => clearInterval(t);
  }, []);
  return (
    <Screen bg={C.blue} style={{ alignItems: 'center' }}>
      <Rays size={520} color="rgba(0,0,0,0.11)" style={{ right: -240, top: -260 }} />
      <Rise><Text style={{ fontFamily: F.anton, fontSize: 88 * k, lineHeight: 92 * k, color: C.white, textTransform: 'uppercase', textAlign: 'center', marginTop: 18 }}>Talk it{'\n'}out</Text></Rise>
      <Rise i={1}><Text style={{ fontFamily: F.b7, fontSize: 18, lineHeight: 25, color: C.white, textAlign: 'center', marginTop: 12 }}><Text style={{ fontFamily: F.b8, color: C.gold }}>{first}</Text> starts. Go round the circle: one clue word each, twice.</Text></Rise>
      <Rise i={2} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 230, height: 230, alignItems: 'center', justifyContent: 'center' }}>
          <Ring size={230} stroke={14} p={left / TALK_SECS} color={C.cream} />
          <Text style={{ fontFamily: F.anton, fontSize: 74, color: C.white, fontVariant: ['tabular-nums'] }}>{left <= 0 ? 'Vote!' : clock(left)}</Text>
        </View>
      </Rise>
      <Rise i={3} style={{ alignSelf: 'stretch' }}><Btn label="Time to vote" bg={C.cream} onPress={() => go('im-vote')} /></Rise>
    </Screen>
  );
}

export function Vote() {
  const go = useApp((s) => s.go);
  const names = useApp((s) => s.settings.names);
  const k = useK();
  const [sel, setSel] = useState(-1);
  return (
    <Screen bg={C.blue}>
      <Rise><Text style={{ fontFamily: F.anton, fontSize: 60 * k, lineHeight: 64 * k, color: C.white, textTransform: 'uppercase', marginTop: 10 }}>Who is the imposter?</Text></Rise>
      <Rise i={1}><Text style={{ fontFamily: F.b7, fontSize: 16, lineHeight: 21, color: C.white, marginTop: 8 }}>Count to three, then everybody point. Tap whoever gets the most fingers.</Text></Rise>
      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'center', rowGap: 10, paddingVertical: 14 }}>
        {names.map((n, i) => (
          <Rise key={i} i={2 + i * 0.8} style={{ width: '48.5%' }}>
            <Pressable accessibilityRole="button" accessibilityState={{ selected: sel === i }} onPress={() => { setSel(i); sfx('tap'); buzz('select'); }}
              style={({ pressed }) => ({ height: 76, borderRadius: 20, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: sel === i ? C.red : C.ink, transform: [{ rotate: sel === i ? '-2deg' : '0deg' }, { scale: pressed ? 0.96 : 1 }] })}>
              <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.anton, fontSize: 30, color: sel === i ? C.ink : C.cream, textTransform: 'uppercase' }}>{n}</Text>
            </Pressable>
          </Rise>
        ))}
      </ScrollView>
      <Btn label={sel < 0 ? 'Pick someone' : `Reveal ${names[sel]}`} disabled={sel < 0} bg={C.cream} onPress={() => { setIm({ pick: sel }); go('im-reveal'); }} />
    </Screen>
  );
}

// Heartbeats before the reveal, each sooner than the last. assets/sfx/drum.wav has the same times.
const BEATS = [0, 650, 1200, 1650, 2000, 2280];
type Stage = 'drum' | 'caught' | 'innocent' | 'escaped';
const STAGE = {
  drum: { bg: C.ink, fg: C.cream, text: '' },
  caught: { bg: C.green, fg: C.ink, text: 'The imposter!' },
  innocent: { bg: C.cream, fg: C.ink, text: 'Innocent' },
  escaped: { bg: C.red, fg: C.ink, text: 'was the imposter' },
};

export function Reveal() {
  const out = useApp((s) => s.out);
  const names = useApp((s) => s.settings.names);
  const im = useApp((s) => s.im);
  const ins = useSafeAreaInsets();
  const k = useK();
  const later = useLater();
  const d = im.deal ?? NO_DEAL;
  const accused = im.pick < 0 ? d.imp : im.pick;
  const caught = accused === d.imp;
  const [stage, setStage] = useState<Stage>('drum');
  const [done, setDone] = useState(false);
  const beat = useRef(new Animated.Value(1)).current, ring = useRef(new Animated.Value(1)).current;
  const slam = useRef(new Animated.Value(0)).current, shake = useRef(new Animated.Value(0)).current, end = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const hit = (s: Stage) => {
      setStage(s);
      slam.setValue(0); tween(slam, 1, 550, BACK).start();
      Animated.sequence([-12, 10, -7, 4, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 90, easing: Easing.linear, useNativeDriver: true }))).start();
    };
    const finish = () => later(900, () => { setDone(true); tween(end, 1, 500).start(); });
    finishFeature();
    endRound();
    later(500, () => sfx('drum'));
    BEATS.forEach((ms) => later(500 + ms, () => {
      beat.setValue(1.16); tween(beat, 1, 300).start();
      ring.setValue(0); tween(ring, 1, 700).start();
      buzz('light');
    }));
    later(3300, () => {
      if (caught) { hit('caught'); sfx('caught'); buzz('success'); finish(); return; }
      hit('innocent'); sfx('innocent'); buzz('error');
      later(1500, () => { hit('escaped'); sfx('escaped'); buzz('heavy'); finish(); });
    });
    return () => stopSfx('drum');
    // Runs once: the reveal is one fixed sequence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const st = STAGE[stage];
  const name = stage === 'escaped' ? names[d.imp] : names[accused];
  const word = <Text style={{ fontFamily: F.b8, color: st.bg, backgroundColor: C.ink }}> {d.word} </Text>;
  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX: shake }] }}>
      <Screen bg={st.bg} style={{ alignItems: 'center', justifyContent: 'center' }}>
        {stage !== 'drum' ? <RaysFull color="rgba(0,0,0,0.13)" secs={20} /> : null}
        <Animated.View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, borderWidth: 10, borderColor: C.gold, opacity: stage === 'drum' ? mix(ring, 0.9, 0) : 0, transform: [{ scale: mix(ring, 0.3, 3.4) }] }} />
        {stage === 'drum' ? <Text style={{ fontFamily: F.b7, fontSize: 20, color: C.mute }}>You voted for</Text> : null}
        <Animated.View style={{ alignSelf: 'stretch', transform: [{ scale: beat }] }}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.anton, fontSize: 96 * k, lineHeight: 102 * k, color: st.fg, textTransform: 'uppercase', textAlign: 'center' }}>{name}</Text>
        </Animated.View>
        {stage === 'drum' ? <Text style={{ fontFamily: F.shri, fontSize: 40 * k, color: C.gold }}>is...</Text> : (
          <Animated.View style={{ alignSelf: 'stretch', opacity: slam.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }), transform: [{ scale: mix(slam, 2.2, 1) }, { rotate: slam.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '0deg'] }) }] }}>
            <Text numberOfLines={2} adjustsFontSizeToFit style={{ fontFamily: F.anton, fontSize: (stage === 'escaped' ? 64 : 80) * k, lineHeight: (stage === 'escaped' ? 68 : 84) * k, color: st.fg, textTransform: 'uppercase', textAlign: 'center' }}>{st.text}</Text>
          </Animated.View>
        )}
        {done ? (
          <Animated.View style={{ opacity: end, transform: [{ translateY: mix(end, 28, 0) }] }}>
            <Text style={{ fontFamily: F.b7, fontSize: 18, lineHeight: 26, color: st.fg, textAlign: 'center', marginTop: 18 }}>
              {caught ? <>Caught. The word was{word}.{'\n'}{names[accused]} gets one guess at the word to steal the win.</> : <>Got away with it. The word was{word}.</>}
            </Text>
          </Animated.View>
        ) : null}
        {done ? (
          <Animated.View style={{ position: 'absolute', left: 20 + ins.left, right: 20 + ins.right, bottom: 18 + ins.bottom, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: end, transform: [{ translateY: mix(end, 28, 0) }] }}>
            <Btn label="Play again" bg={C.cream} style={{ flex: 1 }} onPress={() => { deal(); out('im-pass'); }} />
            <IconBtn name="set" label="Change players" size={66} color={C.ink} onPress={() => out('im-setup')} />
            <IconBtn name="home" label="Home" size={66} color={C.ink} onPress={() => out('home')} />
          </Animated.View>
        ) : null}
      </Screen>
    </Animated.View>
  );
}
