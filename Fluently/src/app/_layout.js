import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FontProvider } from '@/components/app-text';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    FluentlySans: require('../../assets/fonts/NotoSans-Regular.ttf'),
    FluentlySansBold: require('../../assets/fonts/NotoSans-Bold.ttf'),
    FluentlySerif: require('../../assets/fonts/NotoSerif-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded || error) { SplashScreen.hideAsync().catch(() => {}); }
  }, [loaded, error]);

  if (!loaded && !error) { return null; }

  return <FontProvider ready={loaded}>
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  </FontProvider>;
}
