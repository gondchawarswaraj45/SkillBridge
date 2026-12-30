import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, Card, Badge, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function AuthSuccessScreen() {
  const router = useRouter();
  const { title, message, target } = useLocalSearchParams<{
    title?: string;
    message?: string;
    target?: string;
  }>();
  const { palette } = useMobileApp();

  const nextRoute = target === 'onboarding' ? '/(auth)/onboarding' : '/(auth)/login';

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.center}>
            <View style={[styles.iconCircle, { backgroundColor: palette.cardAlt }]}>
              <Text style={{ fontSize: 28 }}>✓</Text>
            </View>
            <Badge label="Action Confirmed" tone="success" />
            <Text style={[styles.title, { color: palette.text }]}>
              {title || 'Authentication Successful'}
            </Text>
            <Text style={[styles.body, { color: palette.textMuted }]}>
              {message || 'Your account verification succeeded. You can now continue inside SkillBridge.'}
            </Text>
          </View>
          <PrimaryButton
            label={target === 'onboarding' ? 'Continue to Onboarding →' : 'Proceed to Sign In →'}
            onPress={() => router.replace(nextRoute)}
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  center: { alignItems: 'center', gap: 10, paddingVertical: 12 },
  iconCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 13, lineHeight: 20, textAlign: 'center' },
});
