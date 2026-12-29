import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { track } from '../events';
import { PACK_MIN, packReady, parsePack } from '../logic';
import { useApp } from '../store';
import { C, F } from '../theme';
import { Btn, Header, Rise, Screen } from '../ui';

/** Make or change one of the user's own packs. Typed or pasted, one card per line. Saved on the phone only. */
export function PackEditor() {
  const go = useApp((s) => s.go);
  const save = useApp((s) => s.save);
  const packs = useApp((s) => s.settings.packs);
  const picked = useApp((s) => s.settings.picked);
  const id = useApp((s) => s.editPack);
  const old = packs.find((p) => p.id === id);
  const [name, setName] = useState(old?.name ?? '');
  const [text, setText] = useState(old?.words.join('\n') ?? '');
  const words = parsePack(text);
  const n = words.length;
  const field = { borderRadius: 18, backgroundColor: C.ink, color: C.cream, paddingHorizontal: 16, paddingVertical: 14, fontFamily: F.b7, fontSize: 17 } as const;
  const label = { fontFamily: F.b8, fontSize: 14, color: C.ink, opacity: 0.75, marginTop: 16, marginBottom: 8 } as const;
  const done = () => {
    const pack = { id: old?.id ?? Date.now().toString(36), name: name.trim(), words };
    // A new pack is picked straight away: the user made it to play it.
    save(old ? { packs: packs.map((p) => (p.id === old.id ? pack : p)) } : { packs: [pack, ...packs], picked: [...picked, `my:${pack.id}`] });
    if (!old) track('custom_pack_created', { words: n });
    go('fh-decks');
  };
  const remove = () => {
    if (!old) return;
    save({ packs: packs.filter((p) => p.id !== old.id), picked: picked.filter((k) => k !== `my:${old.id}`) });
    go('fh-decks');
  };
  return (
    <Screen bg={C.gold}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header title={old ? 'Edit pack' : 'New pack'} onBack={() => go('fh-decks')} />
        <Rise i={1}>
          <Text style={label}>Pack name</Text>
          <TextInput value={name} onChangeText={setName} maxLength={18} placeholder="Office gossip" placeholderTextColor="rgba(255,244,220,0.35)" accessibilityLabel="Pack name" style={field} />
        </Rise>
        <Rise i={2} style={{ flex: 1 }}>
          <Text style={label}>Cards, one per line. Type them or paste a list.</Text>
          <TextInput value={text} onChangeText={setText} multiline textAlignVertical="top" autoCapitalize="sentences" accessibilityLabel="Cards, one per line"
            placeholder={"Rohit's driving\nMonday standup\nThe broken coffee machine"} placeholderTextColor="rgba(255,244,220,0.35)" style={[field, { flex: 1, lineHeight: 25 }]} />
        </Rise>
        <Rise i={3}>
          <Text style={{ fontFamily: F.b8, fontSize: 14, color: C.ink, marginVertical: 12 }}>
            {n === 0 ? `No cards yet. A pack needs at least ${PACK_MIN}.` : n < PACK_MIN ? `${n} card${n > 1 ? 's' : ''}. Add ${PACK_MIN - n} more to play.` : `${n} cards. They stay on this phone only.`}
          </Text>
        </Rise>
        <Rise i={4} style={{ flexDirection: 'row', gap: 12 }}>
          <Btn label="Save pack" bg={C.ink} fg={C.gold} disabled={!packReady(name, words)} style={{ flex: 1 }} onPress={done} />
          {old ? <Btn label="Delete" flat bg={C.shade} onPress={remove} /> : null}
        </Rise>
      </KeyboardAvoidingView>
    </Screen>
  );
}
