import React, { useState } from 'react';
import { ScrollView, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function FreelancerRegisterScreen() {
  const { fullName = '', email = '', password = 'DemoPass123' } = useLocalSearchParams<{
    fullName?: string;
    email?: string;
    password?: string;
  }>();
  const router = useRouter();
  const { registerAsync } = useMobileApp();

  const [title, setTitle] = useState('Full-Stack Java & React Native Engineer');
  const [skillsText, setSkillsText] = useState('Java, Spring Boot, React Native, TypeScript');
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
        role: 'FREELANCER',
        titleOrCompany: title,
        skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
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
      <AppHeader title="Freelancer Setup" subtitle={email || 'Step 2 of 2'} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <FieldInput
            label="Primary Headline"
            value={title}
            onChangeText={setTitle}
            placeholder="Senior React Native Architect"
          />
          <FieldInput
            label="Core Skills (comma-separated)"
            value={skillsText}
            onChangeText={setSkillsText}
            placeholder="React Native, Spring Boot, PostgreSQL"
          />
          <PrimaryButton
            label={submitting ? 'Creating Account...' : 'Create Account & Verify Email'}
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
