import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, PrimaryButton } from '../../components/ui';
import { ADMIN_THEME } from '../../constants/theme';
import { useMobileApp } from '../../context/MobileAppContext';

export default function AdminMobileLoginScreen() {
  const router = useRouter();
  const { loginAsync } = useMobileApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAdminLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert('Missing Credentials', 'Enter administrator username and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginAsync(username, password, 'ADMIN');
      if (!res.success) {
        Alert.alert('Access Denied', res.message || 'Invalid administrator credentials.');
        return;
      }
      router.replace('/(admin)');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Image
              source={require('../../assets/skillbridge-mark.png')}
              style={styles.logoImage}
              resizeMode="cover"
            />
            <View>
              <Text style={styles.brandText}>SkillBridge Admin</Text>
              <Text style={styles.subBrandText}>Restricted Governance Console</Text>
            </View>
          </View>

          <Text style={styles.title}>Admin Console Login</Text>
          <Text style={styles.subtitle}>
            Authorized administrators only. Public navigation and password reset options are disabled.
          </Text>

          <View style={styles.credBox}>
            <Text style={styles.credText}>Username: admin · Password: admin123</Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Admin Username</Text>
            <TextInput
              style={styles.input}
              placeholder="admin"
              placeholderTextColor={ADMIN_THEME.placeholder}
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={ADMIN_THEME.placeholder}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <PrimaryButton
            label={submitting ? 'Authenticating...' : 'Sign In to Admin Portal'}
            loading={submitting}
            onPress={() => void handleAdminLogin()}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: ADMIN_THEME.bg,
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: ADMIN_THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ADMIN_THEME.border,
    padding: 22,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_THEME.border,
    paddingBottom: 14,
  },
  logoImage: {
    width: 40,
    height: 40,
    borderRadius: 11,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: ADMIN_THEME.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontWeight: '800', color: ADMIN_THEME.bg, fontSize: 15 },
  brandText: { color: ADMIN_THEME.text, fontWeight: '800', fontSize: 16 },
  subBrandText: { color: ADMIN_THEME.textMuted, fontSize: 11, fontWeight: '600' },
  title: { color: ADMIN_THEME.text, fontSize: 22, fontWeight: '800', marginTop: 4 },
  subtitle: { color: ADMIN_THEME.textMuted, fontSize: 12, lineHeight: 18 },
  credBox: {
    backgroundColor: ADMIN_THEME.accentSoft,
    borderColor: ADMIN_THEME.accentBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  credText: { color: ADMIN_THEME.accentText, fontSize: 12, fontWeight: '700' },
  fieldGroup: { gap: 6 },
  label: { color: ADMIN_THEME.textSubtle, fontSize: 12, fontWeight: '700' },
  input: {
    backgroundColor: ADMIN_THEME.bg,
    borderColor: ADMIN_THEME.inputBorder,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: ADMIN_THEME.text,
    fontSize: 14,
  },
});
