import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, PrimaryButton, StatTile } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function ClientMobileDashboard() {
  const router = useRouter();
  const { palette, clientProfile, currentUser, contracts, proposals, freelancers, milestones } = useMobileApp();

  const totalEscrow = contracts.reduce((acc, c) => acc + c.escrowLocked, 0);
  const reviewPending = milestones.filter(
    (m) => m.status === 'UNDER_REVIEW' || m.status === 'RESUBMITTED'
  ).length;

  return (
    <ScreenContainer>
      <AppHeader
        title="Client Console"
        subtitle={clientProfile.companyName}
        showBack={false}
        rightSlot={<Badge label={`$${currentUser.balance.toLocaleString()}`} tone="secondary" />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={{ backgroundColor: palette.secondary, borderColor: palette.secondary, padding: 18 }}>
          <Badge label="VERIFIED ENTERPRISE CLIENT" tone="primary" />
          <Text style={styles.heroTitle}>{clientProfile.companyName}</Text>
          <Text style={styles.heroSub}>
            {contracts.length} active contracts · ${totalEscrow.toLocaleString()} escrow held · {reviewPending} deliverable(s) awaiting review
          </Text>
          <View style={styles.quickRow}>
            <TouchableOpacity
              onPress={() => router.push('/(client)/post-project')}
              style={styles.heroBtn}
            >
              <Text style={styles.heroBtnText}>+ Post Project</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(client)/ai')}
              style={styles.heroBtn}
            >
              <Text style={styles.heroBtnText}>✦ AI Studio</Text>
            </TouchableOpacity>
          </View>
        </Card>

        <View style={styles.statsRow}>
          <StatTile label="Balance" value={`$${currentUser.balance.toLocaleString()}`} accent={palette.primary} />
          <StatTile label="Proposals" value={proposals.length} accent={palette.warning} />
          <StatTile label="Escrow" value={`$${totalEscrow.toLocaleString()}`} accent={palette.success} />
        </View>

        <View style={styles.quickGrid}>
          <PrimaryButton
            label="Contracts"
            variant="outline"
            onPress={() => router.push('/(client)/contracts')}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Messages"
            variant="outline"
            onPress={() => router.push('/(client)/messages')}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Meetings"
            variant="outline"
            onPress={() => router.push('/(client)/meetings')}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Payments"
            variant="outline"
            onPress={() => router.push('/(client)/payments')}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Calendar"
            variant="outline"
            onPress={() => router.push('/(client)/calendar')}
            style={{ flex: 1 }}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Active Contract Workspaces</Text>
          <TouchableOpacity onPress={() => router.push('/(client)/contracts')}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.secondary }}>All Contracts →</Text>
          </TouchableOpacity>
        </View>

        {contracts.slice(0, 2).map((c) => (
          <Card key={c.id}>
            <View style={styles.rowBetween}>
              <Badge label={c.status} tone={c.status === 'COMPLETED' ? 'success' : 'primary'} />
              <Text style={{ fontWeight: '800', color: palette.secondary }}>${c.amount.toLocaleString()}</Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{c.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              Specialist: {c.freelancerName} · Progress {c.progress}%
            </Text>
            <PrimaryButton
              label="Open Shared Workspace →"
              variant="secondary"
              onPress={() => router.push(`/(client)/workspace?contractId=${c.id}`)}
              style={{ marginTop: 4 }}
            />
          </Card>
        ))}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>AI-Recommended Specialists</Text>
          <TouchableOpacity onPress={() => router.push('/(client)/talent')}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.secondary }}>Directory →</Text>
          </TouchableOpacity>
        </View>

        {freelancers.slice(0, 2).map((t) => (
          <TouchableOpacity
            key={t.id}
            activeOpacity={0.85}
            onPress={() => router.push(`/(client)/talent-detail?id=${t.id}`)}
          >
            <Card>
              <View style={styles.rowBetween}>
                <Badge label={`${t.matchScore}% AI Match`} tone="success" />
                <Text style={{ fontWeight: '800', color: palette.text }}>{t.rateLabel}</Text>
              </View>
              <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{t.name}</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>{t.title}</Text>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 6 },
  heroSub: { color: '#EDE9FE', fontSize: 12, marginTop: 4 },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  heroBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  heroBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: 10 },
  quickGrid: { flexDirection: 'row', gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
