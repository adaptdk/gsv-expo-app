/**
 * Safe wrapper around @callstack/liquid-glass.
 *
 * The package calls TurboModuleRegistry.getEnforcing() at import time, which
 * throws when the native module isn't compiled into the running binary (e.g.
 * dev-client built before the package was added). We probe first with the
 * non-throwing .get() and only require the real package when the binary has it.
 *
 * Once you rebuild the dev client (`npx expo run:ios` or EAS Build), the real
 * native module will be available and this wrapper transparently passes through.
 */
import { View, type ViewProps } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

const hasNativeModule = !!TurboModuleRegistry.get('NativeLiquidGlassModule');

let LiquidGlassView: React.ComponentType<ViewProps & { effect?: string }> = View;
let isLiquidGlassSupported: boolean = false;

if (hasNativeModule) {
  try {
    const mod = require('@callstack/liquid-glass');
    LiquidGlassView = mod.LiquidGlassView;
    isLiquidGlassSupported = mod.isLiquidGlassSupported;
  } catch {
    // Native module probe passed but import still failed — stay with fallbacks.
  }
}

export { LiquidGlassView, isLiquidGlassSupported };
