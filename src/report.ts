// The mail draft for feedback and problem reports.
import * as Device from 'expo-device';
import { Linking, Platform } from 'react-native';
import { BRAND } from './brand';
import { track } from './events';

export type MailKind = 'Feedback' | 'Problem';

/** A mail draft to the owner. A problem report lists the app and phone details in the draft, where the user can delete them. */
function mailto(kind: MailKind): string {
  const details = kind === 'Problem' ? `\n\n---\nApp ${BRAND.version}\n${Device.osName ?? Platform.OS} ${Device.osVersion ?? Platform.Version}${Device.modelName ? `\n${Device.modelName}` : ''}` : '';
  return `mailto:${BRAND.email}?subject=${encodeURIComponent(`[${BRAND.name}] ${kind}`)}&body=${encodeURIComponent(details)}`;
}

/** Opens the draft. False when no mail app opened; the caller then shows the address. */
export async function openMail(kind: MailKind): Promise<boolean> {
  try {
    await Linking.openURL(mailto(kind));
  } catch {
    return false;
  }
  if (kind === 'Feedback') track('feedback_opened');
  else track('problem_report_opened');
  return true;
}
