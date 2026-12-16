import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function PublicProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { palette, jobs, isAuthenticated, currentUser } = useMobileApp();

  const job = jobs.find((j) => String(j.id) === id) || jobs[0];

  const handleApply = () => {
    if (!isAuthenticated) {
      router.push('/(auth)/login');
      return;
    }
    if (currentUser.role === 'FREELANCER') {
      router.push(`/(freelancer)/job-detail?id=${job.id}`);
    } else {
      router.push('/(client)/projects');
    }
  };

  return (
    <ScreenContainer>
      <AppHeader title="Project Brief" subtitle={job.client} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.row}>
            <Badge label={job.category} tone="primary" />
            <Badge label={`${job.matchScore}% AI Fit`} tone="success" />
          </View>
          <Text style={[styles.title, { color: palette.text }]}>{job.title}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            {job.budget} · {job.duration} · {job.experience} Level · {job.proposalsCount} proposals
          </Text>
          <Text style={[styles.body, { color: palette.text }]}>{job.description}</Text>

          {job.objectives ? (
            <View style={{ marginTop: 6 }}>
              <Text style={[styles.subhead, { color: palette.text }]}>Objectives</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>{job.objectives}</Text>
            </View>
          ) : null}

          <View style={styles.skills}>
            {job.skills.map((s) => (
              <Badge key={s} label={s} tone="neutral" />
            ))}
          </View>
        </Card>

        <Card>
          <Text style={[styles.subhead, { color: palette.text }]}>Client Reputation</Text>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>{job.client}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            ★ {job.clientRating} Rating · {job.clientSpent}
          </Text>
          <PrimaryButton
            label={isAuthenticated ? 'Submit Proposal' : 'Sign In to Submit Proposal'}
            onPress={handleApply}
            style={{ marginTop: 8 }}
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  row: { flexDirection: 'row', gap: 8 },
  title: { fontSize: 18, fontWeight: '800', marginTop: 4 },
  body: { fontSize: 13, lineHeight: 20, marginTop: 6 },
  subhead: { fontSize: 13, fontWeight: '800', marginBottom: 4 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
});
