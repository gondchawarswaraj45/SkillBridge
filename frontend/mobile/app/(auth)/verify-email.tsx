import React, { useState } from 'react';
import { ScrollView, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';
import { mobileAuthService } from '../../services/auth.service';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const { palette, currentUser, markEmailVerified } = useMobileApp();
  const [code, setCode] = useState('482910');

  const handleVerify = async () => {
    if (code.trim().length < 4) {
      Alert.alert('Invalid Code', 'Enter your 6-digit verification code.');
      return;
    }
    await mobileAuthService.verifyEmail(
      { email: currentUser.email, otp: code.trim() },
      () => ({ verified: true })
    );
    markEmailVerified();
    router.replace('/(auth)/onboarding');
  };

  return (
    <ScreenContainer>
      <AppHeader title="Verify Email" subtitle={currentUser.email} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <Badge label="Security Verification" tone="primary" />
          <Text style={[styles.heading, { color: palette.text }]}>Check Your Inbox</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted, lineHeight: 18 }}>
            Enter the 6-digit confirmation code dispatched to {currentUser.email}. (Demo code prefilled.)
          </Text>
          <FieldInput
            label="Verification Code"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
          />
          <PrimaryButton label="Confirm Email & Start Onboarding →" onPress={handleVerify} />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 20, fontWeight: '800', marginTop: 4 },
});
