import React, { useState } from 'react';
import { ScrollView, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleReset = () => {
    if (token.trim().length < 4) {
      Alert.alert('Invalid Code', 'Enter the 6-digit recovery code sent to your email.');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Weak Password', 'Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Mismatch', 'New password and confirmation do not match.');
      return;
    }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      router.replace({
        pathname: '/(auth)/auth-success',
        params: {
          title: 'Password Updated',
          message: 'Your SkillBridge password has been reset successfully. Sign in with your new credentials.',
        },
      });
    }, 250);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Set New Password" subtitle="Complete Account Recovery" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <Text style={[styles.heading, { color: palette.text }]}>Create Strong Password</Text>
          <Text style={[styles.body, { color: palette.textMuted }]}>
            Enter your recovery verification code and choose a new password (8+ characters).
          </Text>
          <FieldInput
            label="Recovery Code"
            value={token}
            onChangeText={setToken}
            placeholder="123456"
            keyboardType="number-pad"
          />
          <FieldInput
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          <FieldInput
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          <PrimaryButton
            label={saving ? 'Updating...' : 'Update Password'}
            loading={saving}
            onPress={handleReset}
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 16, fontWeight: '800' },
  body: { fontSize: 12, lineHeight: 18, marginBottom: 6 },
});
