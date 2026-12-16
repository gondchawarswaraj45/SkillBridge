import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function ClientPostProjectWizardScreen() {
  const router = useRouter();
  const { palette, postJob, runAiTool } = useMobileApp();
  const [step, setStep] = useState(1);

  const [title, setTitle] = useState('Enterprise Payment Ledger & Analytics Dashboard');
  const [category, setCategory] = useState('Web Development');
  const [skills, setSkills] = useState('Java, Spring Boot, React, TypeScript');
  const [description, setDescription] = useState(
    'Design and build our real-time settlement telemetry web application with milestone escrow tracking.'
  );
  const [objectives, setObjectives] = useState('Role-based auth, interactive charts, 85%+ test coverage');
  const [budget, setBudget] = useState('$4,500 - $6,000');
  const [duration, setDuration] = useState('1-3 months');
  const [experience, setExperience] = useState('Expert');

  const handleGenerateScope = () => {
    const generated = runAiTool('Project Scope Generator', title);
    setDescription(generated);
  };

  const handleEstimateBudget = () => {
    const est = runAiTool('Budget Estimator', title);
    Alert.alert('AI Budget Estimate', est);
  };

  const handlePublish = (asDraft: boolean) => {
    if (!title.trim()) {
      Alert.alert('Title Required', 'Enter a clear project title.');
      return;
    }
    postJob({
      title: title.trim(),
      category,
      budget,
      type: 'Fixed Price (Escrow)',
      duration,
      experience,
      description,
      objectives,
      skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      status: asDraft ? 'DRAFT' : 'OPEN',
    });
    Alert.alert(asDraft ? 'Draft Saved' : 'Project Published!', 'Updated your My Projects hub.');
    router.replace('/(client)/projects');
  };

  return (
    <ScreenContainer>
      <AppHeader title="Post Project Wizard" subtitle={`Step ${step} of 4`} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <Badge label={`Step ${step} / 4 · ${Math.round((step / 4) * 100)}%`} tone="secondary" />

          {step === 1 && (
            <View style={{ marginTop: 8 }}>
              <FieldInput label="Project Title" value={title} onChangeText={setTitle} />
              <FieldInput label="Category" value={category} onChangeText={setCategory} />
              <FieldInput label="Required Skills (comma-separated)" value={skills} onChangeText={setSkills} />
            </View>
          )}

          {step === 2 && (
            <View style={{ marginTop: 8, gap: 8 }}>
              <PrimaryButton label="✦ Auto-Generate AI Scope" variant="secondary" onPress={handleGenerateScope} />
              <FieldInput
                label="Detailed Scope Description"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                style={{ minHeight: 100, textAlignVertical: 'top' }}
              />
              <FieldInput label="Key Objectives" value={objectives} onChangeText={setObjectives} />
            </View>
          )}

          {step === 3 && (
            <View style={{ marginTop: 8, gap: 8 }}>
              <PrimaryButton label="✦ Estimate Budget with AI" variant="secondary" onPress={handleEstimateBudget} />
              <FieldInput label="Budget Band" value={budget} onChangeText={setBudget} />
              <FieldInput label="Expected Duration" value={duration} onChangeText={setDuration} />
              <FieldInput label="Experience Level" value={experience} onChangeText={setExperience} />
            </View>
          )}

          {step === 4 && (
            <View style={{ marginTop: 8, gap: 6 }}>
              <Badge label="Final Preview Ready" tone="success" />
              <Text style={{ fontSize: 16, fontWeight: '800', color: palette.text }}>{title}</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>
                {category} · {budget} · {duration} ({experience})
              </Text>
              <Text style={{ fontSize: 12, color: palette.text }}>{description}</Text>
            </View>
          )}

          <View style={styles.btnRow}>
            {step > 1 && (
              <PrimaryButton label="Back" variant="outline" onPress={() => setStep((s) => s - 1)} style={{ flex: 1 }} />
            )}
            {step < 4 ? (
              <PrimaryButton label="Next →" onPress={() => setStep((s) => s + 1)} style={{ flex: 1 }} />
            ) : (
              <>
                <PrimaryButton label="Save Draft" variant="outline" onPress={() => handlePublish(true)} style={{ flex: 1 }} />
                <PrimaryButton label="Publish Live" variant="success" onPress={() => handlePublish(false)} style={{ flex: 1 }} />
              </>
            )}
          </View>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 36 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
});
