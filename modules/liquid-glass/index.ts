import React from 'react';
import { requireNativeViewManager, requireNativeModule } from 'expo-modules-core';
import { Platform, UIManager, View, type ViewStyle } from 'react-native';

export const isLiquidGlassAvailable: boolean =
  Platform.OS === 'ios' &&
  typeof UIManager.hasViewManagerConfig === 'function' &&
  UIManager.hasViewManagerConfig('GsvLiquidGlass');

let NativeLiquidGlassView: React.ComponentType<{ style?: ViewStyle | ViewStyle[] }> | null = null;
let NativeModule: any = null;

if (isLiquidGlassAvailable) {
  NativeLiquidGlassView = requireNativeViewManager('GsvLiquidGlass');
  try { NativeModule = requireNativeModule('GsvLiquidGlass'); } catch {}
}

type Props = {
  style?: ViewStyle | ViewStyle[];
};

export function LiquidGlassView({ style }: Props) {
  if (!NativeLiquidGlassView) {
    return React.createElement(View, { style });
  }
  return React.createElement(NativeLiquidGlassView, { style });
}

export function applyLiquidGlassToTabBar(): void {
  NativeModule?.applyToTabBar?.();
}

export function applyLiquidGlassToNavigationBar(): void {
  NativeModule?.applyToNavigationBar?.();
}
