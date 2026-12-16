import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function FreelancerJobDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { palette, jobs, submitProposal, runAiTool } = useMobileApp();

  const job = jobs.find((j) => String(j.id) === id) || jobs[0];
  const [budget, setBudget] = useState('4800');
  const [duration, setDuration] = useState(job.duration || '1-3 months');
  const [coverLetter, setCoverLetter] = useState(
    `Hello ${job.client} team, I can deliver "${job.title}" cleanly using ${job.skills.slice(0, 3).join(', ')} in structured escrow milestones.`
  );

  const handleAiPolish = () => {
    const improved = runAiTool('Proposal Assist', job.title);
    setCoverLetter(improved);
  };

  const handleSubmit = () => {
    if (!coverLetter.trim()) {
      Alert.alert('Cover Letter Required', 'Please write a short proposal pitch.');
      return;
    }
    submitProposal({
      jobId: job.id,
      coverLetter: coverLetter.trim(),
      proposedBudget: Number(budget) || 4500,
      duration,
    });
    Alert.alert('Proposal Sent!', `Bid submitted for ${job.title}.`);
    router.replace('/(freelancer)/proposals');
  };

  return (
    <ScreenContainer>
      <AppHeader title="Apply to Project" subtitle={job.client} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.row}>
            <Badge label={job.category} tone="primary" />
            <Badge label={`${job.matchScore}% AI Match`} tone="success" />
          </View>
          <Text style={{ fontSize: 17, fontWeight: '800', color: palette.text }}>{job.title}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            {job.budget} · {job.duration} · {job.experience}
          </Text>
          <Text style={{ fontSize: 13, color: palette.text, lineHeight: 19 }}>{job.description}</Text>
          <View style={styles.skills}>
            {job.skills.map((s) => (
              <Badge key={s} label={s} tone="neutral" />
            ))}
          </View>
        </Card>

        <Card>
          <Text style={{ fontSize: 16, fontWeight: '800', color: palette.text }}>Submit Proposal</Text>
          <FieldInput
            label="Proposed Total Budget ($ USD)"
            value={budget}
            onChangeText={setBudget}
            keyboardType="numeric"
          />
          <FieldInput
            label="Estimated Delivery Duration"
            value={duration}
            onChangeText={setDuration}
          />
          <FieldInput
            label="Cover Letter"
            value={coverLetter}
            onChangeText={setCoverLetter}
            multiline
            numberOfLines={4}
            style={{ minHeight: 96, textAlignVertical: 'top' }}
          />
          <PrimaryButton label="✦ Polish with AI Coach" variant="secondary" onPress={handleAiPolish} />
          <PrimaryButton label="Submit Proposal to Client" onPress={handleSubmit} />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  row: { flexDirection: 'row', gap: 8 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
