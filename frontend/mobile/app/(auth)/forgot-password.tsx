import React, { useState } from 'react';
import { ScrollView, Text, Alert, StyleSheet } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';
import { mobileAuthService } from '../../services/auth.service';
import { zodFormResolver } from '../../utils/zodResolver';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@skillbridge/shared';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  const [sent, setSent] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodFormResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSend = async (data: ForgotPasswordFormData) => {
    await mobileAuthService.forgotPassword(data.email.trim(), () => ({ dispatched: true }));
    setSent(true);
    Alert.alert('Reset Link Sent', `Password reset instructions prepared for ${data.email}.`);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Reset Password" subtitle="Account Recovery" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <Text style={{ fontSize: 14, fontWeight: '800', color: palette.text }}>
            Recover Account Access
          </Text>
          <Text style={{ fontSize: 12, color: palette.textMuted, marginBottom: 6 }}>
            Enter your account email to receive password reset instructions.
          </Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <FieldInput
                label="Account Email"
                value={value}
                onChangeText={onChange}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email?.message}
              />
            )}
          />
          <PrimaryButton
            label={sent ? 'Reset Sent ✓ Return to Login' : 'Send Reset Link'}
            onPress={() => (sent ? router.replace('/(auth)/login') : handleSubmit(onSend)())}
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
});
