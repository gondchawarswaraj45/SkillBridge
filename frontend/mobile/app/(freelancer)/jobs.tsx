import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function FreelancerJobsScreen() {
  const router = useRouter();
  const { palette, jobs, savedJobIds, toggleSaveJob } = useMobileApp();
  const [search, setSearch] = useState('');
  const [viewSavedOnly, setViewSavedOnly] = useState(false);

  const visibleJobs = jobs.filter((j) => {
    if (j.status !== 'OPEN') return false;
    if (viewSavedOnly && !savedJobIds.includes(j.id)) return false;
    const text = search.trim().toLowerCase();
    return (
      !text ||
      j.title.toLowerCase().includes(text) ||
      j.client.toLowerCase().includes(text) ||
      j.skills.some((s) => s.toLowerCase().includes(text))
    );
  });

  return (
    <ScreenContainer>
      <AppHeader title="Find Work" subtitle={`${visibleJobs.length} matching projects`} showBack={false} />
      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Filter by title, tech stack, or client..."
          placeholderTextColor={palette.textMuted}
          style={[
            styles.search,
            { backgroundColor: palette.card, borderColor: palette.border, color: palette.text },
          ]}
        />

        <View style={styles.filterRow}>
          <FilterChip label="All Opportunities" active={!viewSavedOnly} onPress={() => setViewSavedOnly(false)} />
          <FilterChip
            label={`Saved (${savedJobIds.length})`}
            active={viewSavedOnly}
            onPress={() => setViewSavedOnly(true)}
          />
          <FilterChip label="My Proposals" active={false} onPress={() => router.push('/(freelancer)/proposals')} />
        </View>

        {visibleJobs.map((job) => {
          const saved = savedJobIds.includes(job.id);
          return (
            <Card key={job.id}>
              <View style={styles.rowBetween}>
                <Badge label={`${job.matchScore}% AI Match`} tone="success" />
                <TouchableOpacity onPress={() => toggleSaveJob(job.id)}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: saved ? palette.warning : palette.textMuted }}>
                    {saved ? '★ Saved' : '☆ Save'}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{job.title}</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>
                {job.client} · {job.budget} · {job.duration}
              </Text>
              <Text numberOfLines={2} style={{ fontSize: 12, color: palette.textMuted }}>
                {job.description}
              </Text>
              <View style={styles.skills}>
                {job.skills.slice(0, 4).map((s) => (
                  <Badge key={s} label={s} tone="primary" />
                ))}
              </View>
              <PrimaryButton
                label="View Details & Apply"
                onPress={() => router.push(`/(freelancer)/job-detail?id=${job.id}`)}
                style={{ marginTop: 4 }}
              />
            </Card>
          );
        })}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  search: { height: 42, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 13 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
