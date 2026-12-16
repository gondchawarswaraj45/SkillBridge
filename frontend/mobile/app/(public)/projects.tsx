import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

const CATEGORIES = ['All', 'Web Development', 'Mobile Development', 'AI & Machine Learning'];

export default function PublicProjectsScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const router = useRouter();
  const { palette, jobs } = useMobileApp();
  const [search, setSearch] = useState(q || '');
  const [category, setCategory] = useState('All');

  const openJobs = jobs.filter((j) => {
    const statusOk = j.status === 'OPEN';
    const catOk = category === 'All' || j.category === category;
    const text = search.trim().toLowerCase();
    const qOk =
      !text ||
      j.title.toLowerCase().includes(text) ||
      j.client.toLowerCase().includes(text) ||
      j.skills.some((s) => s.toLowerCase().includes(text));
    return statusOk && catOk && qOk;
  });

  return (
    <ScreenContainer>
      <AppHeader title="Find Projects" subtitle={`${openJobs.length} open opportunities`} />
      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search React, Spring Boot, AI..."
          placeholderTextColor={palette.textMuted}
          style={[
            styles.searchInput,
            { backgroundColor: palette.card, borderColor: palette.border, color: palette.text },
          ]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((cat) => (
            <FilterChip key={cat} label={cat} active={category === cat} onPress={() => setCategory(cat)} />
          ))}
        </ScrollView>

        {openJobs.map((job) => (
          <TouchableOpacity
            key={job.id}
            activeOpacity={0.85}
            onPress={() => router.push(`/(public)/project-detail?id=${job.id}`)}
          >
            <Card>
              <View style={styles.rowBetween}>
                <Badge label={`${job.matchScore}% AI Match`} tone="success" />
                <Badge label={job.type} tone="neutral" />
              </View>
              <Text style={[styles.title, { color: palette.text }]}>{job.title}</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>
                {job.client} · {job.budget} · {job.duration}
              </Text>
              <Text numberOfLines={2} style={{ fontSize: 12, color: palette.textMuted, lineHeight: 18 }}>
                {job.description}
              </Text>
              <View style={styles.skillRow}>
                {job.skills.slice(0, 4).map((s) => (
                  <Badge key={s} label={s} tone="primary" />
                ))}
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  searchInput: { height: 42, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 13 },
  chips: { gap: 8, paddingVertical: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '800', marginTop: 2 },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
});
