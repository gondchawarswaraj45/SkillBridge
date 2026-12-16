import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, PrimaryButton } from '../../components/ui';
import { MobileProposal, useMobileApp } from '../../context/MobileAppContext';

export default function ClientProposalsScreen() {
  const router = useRouter();
  const { palette, proposals, updateProposalStatus } = useMobileApp();
  const [filter, setFilter] = useState<'ALL' | MobileProposal['status']>('ALL');

  const list = proposals.filter((p) => filter === 'ALL' || p.status === filter);

  return (
    <ScreenContainer>
      <AppHeader title="Proposals Inbox" subtitle={`${proposals.length} bids received`} showBack={false} />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {(['ALL', 'SUBMITTED', 'SHORTLISTED', 'ACCEPTED', 'REJECTED'] as const).map((status) => (
            <FilterChip key={status} label={status} active={filter === status} onPress={() => setFilter(status)} />
          ))}
        </ScrollView>

        {list.map((p) => (
          <Card key={p.id}>
            <View style={styles.rowBetween}>
              <Badge
                label={p.status}
                tone={
                  p.status === 'ACCEPTED'
                    ? 'success'
                    : p.status === 'SHORTLISTED'
                    ? 'secondary'
                    : p.status === 'REJECTED'
                    ? 'danger'
                    : 'primary'
                }
              />
              <Text style={{ fontWeight: '800', color: palette.primary }}>
                ${p.proposedBudget.toLocaleString()}
              </Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{p.freelancerName}</Text>
            <Text style={{ fontSize: 12, fontWeight: '600', color: palette.secondary }}>{p.jobTitle}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              Est. {p.duration} · Submitted {p.submittedAt}
            </Text>
            <Text style={{ fontSize: 12, color: palette.text }}>{p.coverLetter}</Text>

            <View style={styles.actions}>
              {p.status !== 'SHORTLISTED' && p.status !== 'ACCEPTED' && (
                <PrimaryButton
                  label="Shortlist"
                  variant="outline"
                  onPress={() => updateProposalStatus(p.id, 'SHORTLISTED')}
                  style={{ flex: 1 }}
                />
              )}
              {p.status !== 'REJECTED' && p.status !== 'ACCEPTED' && (
                <PrimaryButton
                  label="Reject"
                  variant="danger"
                  onPress={() => updateProposalStatus(p.id, 'REJECTED')}
                  style={{ flex: 1 }}
                />
              )}
              {p.status !== 'ACCEPTED' ? (
                <PrimaryButton
                  label="Accept & Hire →"
                  variant="success"
                  onPress={() => {
                    router.push(`/(client)/contracts?proposalId=${p.id}`);
                  }}
                  style={{ flex: 1 }}
                />
              ) : (
                <PrimaryButton
                  label="Open Contract Workspace →"
                  onPress={() => {
                    Alert.alert('Active Contract', 'Navigate into Shared Workspace.');
                    router.push('/(client)/contracts');
                  }}
                  style={{ flex: 1 }}
                />
              )}
            </View>
          </Card>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  tabs: { gap: 8, paddingVertical: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
});
