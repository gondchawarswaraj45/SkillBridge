import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function PublicFreelancersScreen() {
  const router = useRouter();
  const { palette, freelancers } = useMobileApp();
  const [search, setSearch] = useState('');

  const list = freelancers.filter((f) => {
    const text = search.trim().toLowerCase();
    return (
      !text ||
      f.name.toLowerCase().includes(text) ||
      f.title.toLowerCase().includes(text) ||
      f.skills.some((s) => s.toLowerCase().includes(text))
    );
  });

  return (
    <ScreenContainer>
      <AppHeader title="Find Freelancers" subtitle={`${list.length} vetted specialists`} />
      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search AI engineers, designers, React Native..."
          placeholderTextColor={palette.textMuted}
          style={[
            styles.searchInput,
            { backgroundColor: palette.card, borderColor: palette.border, color: palette.text },
          ]}
        />

        {list.map((f) => (
          <TouchableOpacity
            key={f.id}
            activeOpacity={0.85}
            onPress={() => router.push(`/(public)/freelancer-detail?id=${f.id}`)}
          >
            <Card>
              <View style={styles.rowBetween}>
                <Badge label={`${f.matchScore}% Match`} tone="success" />
                <Text style={{ fontSize: 13, fontWeight: '800', color: palette.primary }}>{f.rateLabel}</Text>
              </View>
              <Text style={[styles.name, { color: palette.text }]}>{f.name}</Text>
              <Text style={{ fontSize: 12, fontWeight: '600', color: palette.secondary }}>{f.title}</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>
                {f.location} · ★ {f.rating} ({f.reviewsCount} reviews) · {f.earned}
              </Text>
              <View style={styles.skillRow}>
                {f.skills.slice(0, 4).map((s) => (
                  <Badge key={s} label={s} tone="neutral" />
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
});
