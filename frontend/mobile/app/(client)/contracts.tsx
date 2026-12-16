import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function ClientContractsScreen() {
  const { proposalId, freelancerId } = useLocalSearchParams<{
    proposalId?: string;
    freelancerId?: string;
  }>();
  const router = useRouter();
  const { palette, contracts, proposals, freelancers, createCustomContract } = useMobileApp();

  const matchingProp = proposals.find((p) => p.id === proposalId);
  const matchingTalent =
    freelancers.find((f) => String(f.id) === freelancerId) ||
    freelancers.find((f) => matchingProp && f.name === matchingProp.freelancerName) ||
    freelancers[0];

  const [showBuilder, setShowBuilder] = useState(Boolean(proposalId || freelancerId));
  const [title, setTitle] = useState(matchingProp?.jobTitle || 'Enterprise Platform Contract');
  const [budget, setBudget] = useState(String(matchingProp?.proposedBudget || matchingTalent.rate * 40));
  const [dueDate, setDueDate] = useState('Dec 24, 2026');

  const handleCreate = () => {
    const total = Number(budget) || 4000;
    const newId = createCustomContract({
      title: title.trim() || 'SkillBridge Escrow Contract',
      freelancerId: String(matchingTalent.id),
      freelancerName: matchingProp?.freelancerName || matchingTalent.name,
      proposalId: matchingProp?.id,
      totalBudget: total,
      dueDate,
      milestones: matchingProp?.milestonesPlan?.length
        ? matchingProp.milestonesPlan
        : [
            { title: 'Phase 1: Kickoff & Architecture', amount: Math.round(total * 0.35), duration: 'Week 1' },
            { title: 'Phase 2: Delivery & Sign-Off', amount: total - Math.round(total * 0.35), duration: 'Weeks 2-4' },
          ],
    });
    Alert.alert('Contract Confirmed!', `Initial escrow funded cleanly (Contract #${newId}).`);
    setShowBuilder(false);
    router.push(`/(client)/workspace?contractId=${newId}`);
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Contracts & Hired"
        subtitle={`${contracts.length} total contracts`}
        rightSlot={
          <PrimaryButton
            label={showBuilder ? 'Close' : '+ New'}
            onPress={() => setShowBuilder((v) => !v)}
            style={{ paddingVertical: 6, paddingHorizontal: 10 }}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        {showBuilder && (
          <Card style={{ borderColor: palette.secondary }}>
            <Badge label="Custom Contract Builder" tone="secondary" />
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>
              Hiring: {matchingProp?.freelancerName || matchingTalent.name}
            </Text>
            <FieldInput label="Contract Title" value={title} onChangeText={setTitle} />
            <FieldInput
              label="Total Contract Budget ($ USD)"
              value={budget}
              onChangeText={setBudget}
              keyboardType="numeric"
            />
            <FieldInput label="Target Completion Date" value={dueDate} onChangeText={setDueDate} />
            <PrimaryButton label="Lock Initial Escrow & Launch Contract" variant="secondary" onPress={handleCreate} />
          </Card>
        )}

        {contracts.map((c) => (
          <Card key={c.id}>
            <View style={styles.rowBetween}>
              <Badge label={c.status} tone={c.status === 'COMPLETED' ? 'success' : 'primary'} />
              <Text style={{ fontWeight: '800', color: palette.secondary }}>${c.amount.toLocaleString()}</Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{c.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              Hired Specialist: {c.freelancerName} ({c.freelancerRole})
            </Text>
            <Text style={{ fontSize: 12, color: palette.success, fontWeight: '700' }}>
              Escrow Held: ${c.escrowLocked.toLocaleString()} · {c.progress}% progress
            </Text>
            <PrimaryButton
              label="Open Workspace →"
              variant="secondary"
              onPress={() => router.push(`/(client)/workspace?contractId=${c.id}`)}
              style={{ marginTop: 4 }}
            />
          </Card>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
