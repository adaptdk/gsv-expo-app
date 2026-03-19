/**
 * Profile Screen – User profile info, contacts, and logout
 * Presented as a modal from the home screen header.
 */

import React from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';
import Svg, { Path } from 'react-native-svg';

import { GSV } from '@/constants/Colors';

// Material Symbols paths (viewBox "0 -960 960 960")
const CLOSE_PATH =
  'M480-424 284-228q-11 11-28 11t-28-11q-11-11-11-28t11-28l196-196-196-196q-11-11-11-28t11-28q11-11 28-11t28 11l196 196 196-196q11-11 28-11t28 11q11 11 11 28t-11 28L536-480l196 196q11 11 11 28t-11 28q-11 11-28 11t-28-11L480-424Z';
const PERSON_PATH =
  'M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 128.5-46.5T480-440q66 0 132.5 15.5T741-378q29 15 46.5 43.5T800-272v112H160Zm80-80h480v-32q0-11-5.5-20T700-306q-54-27-109-40.5T480-360q-56 0-111 13.5T260-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T560-640q0-33-23.5-56.5T480-720q-33 0-56.5 23.5T400-640q0 33 23.5 56.5T480-560Zm0-80Zm0 400Z';
const MAIL_PATH =
  'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z';
const PHONE_PATH =
  'M798-120q-125 0-247-54.5T329-329Q224-434 169.5-556T115-803q0-19 13-32t32-13h140q14 0 24 10t14 25l26 112q2 14-.5 25.5T352-657l-82 83q19 33 42 63t50 56q27 27 56 49.5t60 43.5l80-85q11-12 24.5-17t27.5-3l108 24q15 4 25 14.5t10 24.5v136q0 19-13 32t-32 13Z';
const LOGOUT_PATH =
  'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h280v80H200Zm440-160-55-58 102-102H360v-80h327L585-622l55-58 200 200-200 200Z';

// Placeholder user data
// (replaced by real data from auth context)

type ContactRowProps = {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
};

function ContactRow({ icon, label, value, onPress }: ContactRowProps) {
  const ICON_PATHS: Record<string, string> = {
    mail: MAIL_PATH,
    phone: PHONE_PATH,
  };

  return (
    <Pressable
      style={({ pressed }) => [
        contactStyles.row,
        pressed && onPress ? contactStyles.rowPressed : null,
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={contactStyles.iconContainer}>
        <Svg width={22} height={22} viewBox="0 -960 960 960">
          <Path d={ICON_PATHS[icon] ?? PERSON_PATH} fill={GSV.primaryGreen500} />
        </Svg>
      </View>
      <View style={contactStyles.textContainer}>
        <Text style={contactStyles.label}>{label}</Text>
        <Text style={contactStyles.value}>{value}</Text>
      </View>
    </Pressable>
  );
}

const contactStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: GSV.grey500,
    backgroundColor: GSV.white,
    gap: 16,
  },
  rowPressed: {
    backgroundColor: GSV.grey200,
  },
  iconContainer: {
    width: 36,
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 12,
    color: GSV.concrete500,
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    color: GSV.darkJungleGreen,
  },
});

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signOut, profile } = useAuth();

  return (
    <View style={styles.screen}>
      {/* Modal drag handle */}
      <View style={[styles.handleBar, { marginTop: insets.top + 8 }]} />

      {/* Top bar */}
      <View style={styles.topBar}>
        <Text style={styles.screenTitle}>Din profil</Text>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={({ pressed }) => [styles.closeButton, pressed && styles.closeButtonPressed]}
        >
          <Svg width={28} height={28} viewBox="0 -960 960 960">
            <Path d={CLOSE_PATH} fill={GSV.white} />
          </Svg>
        </Pressable>
      </View>

      {/* Green profile header – matches Flutter's green700 header */}
      <View style={styles.profileCard}>
        <Text style={styles.profileCompany}>{profile?.company.name ?? '—'}</Text>
        <View style={styles.profileRow}>
          <Text style={styles.profileRowLabel}>Kundenr.:</Text>
          <Text style={styles.profileRowValue}>
            {profile?.company.navision_account_no ?? '—'}
          </Text>
        </View>
        <View style={styles.profileRow}>
          <Text style={styles.profileRowLabel}>Navn:</Text>
          <Text style={styles.profileRowValue}>{profile?.name ?? '—'}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* GSV personal contact (KAM) */}
        {profile?.company.responsible && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>GSV personlig kontakt</Text>
            </View>
            <ContactRow
              icon="person"
              label="Navn"
              value={profile.company.responsible.name}
            />
            {profile.company.responsible.phone ? (
              <ContactRow
                icon="phone"
                label="Telefon"
                value={profile.company.responsible.phone}
                onPress={() =>
                  Linking.openURL(`tel:${profile.company.responsible!.phone}`)
                }
              />
            ) : null}
            {profile.company.responsible.email ? (
              <ContactRow
                icon="mail"
                label="E-mail"
                value={profile.company.responsible.email}
                onPress={() =>
                  Linking.openURL(`mailto:${profile.company.responsible!.email}`)
                }
              />
            ) : null}
          </>
        )}

        {/* User contact info */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Kontakt GSV</Text>
        </View>
        {profile?.email ? (
          <ContactRow
            icon="mail"
            label="E-mail"
            value={profile.email}
            onPress={() => Linking.openURL(`mailto:${profile.email}`)}
          />
        ) : null}
        {profile?.phone ? (
          <ContactRow
            icon="phone"
            label="Telefon"
            value={profile.phone}
            onPress={() => Linking.openURL(`tel:${profile.phone}`)}
          />
        ) : null}
      </ScrollView>

      {/* Logout bar */}
      <View style={[styles.logoutBar, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.logoutButtonPressed,
          ]}
          onPress={signOut}
        >
          <Svg width={22} height={22} viewBox="0 -960 960 960">
            <Path d={LOGOUT_PATH} fill={GSV.white} />
          </Svg>
          <Text style={styles.logoutText}>Log ud</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GSV.backgroundGrey100,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: GSV.grey500,
    alignSelf: 'center',
    marginBottom: 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 16,
    backgroundColor: GSV.green700,
  },
  screenTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: GSV.white,
  },
  closeButton: {
    padding: 4,
  },
  closeButtonPressed: {
    opacity: 0.6,
  },
  content: {
    gap: 0,
  },
  profileCard: {
    backgroundColor: GSV.green700,
    paddingVertical: 22,
    paddingHorizontal: 22,
    paddingBottom: 30,
    gap: 16,
    marginBottom: 8,
  },
  profileCompany: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.white,
  },
  profileRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  profileRowLabel: {
    fontSize: 14,
    color: GSV.greenShade,
    fontWeight: '500',
  },
  profileRowValue: {
    fontSize: 14,
    fontWeight: '600',
    color: GSV.white,
    flex: 1,
  },
  sectionHeader: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: GSV.concrete500,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoCard: {
    backgroundColor: GSV.white,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: GSV.grey500,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 22,
  },
  infoLabel: {
    fontSize: 14,
    color: GSV.concrete500,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: GSV.darkJungleGreen,
  },
  logoutBar: {
    backgroundColor: GSV.white,
    borderTopWidth: 1,
    borderTopColor: GSV.grey500,
    paddingHorizontal: 22,
    paddingTop: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GSV.logoutRed,
    borderRadius: 4,
    paddingVertical: 14,
    gap: 10,
  },
  logoutButtonPressed: {
    backgroundColor: GSV.redSignal,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: GSV.white,
  },
});
