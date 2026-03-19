import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Redirect, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import { LiquidGlassView, isLiquidGlassSupported } from '@/lib/liquidGlass';
import { AuthProvider, useAuth } from '@/lib/auth';
import { GSV } from '@/constants/Colors';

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

  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const hasGlass = Platform.OS === 'ios' && isLiquidGlassSupported;
  const auth = useAuth();

  // While tokens are being read from SecureStore, show a blank splash
  if (auth.status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: GSV.white }}>
        <ActivityIndicator color={GSV.darkJungleGreen} size="large" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Auth-based redirect */}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {auth.status === 'unauthenticated' && <Redirect href={'/login' as any} />}
      {(auth.status === 'authenticated' || auth.status === 'anonymous') && <Redirect href="/(tabs)" />}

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
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        <Stack.Screen name="profile" options={{ presentation: 'modal', headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
