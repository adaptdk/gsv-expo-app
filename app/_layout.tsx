import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { Platform, StyleSheet } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import { LiquidGlassView, isLiquidGlassSupported } from '@/lib/liquidGlass';

export {
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const STORYBOOK_ENABLED = process.env.STORYBOOK_ENABLED === 'true';

export default function RootLayout() {
  if (STORYBOOK_ENABLED) {
    const StorybookUI = require('../StorybookEntry').default;
    return <StorybookUI />;
  }
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const hasGlass = Platform.OS === 'ios' && isLiquidGlassSupported;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerTransparent: hasGlass,
          headerStyle: { backgroundColor: hasGlass ? 'transparent' : undefined },
          headerBackground: hasGlass
            ? () => <LiquidGlassView style={StyleSheet.absoluteFillObject} effect="regular" />
            : undefined,
          headerShadowVisible: !hasGlass,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        <Stack.Screen name="profile" options={{ presentation: 'modal', headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
