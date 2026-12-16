import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function OnboardingWizardScreen() {
  const router = useRouter();
  const { palette, currentUser, myProfile, clientProfile, completeOnboarding, runAiTool } = useMobileApp();
  const isClient = currentUser.role === 'CLIENT';
  const [step, setStep] = useState(1);
  const totalSteps = isClient ? 4 : 5;

  const [title, setTitle] = useState(myProfile.title);
  const [skills, setSkills] = useState(myProfile.skills.join(', '));
  const [hourlyRate, setHourlyRate] = useState(String(myProfile.hourlyRate));
  const [location, setLocation] = useState(isClient ? clientProfile.location : myProfile.location);
  const [companyName, setCompanyName] = useState(clientProfile.companyName);
  const [industry, setIndustry] = useState(clientProfile.industry);
  const [aiAudit, setAiAudit] = useState('');

  const handleFinish = () => {
    completeOnboarding({
      title,
      skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      hourlyRate: Number(hourlyRate) || 75,
      companyName,
      industry,
      location,
    });
    router.replace(isClient ? '/(client)' : '/(freelancer)');
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={isClient ? 'Client Onboarding' : 'Freelancer Onboarding'}
        subtitle={`Step ${step} of ${totalSteps}`}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.progressHeader}>
            <Badge label={`Progress: ${Math.round((step / totalSteps) * 100)}%`} tone="primary" />
            <Text style={{ fontSize: 11, color: palette.textMuted }}>
              {isClient ? 'Client Setup' : 'Talent Setup'}
            </Text>
          </View>

          <View style={[styles.track, { backgroundColor: palette.cardAlt }]}>
            <View
              style={[
                styles.fill,
                { width: `${Math.round((step / totalSteps) * 100)}%`, backgroundColor: palette.primary },
              ]}
            />
          </View>

          {step === 1 && (
            <View style={{ gap: 8, marginTop: 8 }}>
              <Text style={[styles.heading, { color: palette.text }]}>
                Welcome, {currentUser.name}
              </Text>
              <Text style={{ fontSize: 13, color: palette.textMuted, lineHeight: 20 }}>
                Complete this quick mobile setup so our AI matching engine tailors {isClient ? 'specialist shortlists' : 'high-fit projects'} right to your profile.
              </Text>
              <FieldInput label="Location / Timezone" value={location} onChangeText={setLocation} />
            </View>
          )}

          {step === 2 && !isClient && (
            <View style={{ marginTop: 8 }}>
              <FieldInput label="Professional Headline" value={title} onChangeText={setTitle} />
              <FieldInput label="Skills (comma-separated)" value={skills} onChangeText={setSkills} />
            </View>
          )}

          {step === 2 && isClient && (
            <View style={{ marginTop: 8 }}>
              <FieldInput label="Company Name" value={companyName} onChangeText={setCompanyName} />
              <FieldInput label="Primary Industry" value={industry} onChangeText={setIndustry} />
            </View>
          )}

          {step === 3 && !isClient && (
            <View style={{ marginTop: 8, gap: 10 }}>
              <FieldInput
                label="Hourly Rate ($ USD)"
                value={hourlyRate}
                onChangeText={setHourlyRate}
                keyboardType="numeric"
              />
              <PrimaryButton
                label="Run AI Resume & Skill Audit"
                variant="secondary"
                onPress={() => setAiAudit(runAiTool('Resume Analyzer', skills))}
              />
              {aiAudit ? (
                <Text style={{ fontSize: 12, color: palette.textMuted, lineHeight: 18 }}>{aiAudit}</Text>
              ) : null}
            </View>
          )}

          {((step === 3 && isClient) || (step === 4 && !isClient)) && (
            <View style={{ marginTop: 8, gap: 6 }}>
              <Text style={[styles.heading, { color: palette.text }]}>Ready to Launch</Text>
              <Text style={{ fontSize: 13, color: palette.textMuted }}>
                Review your details and enter your mobile workspace dashboard.
              </Text>
            </View>
          )}

          {((step === 4 && isClient) || (step === 5 && !isClient)) && (
            <View style={{ marginTop: 8, gap: 6 }}>
              <Badge label="Final Verification Preview" tone="success" />
              <Text style={[styles.heading, { color: palette.text }]}>
                {isClient ? companyName : title}
              </Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>Location: {location}</Text>
            </View>
          )}

          <View style={styles.btnRow}>
            {step > 1 && (
              <PrimaryButton
                label="Back"
                variant="outline"
                onPress={() => setStep((s) => s - 1)}
                style={{ flex: 1 }}
              />
            )}
            <PrimaryButton
              label={step === totalSteps ? 'Complete Setup ✓' : 'Next Step →'}
              onPress={() => (step === totalSteps ? handleFinish() : setStep((s) => s + 1))}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { height: 7, borderRadius: 99, overflow: 'hidden', marginVertical: 8 },
  fill: { height: '100%', borderRadius: 99 },
  heading: { fontSize: 18, fontWeight: '800' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
