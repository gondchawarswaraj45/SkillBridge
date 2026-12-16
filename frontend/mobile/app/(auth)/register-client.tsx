import React, { useState } from 'react';
import { ScrollView, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function ClientRegisterScreen() {
  const { fullName = '', email = '', password = 'DemoPass123' } = useLocalSearchParams<{
    fullName?: string;
    email?: string;
    password?: string;
  }>();
  const router = useRouter();
  const { registerAsync } = useMobileApp();

  const [companyName, setCompanyName] = useState('Apex Financial Labs');
  const [industry, setIndustry] = useState('Financial Technology (FinTech)');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!fullName || !email) {
      Alert.alert('Incomplete Registration', 'Please start from the main Sign Up page.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await registerAsync({
        name: fullName,
        email,
        password,
        role: 'CLIENT',
        titleOrCompany: companyName.trim(),
      });
      if (!res.success) {
        Alert.alert('Registration Error', res.message || 'Could not register.');
        return;
      }
      router.replace('/(auth)/verify-email');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader title="Client Setup" subtitle={email || 'Step 2 of 2'} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <FieldInput
            label="Company Name"
            value={companyName}
            onChangeText={setCompanyName}
          />
          <FieldInput
            label="Industry"
            value={industry}
            onChangeText={setIndustry}
          />
          <PrimaryButton
            label={submitting ? 'Creating Account...' : 'Create Client Account & Verify Email'}
            loading={submitting}
            onPress={() => void handleSubmit()}
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
});
