import { Easing, Platform } from 'react-native';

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

/**
 * Style for the two display fonts. Use it for every Anton and Shrikhand text, never fontFamily directly.
 * An iPhone cuts glyphs at the edge of the text box: Anton's capitals lose their tops when the line height is
 * tight, and Shrikhand's slant sticks out past its measured width. So on iOS the box gets padding, and the
 * same negative margin keeps the layout where it was. Android does not cut, and gets the plain style.
 * A top margin goes in as `marginTop` here: one set after the spread would undo the correction.
 * iOS also takes a short line height off the top only, where Android takes half from each end, so the glyphs
 * sit higher on iOS by half the shortfall. `natural` is the font's own line height in em (hhea ascent plus
 * descent); the text is pushed down by that half so both platforms draw it at the same place.
 */
function display(fontFamily: string, side: number, natural: number) {
  return (fontSize: number, lineHeight?: number, marginTop = 0) => {
    const base = { fontFamily, fontSize, ...(lineHeight ? { lineHeight } : {}), ...(marginTop ? { marginTop } : {}) };
    if (Platform.OS !== 'ios') return base;
    const v = Math.ceil(fontSize * 0.25), h = Math.ceil(fontSize * side);
    const s = lineHeight ? Math.max(0, Math.round((fontSize * natural - lineHeight) / 2)) : 0;
    return { ...base, paddingTop: v + s, marginTop: marginTop - v, paddingBottom: h, marginBottom: -h - s, paddingHorizontal: h, marginHorizontal: -h };
  };
}
export const anton = display(F.anton, 0, 1.505);
export const shri = display(F.shri, 0.2, 1.458);

/** Fast start, soft landing: every entrance. */
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
/** Overshoot: slams, pops and landings. */
export const BACK = Easing.bezier(0.34, 1.56, 0.64, 1);
