import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function PublicFreelancerDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { palette, freelancers, isAuthenticated, currentUser } = useMobileApp();

  const talent = freelancers.find((f) => String(f.id) === id) || freelancers[0];

  const handleHire = () => {
    if (!isAuthenticated) {
      router.push('/(auth)/login');
      return;
    }
    if (currentUser.role === 'CLIENT') {
      router.push(`/(client)/talent-detail?id=${talent.id}`);
    } else {
      router.push('/(auth)/login');
    }
  };

  return (
    <ScreenContainer>
      <AppHeader title={talent.name} subtitle={talent.rateLabel} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.row}>
            <Badge label={talent.availability} tone="success" />
            <Badge label={`${talent.matchScore}% AI Score`} tone="primary" />
          </View>
          <Text style={[styles.name, { color: palette.text }]}>{talent.name}</Text>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.secondary }}>{talent.title}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            {talent.location} · ★ {talent.rating} ({talent.reviewsCount} reviews) · {talent.earned}
          </Text>
          <Text style={[styles.bio, { color: palette.text }]}>{talent.bio}</Text>
          <View style={styles.skills}>
            {talent.skills.map((s) => (
              <Badge key={s} label={s} tone="neutral" />
            ))}
          </View>
        </Card>

        {talent.portfolio.map((pf) => (
          <Card key={pf.id}>
            <Badge label="Verified Portfolio" tone="secondary" />
            <Text style={[styles.pfTitle, { color: palette.text }]}>{pf.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>{pf.summary}</Text>
          </Card>
        ))}

        <PrimaryButton
          label={isAuthenticated ? 'Invite or Hire Talent' : 'Sign In as Client to Hire'}
          onPress={handleHire}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  row: { flexDirection: 'row', gap: 8 },
  name: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  bio: { fontSize: 13, lineHeight: 20, marginTop: 6 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  pfTitle: { fontSize: 15, fontWeight: '800' },
});
