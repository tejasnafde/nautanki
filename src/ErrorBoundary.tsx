// Catches an error while a screen draws and shows a plain screen in its place.
// It uses no shared UI pieces, since one of those may be what broke.
import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { BRAND } from './brand';
import { track, type Screen } from './events';
import { openMail } from './report';
import { recordError } from './telemetry';
import { C, F } from './theme';

interface Props {
  /** The screen that is open now, for the report. */
  screen: () => Screen;
  onHome: () => void;
  children?: React.ReactNode;
}
interface State { failed: boolean; noMail: boolean }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { failed: false, noMail: false };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  componentDidCatch(error: unknown): void {
    const screen = this.props.screen();
    recordError(error, screen);
    track('error_shown', { screen });
  }

  retry = (): void => this.setState({ failed: false, noMail: false });
  home = (): void => { this.props.onHome(); this.retry(); };
  report = (): void => { void openMail('Problem').then((ok) => { if (!ok) this.setState({ noMail: true }); }); };

  render(): React.ReactNode {
    if (!this.state.failed) return this.props.children;
    const button = (label: string, onPress: () => void, main = false) => (
      <Pressable accessibilityRole="button" onPress={onPress} style={{ alignSelf: 'stretch', maxWidth: 420, minHeight: 52, borderRadius: 18, marginTop: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: main ? C.gold : C.ink3 }}>
        <Text style={{ fontFamily: F.b8, fontSize: 17, color: main ? C.ink : C.cream }}>{label}</Text>
      </Pressable>
    );
    return (
      <ScrollView style={{ flex: 1, backgroundColor: C.ink }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 32, paddingVertical: 40 }}>
        <Text accessibilityRole="header" style={{ fontFamily: F.b8, fontSize: 28, color: C.cream }}>Something went wrong</Text>
        <Text style={{ fontFamily: F.b6, fontSize: 16, lineHeight: 22, color: C.mute, marginTop: 8, marginBottom: 14 }}>This screen stopped working. Your settings are safe.</Text>
        {button('Try again', this.retry, true)}
        {button('Go home', this.home)}
        {button('Report a problem', this.report)}
        {this.state.noMail ? <Text selectable style={{ fontFamily: F.b6, fontSize: 14, lineHeight: 20, color: C.mute, marginTop: 14 }}>No mail app opened. Write to {BRAND.email}</Text> : null}
      </ScrollView>
    );
  }
}
