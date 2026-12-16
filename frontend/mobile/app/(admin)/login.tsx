import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, PrimaryButton } from '../../components/ui';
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
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>SB</Text>
            </View>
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
              placeholderTextColor="#64748B"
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
              placeholderTextColor="#64748B"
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
    backgroundColor: '#020617',
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 22,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingBottom: 14,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontWeight: '800', color: '#020617', fontSize: 15 },
  brandText: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
  subBrandText: { color: '#94A3B8', fontSize: 11, fontWeight: '600' },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 4 },
  subtitle: { color: '#94A3B8', fontSize: 12, lineHeight: 18 },
  credBox: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  credText: { color: '#FCD34D', fontSize: 12, fontWeight: '700' },
  fieldGroup: { gap: 6 },
  label: { color: '#CBD5E1', fontSize: 12, fontWeight: '700' },
  input: {
    backgroundColor: '#020617',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: '#FFFFFF',
    fontSize: 14,
  },
});
