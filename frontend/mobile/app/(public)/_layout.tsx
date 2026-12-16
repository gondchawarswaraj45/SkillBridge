import React from 'react';
import { Stack } from 'expo-router';

export default function PublicMobileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="projects" />
      <Stack.Screen name="freelancers" />
      <Stack.Screen name="project-detail" />
      <Stack.Screen name="freelancer-detail" />
      <Stack.Screen name="info" />
    </Stack>
  );
}
