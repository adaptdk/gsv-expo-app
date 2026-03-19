/**
 * Signup Submitted Confirmation Screen
 *
 * Exact UI replica of Flutter's signup-sent state:
 *  - 240px tall green header with check icon + "INFORMATION MODTAGET"
 *  - Body text explaining next steps
 *  - "Gå til login" yellow button
 *  - "Brug app uden login" link
 *  - GSV contact: 70 12 13 15
 */

import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { GSV } from '@/constants/Colors';
import { useAuth } from '@/lib/auth';

const CHECK_PATH =
  'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';

export default function SignupSubmittedScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { useAnonymously } = useAuth();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 32 }]}>
      {/* Green header – 240px tall */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.checkCircle}>
          <Svg width={70} height={70} viewBox="0 -960 960 960">
            <Path d={CHECK_PATH} fill={GSV.white} />
          </Svg>
        </View>
        <Text style={styles.headerTitle}>INFORMATION MODTAGET</Text>
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.bodyText}>
          Vi vil nu oprette dig hurtigst muligt.{"\n\n"}
          Du vil blive kontaktet af en medarbejder fra GSV, som vil færdiggøre din oprettelse og
          hjælpe dig godt i gang med at bruge vores app og services.
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={() => router.replace('/login')}
        >
          <Text style={styles.primaryButtonText}>Gå til login</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && { opacity: 0.7 }]}
          onPress={useAnonymously}
        >
          <Text style={styles.secondaryButtonText}>Brug app uden login</Text>
        </Pressable>

        <View style={styles.contactRow}>
          <Text style={styles.contactLabel}>Problemer? - Kontakt GSV</Text>
          <Pressable onPress={() => Linking.openURL('tel:70121315')}>
            <Text style={styles.contactPhone}>70 12 13 15</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },
  header: {
    height: 240,
    backgroundColor: GSV.primaryGreen500,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 24,
  },
  checkCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: GSV.white,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  body: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  bodyText: {
    fontSize: 15,
    color: GSV.darkJungleGreen,
    lineHeight: 24,
    textAlign: 'center',
  },
  actions: {
    paddingHorizontal: 24,
    gap: 12,
    paddingTop: 16,
  },
  primaryButton: {
    backgroundColor: GSV.yellow,
    borderRadius: 4,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonPressed: {
    backgroundColor: GSV.yellowDark,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.darkJungleGreen,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: GSV.primaryGreen500,
    textDecorationLine: 'underline',
  },
  contactRow: {
    alignItems: 'center',
    paddingTop: 8,
    gap: 4,
  },
  contactLabel: {
    fontSize: 13,
    color: GSV.concrete500,
  },
  contactPhone: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.primaryGreen500,
  },
});
