/**
 * GSV NFC Module
 *
 * Uses native platform NFC APIs via Expo Modules API (expo-modules-core):
 *  - iOS  : CoreNFC  (NFCNDEFReaderSession)
 *  - Android: android.nfc.NfcAdapter
 *
 * No third-party npm packages are needed.
 * Native code: modules/nfc/ios/GsvNfcModule.swift
 *              modules/nfc/android/GsvNfcModule.kt
 *
 * Requires a Development Build – run:
 *   npx expo prebuild
 *   eas build --profile development --platform ios
 */

import { requireOptionalNativeModule, EventEmitter } from 'expo-modules-core';
import { Platform } from 'react-native';

// Will be null in Expo Go or before prebuild – never throws
const GsvNfc = requireOptionalNativeModule('GsvNfc');

const emitter = GsvNfc ? new EventEmitter(GsvNfc) : null;

export type NfcTagResult = {
  /** NDEF records as raw hex strings */
  records: string[];
  /** Tag serial / UID (hex) */
  uid?: string;
};

export type NfcError = {
  code: string;
  message: string;
};

/** Returns true when the device hardware supports NFC */
export async function isNfcSupported(): Promise<boolean> {
  if (!GsvNfc) return false;
  return GsvNfc.isSupported();
}

/** Returns true when NFC is enabled in device settings (Android only) */
export async function isNfcEnabled(): Promise<boolean> {
  if (Platform.OS !== 'android' || !GsvNfc) return true;
  return GsvNfc.isEnabled();
}

/**
 * Start an NFC scanning session.
 * Resolves with the first tag that is read.
 * Rejects when the user cancels or an error occurs.
 *
 * @param alertMessage – shown in the iOS NFC sheet (ignored on Android)
 */
export function startNfcScan(
  alertMessage = 'Hold din telefon op mod NFC-mærket'
): Promise<NfcTagResult> {
  if (!GsvNfc) {
    return Promise.reject({
      code: 'NOT_AVAILABLE',
      message:
        'NFC native module er ikke tilgængeligt. Kør `npx expo prebuild` og byg en dev client.',
    } satisfies NfcError);
  }
  return GsvNfc.startScan(alertMessage);
}

/** Cancel an in-progress scan session */
export function cancelNfcScan(): void {
  GsvNfc?.cancelScan?.();
}

/**
 * Subscribe to background tag discoveries on Android
 * (foreground dispatch – tag tapped without an active session).
 */
export function onTagDiscovered(
  callback: (tag: NfcTagResult) => void
): () => void {
  if (!emitter) return () => {};
  const sub = emitter.addListener('GsvNfc:tagDiscovered', callback);
  return () => sub.remove();
}
