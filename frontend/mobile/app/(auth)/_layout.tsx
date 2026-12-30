import React from 'react';
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="register-freelancer" />
      <Stack.Screen name="register-client" />
      <Stack.Screen name="verify-email" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
      <Stack.Screen name="auth-success" />
      <Stack.Screen name="account-suspended" />
      <Stack.Screen name="account-verification-pending" />
      <Stack.Screen name="onboarding" />
    </Stack>
  );
}
