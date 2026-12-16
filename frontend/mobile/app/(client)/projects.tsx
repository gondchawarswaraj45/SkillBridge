import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, PrimaryButton } from '../../components/ui';
import { MobileJob, useMobileApp } from '../../context/MobileAppContext';

const STATUS_TABS: ('ALL' | MobileJob['status'])[] = [
  'ALL',
  'DRAFT',
  'OPEN',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
];

export default function ClientMyProjectsScreen() {
  const router = useRouter();
  const { palette, jobs, updateJobStatus, deleteJob } = useMobileApp();
  const [tab, setTab] = useState<'ALL' | MobileJob['status']>('ALL');

  const list = jobs.filter((j) => tab === 'ALL' || j.status === tab);

  return (
    <ScreenContainer>
      <AppHeader
        title="My Projects"
        subtitle={`${jobs.length} project listings`}
        showBack={false}
        rightSlot={
          <PrimaryButton
            label="+ Post"
            onPress={() => router.push('/(client)/post-project')}
            style={{ paddingVertical: 6, paddingHorizontal: 10 }}
          />
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {STATUS_TABS.map((t) => (
            <FilterChip key={t} label={t} active={tab === t} onPress={() => setTab(t)} />
          ))}
        </ScrollView>

        {list.map((j) => (
          <Card key={j.id}>
            <View style={styles.rowBetween}>
              <Badge
                label={j.status}
                tone={j.status === 'OPEN' ? 'success' : j.status === 'DRAFT' ? 'warning' : 'neutral'}
              />
              <Text style={{ fontWeight: '800', color: palette.secondary }}>{j.budget}</Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{j.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              {j.category} · {j.proposalsCount} proposals · {j.postedTime}
            </Text>
            <View style={styles.actionRow}>
              <PrimaryButton
                label="Monitoring"
                variant="primary"
                onPress={() => router.push(`/(client)/monitoring?projectId=${j.id}`)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="View Proposals"
                variant="secondary"
                onPress={() => router.push('/(client)/proposals')}
                style={{ flex: 1 }}
              />
              {j.status === 'DRAFT' ? (
                <PrimaryButton
                  label="Publish Now"
                  variant="success"
                  onPress={() => updateJobStatus(j.id, 'OPEN')}
                  style={{ flex: 1 }}
                />
              ) : (
                <PrimaryButton
                  label="Delete"
                  variant="outline"
                  onPress={() => {
                    deleteJob(j.id);
                    Alert.alert('Removed', 'Listing removed.');
                  }}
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
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
});
