// Sound and vibration. Every beat in a game has both, plus a colour change,
// so it still reads in a loud room. Files come from scripts/gen-sfx.mjs.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useApp } from './store';

const SRC = {
  tap: require('../assets/sfx/tap.wav'), count: require('../assets/sfx/count.wav'), go: require('../assets/sfx/go.wav'),
  ok: require('../assets/sfx/ok.wav'), pass: require('../assets/sfx/pass.wav'), tick: require('../assets/sfx/tick.wav'),
  time: require('../assets/sfx/time.wav'), land: require('../assets/sfx/land.wav'), jackpot: require('../assets/sfx/jackpot.wav'),
  shutter: require('../assets/sfx/shutter.wav'), caught: require('../assets/sfx/caught.wav'), escaped: require('../assets/sfx/escaped.wav'),
  innocent: require('../assets/sfx/innocent.wav'), spin: require('../assets/sfx/spin.wav'), drum: require('../assets/sfx/drum.wav'),
} as const;
export type Sfx = keyof typeof SRC;

const players: Partial<Record<Sfx, AudioPlayer>> = {};
let modeSet = false;

export function sfx(name: Sfx): void {
  if (!useApp.getState().settings.sound) return;
  try {
    if (!modeSet) {
      modeSet = true;
      void setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    }
    const p = (players[name] ??= createAudioPlayer(SRC[name]));
    void Promise.resolve(p.seekTo(0)).catch(() => {});
    p.play();
  } catch {
    // sound must never break a game
  }
}

export function stopSfx(name: Sfx): void {
  try {
    players[name]?.pause();
  } catch {
    // ignore
  }
}

export type Buzz = 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'select';
export function buzz(kind: Buzz): void {
  if (!useApp.getState().settings.buzz) return;
  const done = () => {};
  if (kind === 'select') void Haptics.selectionAsync().catch(done);
  else if (kind === 'success') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(done);
  else if (kind === 'error') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(done);
  else void Haptics.impactAsync(kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Heavy).catch(done);
}
