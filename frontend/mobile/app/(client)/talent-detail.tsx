import React from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function ClientTalentDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { palette, freelancers, invitedFreelancerIds, inviteFreelancer, toggleSaveFreelancer, savedFreelancerIds } =
    useMobileApp();

  const talent = freelancers.find((f) => String(f.id) === id) || freelancers[0];
  const isSaved = savedFreelancerIds.includes(talent.id);
  const isInvited = invitedFreelancerIds.includes(talent.id);

  return (
    <ScreenContainer>
      <AppHeader title={talent.name} subtitle={talent.rateLabel} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.row}>
            <Badge label={talent.availability} tone="success" />
            <Badge label={`${talent.matchScore}% AI Compatibility`} tone="primary" />
          </View>
          <Text style={{ fontSize: 20, fontWeight: '800', color: palette.text }}>{talent.name}</Text>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.secondary }}>{talent.title}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            {talent.location} · ★ {talent.rating} ({talent.reviewsCount} reviews) · {talent.earned}
          </Text>
          <Text style={{ fontSize: 13, color: palette.text, lineHeight: 20, marginTop: 4 }}>{talent.bio}</Text>

          <View style={styles.skills}>
            {talent.skills.map((s) => (
              <Badge key={s} label={s} tone="neutral" />
            ))}
          </View>

          <View style={styles.btnRow}>
            <PrimaryButton
              label={isSaved ? 'Saved ★' : 'Save Talent'}
              variant="outline"
              onPress={() => toggleSaveFreelancer(talent.id)}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label={isInvited ? 'Invited ✓' : 'Invite to Job'}
              variant="outline"
              onPress={() => {
                inviteFreelancer(talent.id);
                Alert.alert('Invitation Sent', `${talent.name} received your project invitation.`);
              }}
              style={{ flex: 1 }}
            />
          </View>
          <PrimaryButton
            label={`Hire & Create Contract with ${talent.name.split(' ')[0]} →`}
            variant="secondary"
            onPress={() => router.push(`/(client)/contracts?freelancerId=${talent.id}`)}
          />
        </Card>

        {talent.portfolio.map((pf) => (
          <Card key={pf.id}>
            <Badge label="Verified Case Study" tone="secondary" />
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{pf.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>{pf.summary}</Text>
          </Card>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  row: { flexDirection: 'row', gap: 8 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 4 },
  btnRow: { flexDirection: 'row', gap: 8 },
});
