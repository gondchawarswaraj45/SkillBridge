import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';
import { useMobileTranslation } from '../../hooks/useMobileTranslation';
import { zodFormResolver } from '../../utils/zodResolver';
import { registerSchema, type RegisterFormData } from '@skillbridge/shared';

export default function RegisterScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  const { t } = useMobileTranslation();
  const [role, setRole] = useState<'FREELANCER' | 'CLIENT'>('FREELANCER');

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodFormResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      role: 'FREELANCER',
    },
  });

  const handleRoleSelect = (nextRole: 'FREELANCER' | 'CLIENT') => {
    setRole(nextRole);
    setValue('role', nextRole);
  };

  const onContinue = (data: RegisterFormData) => {
    router.push({
      pathname: role === 'CLIENT' ? '/(auth)/register-client' : '/(auth)/register-freelancer',
      params: {
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        password: data.password,
      },
    });
  };

  return (
    <ScreenContainer>
      <AppHeader title={t('auth.createAccount')} subtitle="Freelancer or Client" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.heading, { color: palette.text }]}>Join SkillBridge</Text>
        <Text style={[styles.sub, { color: palette.textMuted }]}>
          Select your role below (Admin accounts cannot be created publicly).
        </Text>

        <View style={styles.roleRow}>
          <TouchableOpacity
            style={[
              styles.roleCard,
              {
                backgroundColor: palette.card,
                borderColor: role === 'FREELANCER' ? palette.primary : palette.border,
              },
            ]}
            onPress={() => handleRoleSelect('FREELANCER')}
            activeOpacity={0.85}
          >
            <Text style={[styles.roleTitle, { color: palette.text }]}>Freelancer</Text>
            <Text style={{ fontSize: 11, color: palette.textMuted }}>Find work &amp; earn via escrow</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.roleCard,
              {
                backgroundColor: palette.card,
                borderColor: role === 'CLIENT' ? palette.secondary : palette.border,
              },
            ]}
            onPress={() => handleRoleSelect('CLIENT')}
            activeOpacity={0.85}
          >
            <Text style={[styles.roleTitle, { color: palette.text }]}>Client</Text>
            <Text style={{ fontSize: 11, color: palette.textMuted }}>Post projects &amp; hire talent</Text>
          </TouchableOpacity>
        </View>

        <Card>
          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, value } }) => (
              <FieldInput
                label="Full Name"
                placeholder="Swaraj Gondchawar"
                value={value}
                onChangeText={onChange}
                error={errors.fullName?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <FieldInput
                label="Work Email"
                placeholder="you@company.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={value}
                onChangeText={onChange}
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <FieldInput
                label="Password (8+ chars, 1 uppercase, 1 number)"
                placeholder="••••••••"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />
          <PrimaryButton
            label={`Continue as ${role === 'CLIENT' ? 'Client' : 'Freelancer'} →`}
            onPress={handleSubmit(onContinue)}
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 24, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 4, marginBottom: 16 },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  roleCard: { flex: 1, padding: 14, borderRadius: 16, borderWidth: 1.5, gap: 4 },
  roleTitle: { fontSize: 14, fontWeight: '800' },
});
