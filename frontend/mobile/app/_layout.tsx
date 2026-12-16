import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MobileAppProvider, useMobileApp } from '../context/MobileAppContext';
import { MobileErrorBoundary } from '../components/ErrorBoundary';

const mobileQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function RootNavigator() {
  const { isDark, palette } = useMobileApp();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(public)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(freelancer)" />
        <Stack.Screen name="(client)" />
        <Stack.Screen name="(admin)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <MobileErrorBoundary>
      <QueryClientProvider client={mobileQueryClient}>
        <MobileAppProvider>
          <RootNavigator />
        </MobileAppProvider>
      </QueryClientProvider>
    </MobileErrorBoundary>
  );
}
