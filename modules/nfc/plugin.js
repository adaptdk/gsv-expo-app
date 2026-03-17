/**
 * Expo config plugin for GsvNfc native module.
 * Wires up iOS entitlements and Android manifest permissions
 * so you don't have to edit native files manually after `expo prebuild`.
 */
const { withEntitlementsPlist, withAndroidManifest } = require('@expo/config-plugins');

const withGsvNfc = (config) => {
  // iOS – NFC entitlement (required for CoreNFC)
  config = withEntitlementsPlist(config, (mod) => {
    mod.modResults['com.apple.developer.nfc.readersession.formats'] = ['NDEF', 'TAG'];
    return mod;
  });

  // Android – NFC permission in AndroidManifest
  config = withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    const permissions = manifest['uses-permission'] ?? [];

    const hasNfc = permissions.some(
      (p) => p.$?.['android:name'] === 'android.permission.NFC'
    );
    if (!hasNfc) {
      permissions.push({ $: { 'android:name': 'android.permission.NFC' } });
    }

    const features = manifest['uses-feature'] ?? [];
    const hasNfcFeature = features.some(
      (f) => f.$?.['android:name'] === 'android.hardware.nfc'
    );
    if (!hasNfcFeature) {
      features.push({
        $: { 'android:name': 'android.hardware.nfc', 'android:required': 'false' },
      });
    }

    manifest['uses-permission'] = permissions;
    manifest['uses-feature'] = features;
    return mod;
  });

  return config;
};

module.exports = withGsvNfc;
