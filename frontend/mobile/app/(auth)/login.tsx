import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, FieldInput, PrimaryButton } from '../../components/ui';
import { MobileRole, useMobileApp } from '../../context/MobileAppContext';
import { useMobileTranslation } from '../../hooks/useMobileTranslation';
import { loginSchema, parseZodFormValues } from '@skillbridge/shared';

interface MobileLoginValues {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const router = useRouter();
  const { palette, loginAsync } = useMobileApp();
  const { t } = useMobileTranslation();
  const [role, setRole] = useState<MobileRole>('FREELANCER');
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<MobileLoginValues>({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: MobileLoginValues) => {
    if (role !== 'ADMIN') {
      const check = parseZodFormValues(loginSchema, values);
      if (!check.valid) {
        if (check.fieldErrors.email) {
          setError('email', { message: check.fieldErrors.email.message });
        }
        if (check.fieldErrors.password) {
          setError('password', { message: check.fieldErrors.password.message });
        }
        return;
      }
    } else if (!values.email.trim() || !values.password) {
      setError('email', { message: 'Enter admin username and password' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginAsync(values.email, values.password, role);
      if (!res.success) {
        Alert.alert('Access Denied', res.message || 'Authentication failed.');
        return;
      }

      if (res.role === 'ADMIN') {
        router.replace('/(admin)');
      } else if (res.role === 'CLIENT') {
        router.replace('/(client)');
      } else {
        router.replace('/(freelancer)');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader title={t('nav.login')} subtitle={t('auth.signInSubtitle')} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.heading, { color: palette.text }]}>{t('auth.welcomeBack')}</Text>
        <Text style={[styles.subheading, { color: palette.textMuted }]}>
          {t('auth.signInTitle')}
        </Text>

        <View style={[styles.roleTabs, { backgroundColor: palette.cardAlt }]}>
          {(['FREELANCER', 'CLIENT', 'ADMIN'] as MobileRole[]).map((r) => {
            const active = role === r;
            return (
              <TouchableOpacity
                key={r}
                onPress={() => setRole(r)}
                style={[styles.roleTab, active && { backgroundColor: palette.card }]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.roleTabText,
                    { color: active ? palette.primary : palette.textMuted },
                  ]}
                >
                  {r === 'FREELANCER' ? 'Freelancer' : r === 'CLIENT' ? 'Client' : 'Admin'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Card>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <FieldInput
                label={role === 'ADMIN' ? 'Admin Username' : t('auth.email')}
                placeholder={role === 'ADMIN' ? 'admin' : 'you@example.com'}
                keyboardType={role === 'ADMIN' ? 'default' : 'email-address'}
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
                label={t('auth.password')}
                placeholder="••••••••"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />

          <TouchableOpacity
            onPress={() => router.push('/(auth)/forgot-password')}
            style={{ alignSelf: 'flex-end', marginBottom: 12 }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.primary }}>
              {t('auth.forgotPassword')}
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            label={
              submitting
                ? 'Authenticating...'
                : `${t('nav.login')} (${role === 'ADMIN' ? 'Admin' : role === 'CLIENT' ? 'Client' : 'Freelancer'})`
            }
            loading={submitting}
            onPress={() => void handleSubmit(onSubmit)()}
          />

          {role !== 'ADMIN' && (
            <TouchableOpacity
              style={styles.linkRow}
              onPress={() => router.push('/(auth)/register')}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 13, color: palette.textMuted }}>
                New to SkillBridge?{' '}
                <Text style={{ color: palette.primary, fontWeight: '700' }}>{t('auth.createAccount')}</Text>
              </Text>
            </TouchableOpacity>
          )}
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  heading: { fontSize: 26, fontWeight: '800' },
  subheading: { fontSize: 13, marginTop: 4, marginBottom: 18 },
  roleTabs: { flexDirection: 'row', borderRadius: 14, padding: 4, marginBottom: 16 },
  roleTab: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  roleTabText: { fontSize: 12, fontWeight: '700' },
  linkRow: { marginTop: 14, alignItems: 'center' },
});
