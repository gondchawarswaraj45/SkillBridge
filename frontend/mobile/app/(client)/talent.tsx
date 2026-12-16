import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, Modal, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function ClientTalentScreen() {
  const router = useRouter();
  const {
    palette,
    freelancers,
    savedFreelancerIds,
    compareFreelancerIds,
    invitedFreelancerIds,
    toggleSaveFreelancer,
    toggleCompareFreelancer,
    inviteFreelancer,
  } = useMobileApp();

  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const visible = freelancers.filter((f) => {
    if (savedOnly && !savedFreelancerIds.includes(f.id)) return false;
    const text = query.trim().toLowerCase();
    return (
      !text ||
      f.name.toLowerCase().includes(text) ||
      f.title.toLowerCase().includes(text) ||
      f.skills.some((s) => s.toLowerCase().includes(text))
    );
  });

  const compared = freelancers.filter((f) => compareFreelancerIds.includes(f.id));

  return (
    <ScreenContainer>
      <AppHeader
        title="Find Talent"
        subtitle={`${visible.length} vetted specialists`}
        showBack={false}
        rightSlot={
          <TouchableOpacity
            onPress={() => setCompareOpen(true)}
            style={[styles.comparePill, { backgroundColor: palette.secondary }]}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>
              Compare ({compared.length})
            </Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search AI, React Native, DevOps..."
          placeholderTextColor={palette.textMuted}
          style={[styles.search, { backgroundColor: palette.card, borderColor: palette.border, color: palette.text }]}
        />

        <View style={styles.row}>
          <FilterChip label="All Talent" active={!savedOnly} onPress={() => setSavedOnly(false)} />
          <FilterChip label={`Saved (${savedFreelancerIds.length})`} active={savedOnly} onPress={() => setSavedOnly(true)} />
          <FilterChip label="AI Matcher" active={false} onPress={() => router.push('/(client)/ai')} />
        </View>

        {visible.map((t) => {
          const isSaved = savedFreelancerIds.includes(t.id);
          const isCompare = compareFreelancerIds.includes(t.id);
          const isInvited = invitedFreelancerIds.includes(t.id);

          return (
            <Card key={t.id}>
              <View style={styles.rowBetween}>
                <Badge label={`${t.matchScore}% AI Fit`} tone="success" />
                <View style={styles.row}>
                  <TouchableOpacity onPress={() => toggleSaveFreelancer(t.id)}>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: isSaved ? palette.warning : palette.textMuted }}>
                      {isSaved ? '★ Saved' : '☆ Save'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => toggleCompareFreelancer(t.id)}>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: isCompare ? palette.secondary : palette.textMuted }}>
                      {isCompare ? '✓ Compare' : '+ Compare'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={{ fontSize: 16, fontWeight: '800', color: palette.text }}>{t.name}</Text>
              <Text style={{ fontSize: 12, fontWeight: '600', color: palette.secondary }}>
                {t.title} · {t.rateLabel}
              </Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>
                {t.location} · ★ {t.rating} ({t.reviewsCount}) · {t.earned}
              </Text>
              <View style={styles.skills}>
                {t.skills.slice(0, 4).map((s) => (
                  <Badge key={s} label={s} tone="neutral" />
                ))}
              </View>

              <View style={styles.actionRow}>
                <PrimaryButton
                  label="Profile"
                  variant="outline"
                  onPress={() => router.push(`/(client)/talent-detail?id=${t.id}`)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  label={isInvited ? 'Invited ✓' : 'Invite'}
                  variant={isInvited ? 'success' : 'secondary'}
                  onPress={() => {
                    inviteFreelancer(t.id);
                    Alert.alert('Invited', `${t.name} invited to your project.`);
                  }}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          );
        })}
      </ScrollView>

      <Modal visible={compareOpen} animationType="slide" onRequestClose={() => setCompareOpen(false)}>
        <ScreenContainer>
          <AppHeader title="Compare Specialists" subtitle={`${compared.length} selected`} showBack={false} />
          <ScrollView contentContainerStyle={styles.content}>
            {compared.map((c) => (
              <Card key={c.id}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: palette.text }}>{c.name}</Text>
                  <Badge label={`${c.matchScore}% Match`} tone="success" />
                </View>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>
                  Rate: {c.rateLabel} · Rating: {c.rating} ★ · Exp: {c.experienceYears} yrs · Earned: {c.earned}
                </Text>
                <PrimaryButton
                  label={`Hire ${c.name.split(' ')[0]} →`}
                  variant="secondary"
                  onPress={() => {
                    setCompareOpen(false);
                    router.push(`/(client)/contracts?freelancerId=${c.id}`);
                  }}
                />
              </Card>
            ))}
            <PrimaryButton label="Close Comparison" variant="outline" onPress={() => setCompareOpen(false)} />
          </ScrollView>
        </ScreenContainer>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  search: { height: 42, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 13 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  comparePill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
});
