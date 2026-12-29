import { Easing } from 'react-native';

export const C = {
  ink: '#120d18', ink2: '#1e1728', ink3: '#2f2540', cream: '#fff4dc', mute: 'rgba(255,244,220,0.66)',
  gold: '#ffb81c', pink: '#ff2d78', blue: '#2f6bff', green: '#12c470', red: '#ff4a2e', black: '#000000', white: '#ffffff',
  shade: 'rgba(0,0,0,0.18)',
} as const;

// Anton: anything read across a room. Shrikhand: the wordmark and big numbers. Bricolage: everything else.
export const F = {
  anton: 'Anton_400Regular', shri: 'Shrikhand_400Regular',
  b6: 'BricolageGrotesque_600SemiBold', b7: 'BricolageGrotesque_700Bold', b8: 'BricolageGrotesque_800ExtraBold',
} as const;

/** Fast start, soft landing: every entrance. */
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
/** Overshoot: slams, pops and landings. */
export const BACK = Easing.bezier(0.34, 1.56, 0.64, 1);
