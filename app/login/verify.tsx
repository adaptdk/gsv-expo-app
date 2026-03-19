/**
 * Verify Code Screen – SMS OTP entry
 *
 * Exact UI replica of Flutter's VerifyCodeScreen:
 *  - Full-screen background image + white GSV logo
 *  - "INDTAST DEN TILSENDTE KODE" uppercase label
 *  - Single TextInput (not 6 boxes) with open-lock icon prefix
 *  - "LOG IND" yellow CTA button
 *  - "Send ny kode" text link
 */

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { GSV } from '@/constants/Colors';
import { useAuth } from '@/lib/auth';
import { verifyCode, requestSmsCode } from '@/lib/api';

const LOGIN_BG = require('@/assets/images/login_bg.png');
const GSV_LOGO = require('@/assets/images/gsv_logo_white.png');

// Open lock icon (Material Symbols)
const LOCK_OPEN_PATH =
  'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h360v-80q0-50-35-85t-85-35q-39 0-69.5 22T368-760h-80q14-59 58.5-99.5T480-900q83 0 141.5 58.5T680-700v60h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm240-120q33 0 56.5-23.5T560-360q0-33-23.5-56.5T480-440q-33 0-56.5 23.5T400-360q0 33 23.5 56.5T480-280ZM240-160v-400 400Z';

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { signIn } = useAuth();

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSent, setResendSent] = useState(false);

  const isComplete = code.length === 6;

  async function handleSubmit() {
    if (!isComplete || loading || !phone) return;
    setLoading(true);
    setError(null);

    const result = await verifyCode(phone, code);

    setLoading(false);
    if ('error' in result) {
      setError('Den angivne kode kunne ikke verificeres. Kontakt GSV for hjælp.');
      return;
    }

    await signIn(result.tokens);
    router.replace('/(tabs)');
  }

  async function handleResend() {
    if (resendLoading || !phone) return;
    setResendLoading(true);
    await requestSmsCode(phone);
    setResendLoading(false);
    setResendSent(true);
    setCode('');
    setError(null);
    setTimeout(() => setResendSent(false), 5000);
  }

  return (
    <ImageBackground source={LOGIN_BG} style={styles.bg} resizeMode="cover">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.root, { paddingTop: insets.top }]}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Image source={GSV_LOGO} style={styles.logo} resizeMode="contain" />

            <View style={styles.spacer} />

            <Text style={styles.label}>INDTAST DEN TILSENDTE KODE</Text>

            <View style={styles.spacerSm} />

            {/* OTP single input */}
            <View style={styles.inputOuter}>
              <View style={[styles.inputContainer, error ? styles.inputError : null]}>
                <View style={styles.prefix}>
                  <Svg width={22} height={22} viewBox="0 -960 960 960">
                    <Path d={LOCK_OPEN_PATH} fill={GSV.primaryGreen500} />
                  </Svg>
                </View>
                <View style={styles.divider} />
                <TextInput
                  style={styles.input}
                  placeholder="Indtast kode"
                  placeholderTextColor={GSV.concrete500}
                  keyboardType="number-pad"
                  returnKeyType="done"
                  value={code}
                  onChangeText={(t) => {
                    setError(null);
                    setResendSent(false);
                    setCode(t.replace(/\D/g, '').slice(0, 6));
                  }}
                  onSubmitEditing={handleSubmit}
                  autoFocus
                  maxLength={6}
                />
              </View>
              {error && <Text style={styles.errorText}>{error}</Text>}
            </View>

            <View style={styles.spacerSm} />

            {/* LOG IND */}
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                !isComplete && styles.primaryButtonDisabled,
                pressed && isComplete && styles.primaryButtonPressed,
              ]}
              onPress={handleSubmit}
              disabled={!isComplete || loading}
            >
              {loading ? (
                <ActivityIndicator color={GSV.darkJungleGreen} />
              ) : (
                <Text style={styles.primaryButtonText}>LOG IND</Text>
              )}
            </Pressable>

            <View style={styles.spacerSm} />

            {/* Send ny kode */}
            <Pressable
              style={({ pressed }) => [styles.resendButton, pressed && { opacity: 0.7 }]}
              onPress={handleResend}
              disabled={resendLoading}
            >
              {resendLoading ? (
                <ActivityIndicator size="small" color={GSV.white} />
              ) : (
                <Text style={styles.resendText}>
                  {resendSent ? 'Kode sendt igen!' : 'Send ny kode'}
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  root: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 15,
    paddingTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 160,
    height: 80,
  },
  spacer: { height: 15 },
  spacerSm: { height: 15 },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.white,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  inputOuter: { width: '100%' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: GSV.primaryGreen500,
    borderRadius: 4,
    height: 54,
    backgroundColor: GSV.white,
    overflow: 'hidden',
  },
  inputError: { borderColor: GSV.orange },
  prefix: {
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: GSV.inputBorderGrey,
  },
  input: {
    flex: 1,
    fontSize: 20,
    color: GSV.darkJungleGreen,
    paddingHorizontal: 14,
    height: '100%',
    letterSpacing: 4,
  },
  errorText: {
    fontSize: 12,
    color: GSV.orange,
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: GSV.yellow,
    borderRadius: 4,
    height: 52,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDisabled: { backgroundColor: GSV.disabledYellow },
  primaryButtonPressed: { backgroundColor: GSV.yellowDark },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.darkJungleGreen,
    letterSpacing: 0.5,
  },
  resendButton: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  resendText: {
    fontSize: 15,
    fontWeight: '600',
    color: GSV.white,
    textDecorationLine: 'underline',
  },
});
