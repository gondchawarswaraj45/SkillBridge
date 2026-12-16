import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, PrimaryButton } from '../../components/ui';
import { MobileContract, useMobileApp } from '../../context/MobileAppContext';

const STATUS_TABS: ('ALL' | MobileContract['status'])[] = [
  'ALL',
  'ACTIVE',
  'PENDING',
  'COMPLETED',
  'CANCELLED',
  'DISPUTED',
];

export default function FreelancerProjectsScreen() {
  const router = useRouter();
  const { palette, contracts, milestones } = useMobileApp();
  const [tab, setTab] = useState<'ALL' | MobileContract['status']>('ALL');

  const filtered = contracts.filter((c) => tab === 'ALL' || c.status === tab);

  return (
    <ScreenContainer>
      <AppHeader title="My Projects" subtitle="Contracts & Workspaces" showBack={false} />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {STATUS_TABS.map((t) => (
            <FilterChip key={t} label={t} active={tab === t} onPress={() => setTab(t)} />
          ))}
        </ScrollView>

        {filtered.map((c) => {
          const ms = milestones.filter((m) => m.contractId === c.id);
          const next = ms.find((m) => m.status !== 'COMPLETED') || ms[0];
          return (
            <Card key={c.id}>
              <View style={styles.rowBetween}>
                <Badge label={c.status} tone={c.status === 'COMPLETED' ? 'success' : 'primary'} />
                <Text style={{ fontWeight: '800', color: palette.primary }}>
                  ${c.amount.toLocaleString()}
                </Text>
              </View>
              <Text style={{ fontSize: 16, fontWeight: '800', color: palette.text }}>{c.title}</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>
                Client: {c.clientName} · {c.startedAt} → {c.dueDate}
              </Text>
              <Text style={{ fontSize: 12, color: palette.text }}>
                Next: {next ? `#${next.num} ${next.title}` : c.milestoneCurrent}
              </Text>

              <View style={[styles.track, { backgroundColor: palette.cardAlt }]}>
                <View style={[styles.fill, { width: `${c.progress}%`, backgroundColor: palette.primary }]} />
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 11, color: palette.success, fontWeight: '700' }}>
                  ${c.escrowLocked.toLocaleString()} escrow held
                </Text>
                <Text style={{ fontSize: 11, fontWeight: '800', color: palette.primary }}>{c.progress}%</Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <PrimaryButton
                  label="Monitoring & EVM"
                  variant="secondary"
                  onPress={() => router.push(`/(freelancer)/monitoring?projectId=${c.id}`)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  label="Open Workspace →"
                  onPress={() => router.push(`/(freelancer)/workspace?contractId=${c.id}`)}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  tabs: { gap: 8, paddingVertical: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { height: 7, borderRadius: 99, overflow: 'hidden', marginVertical: 4 },
  fill: { height: '100%', borderRadius: 99 },
});
