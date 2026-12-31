// Shared pieces: the look of the prototype (design/screens.html) in React Native.
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { buzz } from './fx';
import { BACK, C, EXPO, F, anton } from './theme';

/** Sizes in the design are for a 390 point wide phone. Multiply by this on other phones. */
export function useK(): number {
  const { width, height } = useWindowDimensions();
  return Math.max(0.82, Math.min(1.35, Math.min(width, height) / 390));
}

/** setTimeout that is cleared when the screen goes away. */
export function useLater(): (ms: number, fn: () => void) => void {
  const ids = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return useCallback((ms, fn) => { ids.current.push(setTimeout(fn, ms)); }, []);
}

export const tween = (v: Animated.Value, toValue: number, duration: number, easing = EXPO, delay = 0) =>
  Animated.timing(v, { toValue, duration, easing, delay, useNativeDriver: true });
export const mix = (v: Animated.Value, from: number, to: number) => v.interpolate({ inputRange: [0, 1], outputRange: [from, to] });

/** A value that runs 0 to 1 once when the component appears. */
export function useEnter(duration = 550, delay = 0, easing = EXPO): Animated.Value {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { tween(v, 1, duration, easing, delay).start(); }, [v, duration, delay, easing]);
  return v;
}

/** Entrance: each chunk of a screen rises in, one after the other. */
export function Rise({ i = 0, style, children }: { i?: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const v = useEnter(550, i * 60);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: mix(v, 28, 0) }, { scale: mix(v, 0.96, 1) }] }]}>{children}</Animated.View>;
}

/** Slowly turning sunburst behind the content. */
export function Rays({ size, color = 'rgba(0,0,0,0.12)', secs = 50, style }: { size: number; color?: string; secs?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: secs * 1000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v, secs]);
  const d = useMemo(() => {
    let p = '';
    for (let k = 0; k < 20; k++) {
      const a0 = (k * 18 * Math.PI) / 180, a1 = ((k * 18 + 9) * Math.PI) / 180;
      p += `M50 50L${50 + 50 * Math.cos(a0)} ${50 + 50 * Math.sin(a0)}A50 50 0 0 1 ${50 + 50 * Math.cos(a1)} ${50 + 50 * Math.sin(a1)}Z`;
    }
    return p;
  }, []);
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size, transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100"><Path d={d} fill={color} /></Svg>
    </Animated.View>
  );
}

/** Rays centred on the screen, big enough to cover it. */
export function RaysFull({ color, secs }: { color?: string; secs?: number }) {
  const { width, height } = useWindowDimensions();
  const size = Math.hypot(width, height) * 1.1;
  return <Rays size={size} color={color} secs={secs} style={{ left: (width - size) / 2, top: (height - size) / 2 }} />;
}

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  set: 'M4 7h8M18 7h2M4 17h2M12 17h8M12.4 7a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0M6.4 17a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  pause: 'M9 6v12M15 6v12',
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z',
  next: 'M9 5l7 7-7 7',
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24, color = C.cream, width = 2.6 }: { name: IconName; size?: number; color?: string; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={ICONS[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconBtn({ name, onPress, bg = C.shade, color = C.cream, size = 48, label, style }: { name: IconName; onPress: () => void; bg?: string; color?: string; size?: number; label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={onPress}
      style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.96 : 1 }] }, style]}>
      <Icon name={name} color={color} />
    </Pressable>
  );
}

/** The poster button: thick outline, hard shadow, sinks when pressed. */
export function Btn({ label, onPress, bg = C.gold, fg = C.ink, disabled, flat, height = 66, size = 27, style }: { label: string; onPress: () => void; bg?: string; fg?: string; disabled?: boolean; flat?: boolean; height?: number; size?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={() => { buzz('light'); onPress(); }}
      style={({ pressed }) => [
        { height, paddingHorizontal: 22, borderRadius: 22, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 },
        flat ? { transform: [{ scale: pressed ? 0.96 : 1 }] } : { borderWidth: 3, borderColor: C.black, boxShadow: pressed || disabled ? '0px 2px 0px #000000' : '0px 6px 0px #000000', transform: [{ translateY: pressed ? 4 : 0 }] },
        style,
      ]}>
      <Text numberOfLines={1} adjustsFontSizeToFit style={{ ...anton(size), color: fg, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
    </Pressable>
  );
}

/**
 * Text with a hard offset shadow, drawn as a second copy so it is the same on both platforms.
 * The copy sits in a moved box of the same size, so it is laid out exactly like the text above it. Placing
 * the copy itself with left and right broke on iOS, where the display style carries padding and margins.
 */
export function Pop({ text, style, shadow, d = 4, fit }: { text: string; style: TextStyle; shadow: string; d?: number; fit?: boolean }) {
  const lines = fit ? { numberOfLines: 1, adjustsFontSizeToFit: true } : {};
  return (
    <View>
      <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, transform: [{ translateX: d }, { translateY: d }] }}>
        <Text {...lines} style={[style, { color: shadow }]}>{text}</Text>
      </View>
      <Text {...lines} style={style}>{text}</Text>
    </View>
  );
}

export function Seg<T extends string | number>({ options, value, onChange, on = C.ink, onText = C.cream, text = C.ink, bg = C.shade, height = 44, style }: { options: { label: string; value: T }[]; value: T; onChange: (v: T) => void; on?: string; onText?: string; text?: string; bg?: string; height?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', padding: 4, borderRadius: 18, backgroundColor: bg, gap: 4 }, style]}>
      {options.map((o) => (
        <Pressable key={String(o.value)} accessibilityRole="button" accessibilityState={{ selected: o.value === value }} onPress={() => { buzz('select'); onChange(o.value); }}
          style={({ pressed }) => ({ flex: 1, height, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: o.value === value ? on : 'transparent', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
          <Text numberOfLines={1} style={{ fontFamily: F.b8, fontSize: 16, color: o.value === value ? onText : text }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Toggle({ on, onPress, label, color = C.cream, off = 'rgba(0,0,0,0.25)', style }: { on: boolean; onPress: () => void; label: string; color?: string; off?: string; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { tween(v, on ? 1 : 0, 250, BACK).start(); }, [v, on]);
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: on }} onPress={() => { buzz('select'); onPress(); }} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }, style]}>
      <Text style={{ flex: 1, fontFamily: F.b7, fontSize: 16, lineHeight: 21, color }}>{label}</Text>
      <View style={{ width: 54, height: 32, borderRadius: 16, backgroundColor: on ? C.green : off, padding: 4 }}>
        <Animated.View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.white, transform: [{ translateX: mix(v, 0, 22) }] }} />
      </View>
    </Pressable>
  );
}

/** Shown wherever spicy mode changes what appears, so nobody forgets it is on. */
export function SpicyBadge({ label = 'Spicy on' }: { label?: string }) {
  return (
    <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99, backgroundColor: C.red, transform: [{ rotate: '-3deg' }] }}>
      <Text style={{ fontFamily: F.b8, fontSize: 12, color: C.ink }}>{label}</Text>
    </View>
  );
}

/** A screen: fills the phone, keeps clear of notches, clips the decorations. */
export function Screen({ bg = C.ink, pad = 20, style, children }: { bg?: string; pad?: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={[{ flex: 1, backgroundColor: bg, overflow: 'hidden', paddingTop: ins.top + 14, paddingBottom: ins.bottom + 18, paddingLeft: ins.left + pad, paddingRight: ins.right + pad }, style]}>
      {children}
    </View>
  );
}

/** Back button and title, the top of every menu screen. */
export function Header({ title, onBack, color = C.ink, btn = C.shade }: { title: string; onBack: () => void; color?: string; btn?: string }) {
  const k = useK();
  return (
    <Rise style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <IconBtn name="back" label="Back" onPress={onBack} bg={btn} color={color} />
      <Text numberOfLines={1} adjustsFontSizeToFit style={{ flex: 1, ...anton(40 * k), color, textTransform: 'uppercase' }}>{title}</Text>
    </Rise>
  );
}

/** A ring that fills: the hold button and the discussion timer. `p` runs 0 to 1. */
const ACircle = Animated.createAnimatedComponent(Circle);
export function Ring({ size, stroke, p, color, track = 'rgba(0,0,0,0.2)' }: { size: number; stroke: number; p: Animated.Value | number; color: string; track?: string }) {
  const r = (size - stroke) / 2, len = 2 * Math.PI * r;
  const offset = typeof p === 'number' ? len * (1 - p) : p.interpolate({ inputRange: [0, 1], outputRange: [len, 0] });
  return (
    <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
      <ACircle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} strokeLinecap="round" fill="none" strokeDasharray={`${len}`} strokeDashoffset={offset} />
    </Svg>
  );
}
