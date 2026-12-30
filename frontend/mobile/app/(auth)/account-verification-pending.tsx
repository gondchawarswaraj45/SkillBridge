import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, Card, Badge, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function AccountVerificationPendingScreen() {
  const router = useRouter();
  const { palette, currentUser, logout } = useMobileApp();
  const [resent, setResent] = useState(false);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.center}>
            <Badge label="Verification Pending" tone="warning" />
            <Text style={[styles.title, { color: palette.text }]}>Account Review In Progress</Text>
            <Text style={[styles.body, { color: palette.textMuted }]}>
              We sent a verification check for {currentUser.email}. Complete email verification or await
              identity review clearance to unlock full marketplace bidding and escrow withdrawals.
            </Text>
          </View>
          <PrimaryButton
            label="Enter Verification OTP"
            onPress={() => router.push('/(auth)/verify-email')}
          />
          <PrimaryButton
            label={resent ? 'Verification Email Resent ✓' : 'Resend Verification Email'}
            variant="secondary"
            onPress={() => {
              setResent(true);
              Alert.alert('Email Sent', `Fresh verification code queued for ${currentUser.email}.`);
            }}
          />
          <PrimaryButton
            label="Back to Sign In"
            variant="outline"
            onPress={() => {
              logout();
              router.replace('/(auth)/login');
            }}
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  center: { alignItems: 'center', gap: 10, paddingVertical: 10 },
  title: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 13, lineHeight: 20, textAlign: 'center' },
});
