/**
 * Login Screen – Phone number entry
 *
 * Exact UI replica of Flutter's LoginScreen / BaseLoginScreen:
 *  - Full-screen background image (sp.png)
 *  - White GSV logo centered
 *  - "LOG IND MED DIT MOBILNUMMER" uppercase label
 *  - Input with lock icon + +45 prefix, white bg, green border
 *  - "SEND KODE" yellow CTA button
 *  - "Jeg er ny bruger" secondary button
 *  - "ONLINE KATALOG" bottom action
 */

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { GSV } from '@/constants/Colors';
import { useAuth } from '@/lib/auth';
import { requestSmsCode } from '@/lib/api';

const LOGIN_BG = require('@/assets/images/login_bg.png');
const GSV_LOGO = require('@/assets/images/gsv_logo_white.png');

// Lock icon (Material Symbols)
const LOCK_PATH =
  'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm240-120q33 0 56.5-23.5T560-360q0-33-23.5-56.5T480-440q-33 0-56.5 23.5T400-360q0 33 23.5 56.5T480-280ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80Zm-120 480v-400 400Z';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { useAnonymously } = useAuth();

  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const digitsOnly = phone.replace(/\D/g, '');
  const isValid = digitsOnly.length === 8;

  async function handleSubmit() {
    if (!isValid || loading) return;
    setLoading(true);
    setError(null);

    const fullPhone = `+45${digitsOnly}`;
    const result = await requestSmsCode(fullPhone);

    setLoading(false);
    if (!result.success) {
      if (result.error?.kind === 'user_not_found') {
        setError(
          'Det angivne telefonnummer kunne ikke verificeres. Kontakt GSV for oprettelse af bruger.',
        );
      } else {
        setError('Noget gik galt. Prøv igen eller kontakt GSV.');
      }
      return;
    }

    router.push({ pathname: '/login/verify', params: { phone: fullPhone } });
  }

  return (
    <ImageBackground source={LOGIN_BG} style={styles.bg} resizeMode="cover">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.root, { paddingTop: insets.top }]}>
          {/* Scrollable main content */}
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo */}
            <Image source={GSV_LOGO} style={styles.logo} resizeMode="contain" />

            <View style={styles.spacer} />

            {/* Label */}
            <Text style={styles.label}>LOG IND MED DIT MOBILNUMMER</Text>

            <View style={styles.spacerSm} />

            {/* Phone input */}
            <View style={styles.inputOuter}>
              <View style={[styles.inputContainer, error ? styles.inputError : null]}>
                <View style={styles.prefix}>
                  <Svg width={20} height={20} viewBox="0 -960 960 960">
                    <Path d={LOCK_PATH} fill={GSV.primaryGreen500} />
                  </Svg>
                  <Text style={styles.prefixText}>+45</Text>
                </View>
                <View style={styles.divider} />
                <TextInput
                  style={styles.input}
                  placeholder="Indtast nummer"
                  placeholderTextColor={GSV.concrete500}
                  keyboardType="phone-pad"
                  returnKeyType="done"
                  value={phone}
                  onChangeText={(t) => {
                    setError(null);
                    setPhone(t);
                  }}
                  onSubmitEditing={handleSubmit}
                  autoFocus
                  letterSpacing={1.5}
                />
              </View>
              {error && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>{error}</Text>
                  <Pressable onPress={() => Linking.openURL('tel:70121315')}>
                    <Text style={styles.errorAction}>Kontakt GSV</Text>
                  </Pressable>
                </View>
              )}
            </View>

            <View style={styles.spacerSm} />

            {/* SEND KODE button */}
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                !isValid && styles.primaryButtonDisabled,
                pressed && isValid && styles.primaryButtonPressed,
              ]}
              onPress={handleSubmit}
              disabled={!isValid || loading}
            >
              {loading ? (
                <ActivityIndicator color={GSV.darkJungleGreen} />
              ) : (
                <Text style={styles.primaryButtonText}>SEND KODE</Text>
              )}
            </Pressable>

            <View style={styles.spacerSm} />

            {/* Jeg er ny bruger */}
            <Pressable
              style={({ pressed }) => [
                styles.newUserButton,
                pressed && styles.newUserButtonPressed,
              ]}
              onPress={() => router.push('/login/signup')}
            >
              <Text style={styles.newUserText}>Jeg er ny bruger</Text>
            </Pressable>
          </ScrollView>

          {/* Bottom: ONLINE KATALOG */}
          <Pressable
            style={[styles.bottomButton, { paddingBottom: insets.bottom + 16 }]}
            onPress={useAnonymously}
          >
            <Text style={styles.bottomButtonText}>ONLINE KATALOG</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  root: {
    flex: 1,
  },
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
  spacer: {
    height: 15,
  },
  spacerSm: {
    height: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.white,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  inputOuter: {
    width: '100%',
  },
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
  inputError: {
    borderColor: GSV.orange,
  },
  prefix: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  prefixText: {
    fontSize: 15,
    fontWeight: '600',
    color: GSV.darkJungleGreen,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: GSV.inputBorderGrey,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: GSV.darkJungleGreen,
    paddingHorizontal: 14,
    letterSpacing: 1.5,
    height: '100%',
  },
  errorBanner: {
    backgroundColor: GSV.orange,
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: GSV.white,
    lineHeight: 16,
  },
  errorAction: {
    fontSize: 12,
    fontWeight: '700',
    color: GSV.white,
    textDecorationLine: 'underline',
  },
  primaryButton: {
    backgroundColor: GSV.yellow,
    borderRadius: 4,
    height: 52,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: GSV.disabledYellow,
  },
  primaryButtonPressed: {
    backgroundColor: GSV.yellowDark,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.darkJungleGreen,
    letterSpacing: 0.5,
  },
  newUserButton: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  newUserButtonPressed: {
    opacity: 0.7,
  },
  newUserText: {
    fontSize: 15,
    fontWeight: '600',
    color: GSV.yellow,
  },
  bottomButton: {
    width: '100%',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 0,
  },
  bottomButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: GSV.white,
    letterSpacing: 1,
    opacity: 0.85,
  },
});
