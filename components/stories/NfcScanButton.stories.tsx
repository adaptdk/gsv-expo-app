import type { Meta, StoryObj } from '@storybook/react-native';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

// ─── NFC Scan Button (mirrors scan.tsx UI) ────────────────────────────────────

type NfcScanButtonProps = {
  state: 'idle' | 'scanning' | 'success' | 'error';
  errorMessage?: string;
  onScan?: () => void;
  onReset?: () => void;
};

function NfcScanButton({ state, errorMessage, onScan, onReset }: NfcScanButtonProps) {
  if (state === 'scanning') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#F5C518" />
        <Text style={styles.hint}>Hold telefonen op mod NFC-mærket…</Text>
      </View>
    );
  }

  if (state === 'success') {
    return (
      <View style={styles.center}>
        <Text style={styles.successText}>✓ Tag læst</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
          <Text style={styles.resetLabel}>Scan igen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (state === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Scanning fejlede</Text>
        <Text style={styles.errorMsg}>{errorMessage ?? 'Ukendt fejl'}</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
          <Text style={styles.resetLabel}>Prøv igen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // idle
  return (
    <View style={styles.center}>
      <TouchableOpacity style={styles.scanBtn} onPress={onScan}>
        <Text style={styles.scanLabel}>Start NFC-scanning</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 16 },
  hint: { color: '#555', fontSize: 14 },
  scanBtn: {
    backgroundColor: '#F5C518',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 4,
  },
  scanLabel: { fontWeight: '700', fontSize: 16 },
  resetBtn: {
    backgroundColor: '#E0E0E0',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 4,
  },
  resetLabel: { fontWeight: '600', fontSize: 15 },
  successText: { fontSize: 22, fontWeight: '700', color: '#2E7D32' },
  errorTitle: { fontSize: 20, fontWeight: '700', color: '#E53935' },
  errorMsg: { fontSize: 13, color: '#757575', textAlign: 'center' },
});

// ─── Storybook meta ────────────────────────────────────────────────────────────

const meta: Meta<NfcScanButtonProps> = {
  title: 'GSV / NFC Scan Button',
  component: NfcScanButton,
  decorators: [
    (Story) => (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Story />
      </View>
    ),
  ],
  argTypes: {
    state: { control: { type: 'select', options: ['idle', 'scanning', 'success', 'error'] } },
    errorMessage: { control: 'text' },
    onScan: { action: 'scan pressed' },
    onReset: { action: 'reset pressed' },
  },
};

export default meta;
type Story = StoryObj<NfcScanButtonProps>;

export const Idle: Story = {
  args: { state: 'idle' },
};

export const Scanning: Story = {
  args: { state: 'scanning' },
};

export const Success: Story = {
  args: { state: 'success' },
};

export const Error: Story = {
  args: { state: 'error', errorMessage: 'Missing required entitlement [code 2]' },
};
