/**
 * Scan Tab – NFC scanner screen
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from 'react-native-bottom-tabs';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { requireOptionalNativeModule } from 'expo-modules-core';
import {
  startNfcScan,
  cancelNfcScan,
  isNfcSupported,
  isNfcEnabled,
  type NfcTagResult,
} from '@/modules/nfc';
import { GSV } from '@/constants/Colors';
import { ScreenHeader } from '@/components/shared/ScreenHeader';

type ScanState = 'idle' | 'scanning' | 'success' | 'error';

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [tagResult, setTagResult] = useState<NfcTagResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [nfcAvailable, setNfcAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const rawModule = requireOptionalNativeModule('GsvNfc');
      if (!rawModule) { setNfcAvailable(false); return; }

      const supported = await isNfcSupported();
      if (!supported) { setNfcAvailable(false); return; }

      if (Platform.OS === 'android') {
        const enabled = await isNfcEnabled();
        if (!enabled) { setNfcAvailable(false); return; }
      }

      setNfcAvailable(true);
    })();
  }, []);

  const handleScan = useCallback(async () => {
    setScanState('scanning');
    setTagResult(null);
    setErrorMessage('');
    try {
      const result = await startNfcScan('Hold telefonen op mod NFC-mærket på udstyret');
      setTagResult(result);
      setScanState('success');
    } catch (err: any) {
      if (err?.code === 'CANCELLED') {
        setScanState('idle');
      } else {
        const code = err?.code ? ` [${err.code}]` : '';
        setErrorMessage((err?.message ?? 'Ukendt NFC-fejl') + code);
        setScanState('error');
      }
    }
  }, []);

  const handleCancel = useCallback(() => {
    cancelNfcScan();
    setScanState('idle');
  }, []);

  const handleReset = useCallback(() => {
    setScanState('idle');
    setTagResult(null);
    setErrorMessage('');
  }, []);

  const header = <ScreenHeader title="Scan" topInset={insets.top} />;

  // --- Loading ---
  if (nfcAvailable === null) {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.centered}>
          <ActivityIndicator color={GSV.primaryGreen500} />
        </View>
      </View>
    );
  }

  // --- Unavailable ---
  if (!nfcAvailable) {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.centered}>
          <MaterialCommunityIcons name="wifi-off" size={64} color={GSV.concrete500} />
          <Text style={styles.unavailableTitle}>NFC ikke tilgængeligt</Text>
          <Text style={styles.unavailableSub}>
            {Platform.OS === 'android'
              ? 'Aktivér NFC i enhedens indstillinger.'
              : 'Denne enhed understøtter ikke NFC.'}
          </Text>
        </View>
      </View>
    );
  }

  // --- Scanning ---
  if (scanState === 'scanning') {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.centered}>
          <View style={styles.nfcRing}>
            <MaterialCommunityIcons name="nfc" size={64} color={GSV.primaryGreen500} />
          </View>
          <Text style={styles.scanningTitle}>Klar til scanning…</Text>
          <Text style={styles.scanningHint}>Hold telefonen tæt på NFC-mærket</Text>
          <Pressable style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>Annuller</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // --- Success ---
  if (scanState === 'success' && tagResult) {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.centered}>
          <MaterialCommunityIcons name="check-circle-outline" size={64} color={GSV.greenSignal} />
          <Text style={styles.successTitle}>Tag læst!</Text>
          {tagResult.uid ? <Text style={styles.tagInfo}>UID: {tagResult.uid}</Text> : null}
          {tagResult.records.length > 0 && (
            <View style={styles.recordsBox}>
              <Text style={styles.recordsLabel}>NDEF Records ({tagResult.records.length})</Text>
              {tagResult.records.map((r, i) => (
                <Text key={i} style={styles.recordText} numberOfLines={2}>{r}</Text>
              ))}
            </View>
          )}
          <Pressable style={styles.primaryButton} onPress={handleReset}>
            <Text style={styles.primaryButtonText}>Scan igen</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // --- Error ---
  if (scanState === 'error') {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.centered}>
          <MaterialCommunityIcons name="alert-circle-outline" size={64} color={GSV.redSignal} />
          <Text style={styles.errorTitle}>Scanning fejlede</Text>
          <Text style={styles.errorMessage}>{errorMessage}</Text>
          <Pressable style={styles.primaryButton} onPress={handleReset}>
            <Text style={styles.primaryButtonText}>Prøv igen</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // --- Idle ---
  return (
    <View style={[styles.screen, { paddingBottom: tabBarHeight + 16 }]}>
      {header}
      <View style={styles.hero}>
        <MaterialCommunityIcons name="nfc" size={80} color={GSV.primaryGreen500} />
        <Text style={styles.heroTitle}>NFC Scanner</Text>
        <Text style={styles.heroSub}>
          Scan NFC-mærket på dit GSV-udstyr for hurtigt at identificere det.
        </Text>
      </View>
      <Pressable
        style={({ pressed }) => [
          styles.primaryButton,
          styles.scanButton,
          pressed && styles.primaryButtonPressed,
        ]}
        onPress={handleScan}
      >
        <MaterialCommunityIcons name="nfc-tap" size={24} color={GSV.black500} style={{ marginRight: 8 }} />
        <Text style={styles.primaryButtonText}>Start NFC scanning</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GSV.tintedWhite,
  },
  container: {
    flex: 1,
    backgroundColor: GSV.tintedWhite,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingTop: 32,
  },
  centered: {
    flex: 1,
    backgroundColor: GSV.tintedWhite,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  hero: { alignItems: 'center', gap: 12, marginTop: 80 },
  heroTitle: { fontSize: 24, fontWeight: '700', color: GSV.darkJungleGreen },
  heroSub: { fontSize: 14, color: GSV.concrete500, textAlign: 'center', lineHeight: 21 },
  nfcRing: {
    width: 120, height: 120, borderRadius: 60,
    borderWidth: 2, borderColor: GSV.primaryGreen500,
    alignItems: 'center', justifyContent: 'center',
  },
  scanningTitle: { fontSize: 20, fontWeight: '700', color: GSV.darkJungleGreen },
  scanningHint: { fontSize: 14, color: GSV.concrete500, textAlign: 'center' },
  primaryButton: {
    flexDirection: 'row', backgroundColor: GSV.yellow, borderRadius: 4,
    paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center',
  },
  primaryButtonPressed: { backgroundColor: GSV.yellowDark },
  scanButton: { marginTop: 'auto', marginHorizontal: 24 },
  primaryButtonText: { fontSize: 16, fontWeight: '600', color: GSV.black500 },
  cancelButton: {
    paddingVertical: 12, paddingHorizontal: 24,
    borderWidth: 1, borderColor: GSV.grey500, borderRadius: 4, marginTop: 8,
  },
  cancelButtonText: { fontSize: 14, color: GSV.darkJungleGreen, fontWeight: '600' },
  successTitle: { fontSize: 22, fontWeight: '700', color: GSV.greenSignal },
  tagInfo: { fontSize: 13, color: GSV.concrete500, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  recordsBox: {
    backgroundColor: GSV.white, borderRadius: 4, padding: 12,
    width: '100%', gap: 4, borderWidth: 1, borderColor: GSV.grey500,
  },
  recordsLabel: { fontSize: 12, fontWeight: '600', color: GSV.concrete500, marginBottom: 4 },
  recordText: { fontSize: 12, color: GSV.darkJungleGreen, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  errorTitle: { fontSize: 22, fontWeight: '700', color: GSV.redSignal },
  errorMessage: { fontSize: 14, color: GSV.concrete500, textAlign: 'center' },
  unavailableTitle: { fontSize: 20, fontWeight: '700', color: GSV.darkJungleGreen },
  unavailableSub: { fontSize: 14, color: GSV.concrete500, textAlign: 'center' },
});
