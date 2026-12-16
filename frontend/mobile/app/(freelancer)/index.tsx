import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, PrimaryButton, StatTile } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function FreelancerMobileDashboard() {
  const router = useRouter();
  const { palette, currentUser, jobs, proposals, contracts, milestones, myProfile } = useMobileApp();

  const activeProposalCount = proposals.filter(
    (p) => p.status === 'SUBMITTED' || p.status === 'SHORTLISTED'
  ).length;
  const activeContracts = contracts.filter((c) => c.status === 'ACTIVE');

  return (
    <ScreenContainer>
      <AppHeader
        title="Freelancer Hub"
        subtitle={myProfile.fullName}
        showBack={false}
        rightSlot={<Badge label={`$${currentUser.balance.toLocaleString()}`} tone="success" />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={{ backgroundColor: palette.primary, borderColor: palette.primary, padding: 18 }}>
          <Badge label="VERIFIED TALENT" tone="secondary" />
          <Text style={styles.heroTitle}>Welcome, {myProfile.fullName.split(' ')[0]}!</Text>
          <Text style={styles.heroSub}>
            {activeContracts.length} active contracts · ${currentUser.escrowLocked.toLocaleString()} escrow secured
          </Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              onPress={() => router.push('/(freelancer)/proposals')}
              style={styles.heroPillBtn}
            >
              <Text style={styles.heroPillText}>Proposals ({activeProposalCount})</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(freelancer)/messages')}
              style={styles.heroPillBtn}
            >
              <Text style={styles.heroPillText}>Messages</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(freelancer)/meetings')}
              style={styles.heroPillBtn}
            >
              <Text style={styles.heroPillText}>Meetings</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(freelancer)/payments')}
              style={styles.heroPillBtn}
            >
              <Text style={styles.heroPillText}>Wallet & Payouts</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(freelancer)/calendar')}
              style={styles.heroPillBtn}
            >
              <Text style={styles.heroPillText}>Calendar & Reviews</Text>
            </TouchableOpacity>
          </View>
        </Card>

        <View style={styles.statsRow}>
          <StatTile label="Earnings" value={`$${currentUser.balance.toLocaleString()}`} accent={palette.success} />
          <StatTile label="Proposals" value={proposals.length} accent={palette.primary} />
          <StatTile label="Active Work" value={activeContracts.length} accent={palette.secondary} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Upcoming Milestones</Text>
          <TouchableOpacity onPress={() => router.push('/(freelancer)/projects')}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.primary }}>All Projects →</Text>
          </TouchableOpacity>
        </View>

        {milestones.slice(0, 2).map((m) => (
          <TouchableOpacity
            key={m.id}
            activeOpacity={0.85}
            onPress={() => router.push(`/(freelancer)/workspace?contractId=${m.contractId}`)}
          >
            <Card>
              <View style={styles.rowBetween}>
                <Badge label={`Milestone #${m.num} · ${m.status}`} tone={m.status === 'COMPLETED' ? 'success' : 'primary'} />
                <Text style={{ fontWeight: '800', color: palette.text }}>${m.amount}</Text>
              </View>
              <Text style={{ fontSize: 14, fontWeight: '800', color: palette.text }}>{m.title}</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>{m.date}</Text>
            </Card>
          </TouchableOpacity>
        ))}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>AI-Matched Opportunities</Text>
          <TouchableOpacity onPress={() => router.push('/(freelancer)/jobs')}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.primary }}>Browse All →</Text>
          </TouchableOpacity>
        </View>

        {jobs.slice(0, 2).map((job) => (
          <Card key={job.id}>
            <View style={styles.rowBetween}>
              <Badge label={`${job.matchScore}% Match`} tone="success" />
              <Text style={{ fontSize: 12, fontWeight: '800', color: palette.primary }}>{job.budget}</Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{job.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              {job.client} · {job.duration}
            </Text>
            <PrimaryButton
              label="Inspect & Apply →"
              onPress={() => router.push(`/(freelancer)/job-detail?id=${job.id}`)}
              style={{ marginTop: 4 }}
            />
          </Card>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  heroTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '800', marginTop: 6 },
  heroSub: { color: '#E0E7FF', fontSize: 12, marginTop: 4 },
  quickActions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  heroPillBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  heroPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
