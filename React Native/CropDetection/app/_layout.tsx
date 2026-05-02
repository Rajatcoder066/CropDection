/**
 * Root layout — wraps entire app in AuthProvider.
 * Routes to auth screens if not logged in, tabs if logged in.
 */

import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/constants/theme';
import 'react-native-reanimated';

function RootNavigator() {
  const { isLoggedIn, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = (segments as string[])[0] === '(auth)';

    if (!isLoggedIn && !inAuthGroup) {
      // Not logged in — redirect to login
      router.replace('/(auth)/login' as any);
    } else if (isLoggedIn && inAuthGroup) {
      // Logged in but on auth screen — redirect to home
      router.replace('/(tabs)' as any);
    }
  }, [isLoggedIn, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="disease/[label]"
          options={{
            headerShown: true,
            headerTitle: 'Disease Details',
            headerTintColor: Colors.primary,
            headerStyle: { backgroundColor: Colors.light.surface },
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="prediction/[id]"
          options={{
            headerShown: true,
            headerTitle: 'Scan Result',
            headerTintColor: Colors.primary,
            headerStyle: { backgroundColor: Colors.light.surface },
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
});
