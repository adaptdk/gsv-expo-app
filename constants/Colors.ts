/**
 * LEGACY color palette — mirrored from the Flutter AppColors.
 *
 * ⚠️  These hex values differ from the canonical design tokens in
 *     `packages/ui/src/tokens.ts` (OKLCH-based, new design system).
 *
 * New code in the Expo app should import from `@gsv/ui/tokens` instead:
 *
 *   import { colors } from '@gsv/ui/tokens'
 *
 * This file is kept for the scaffold components (Themed.tsx, etc.) and for
 * `scan.tsx` / NFC screens that haven't been migrated yet.
 *
 * TODO: migrate all usages to `@gsv/ui/tokens` and remove this file.
 */
const GSV = {
  // Greens
  primaryGreen500: '#008251',
  darkProfileGreen: '#008251',
  green800: '#004B3B',
  green700: '#005B38',
  green600: '#006F50',
  green400: '#0B9963',
  greenShade: '#C0E1D5',
  greenShade100: '#F0F8F5',
  greenSignal: '#28A477',

  // Yellows
  yellow: '#FDAF14',
  yellowDark: '#EEA30E',
  yellowLight: '#FFEFD0',
  yellow800: '#D6920C',
  yellow700: '#DC970E',
  yellow600: '#FAAA0C',
  yellow500Secondary: '#FDAF14',
  yellow400: '#FEDB95',
  disabledYellow: '#FED789',
  yellowSignal: '#FFCD82',

  // Neutrals / Greys
  white: '#FFFFFF',
  tintedWhite: '#F6F6F6',
  backgroundGrey100: '#FBFBFB',
  grey200: '#F8F8F8',
  grey300: '#F4F4F4',
  grey400: '#F1F1F1',
  grey500: '#DDDDDD',
  grey600: '#CCCCCC',
  lightGrey: '#D1D1D1',
  lighterGrey: '#EAEAEA',
  concrete500: '#9A9A9A',
  greyShades900: '#919191',
  greyBaseConcrete700: '#6A6A6A',
  greyBaseConcrete800: '#5A5A5A',
  greyBaseConcrete900: '#4E4E4E',
  tintedGrey: '#B2B2B2',
  disabledGrey: '#8E8E8D',
  inputBorderGrey: '#E4E4E3',
  neutral200: '#DCDCE4',
  darkGrey: '#666666',
  grey: '#A1A1A1',

  // Darks / Blacks
  darkJungleGreen: '#1A1919',
  black500: '#1D1D1B',

  // Reds / Errors
  orange: '#D75B42',
  logoutRed: '#D75B42',
  redSignal: '#A61720',
  redSignal2: '#990F18',
  redErrorBanner: '#F7C5C8',
  redError: '#B3261E',
  yellowErrorBanner: '#FEE7B8',
  greenErrorBanner: '#B2DBCC',
} as const;

export { GSV };

export default {
  light: {
    text: GSV.black500,
    background: GSV.white,
    tint: GSV.primaryGreen500,
    tabIconDefault: GSV.darkJungleGreen,
    tabIconSelected: GSV.primaryGreen500,
    tabBarBackground: GSV.white,
    tabBarBorder: GSV.grey500,
  },
  // Keep dark key so Themed.tsx (scaffold) doesn't throw a TS error.
  // GSV app is light-only; this mirrors the light palette.
  dark: {
    text: GSV.white,
    background: GSV.darkJungleGreen,
    tint: GSV.primaryGreen500,
    tabIconDefault: GSV.grey600,
    tabIconSelected: GSV.primaryGreen500,
    tabBarBackground: GSV.darkJungleGreen,
    tabBarBorder: GSV.black500,
  },
};
