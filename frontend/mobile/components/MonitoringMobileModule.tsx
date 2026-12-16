import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { computeEvmMetrics, evaluateProjectHealth } from '@skillbridge/shared';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, FieldInput, PrimaryButton, StatTile } from './ui';
import { useMobileApp } from '../context/MobileAppContext';

type MobileMonTab =
  | 'overview'
  | 'dashboard'
  | 'time'
  | 'deadlines'
  | 'budget'
  | 'features'
  | 'tasks'
  | 'kanban'
  | 'milestones'
  | 'deliverables'
  | 'quality'
  | 'risks'
  | 'activity'
  | 'performance'
  | 'ai'
  | 'changes'
  | 'notifications';

const MON_TABS: Array<{ id: MobileMonTab; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'overview', label: 'Baseline Overview' },
  { id: 'time', label: 'Time Tracker' },
  { id: 'deadlines', label: 'Deadlines' },
  { id: 'budget', label: 'Budget' },
  { id: 'features', label: 'Features' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'kanban', label: 'Kanban' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'deliverables', label: 'Deliverables' },
  { id: 'quality', label: 'Bugs & QA' },
  { id: 'risks', label: 'Risk Alerts' },
  { id: 'activity', label: 'Activity' },
  { id: 'performance', label: 'EVM Reports' },
  { id: 'ai', label: 'AI Assistant' },
  { id: 'changes', label: 'Change Req' },
  { id: 'notifications', label: 'Alerts' },
];

export const MonitoringMobileModule: React.FC<{
  role: 'client' | 'freelancer';
  projectIdParam?: string;
}> = ({ role, projectIdParam }) => {
  const { palette, contracts, milestones, tasks, moveTask, runAiToolAsync, notifications } = useMobileApp();
  const contract = contracts.find((c) => String(c.id) === projectIdParam) || contracts[0];

  const [tab, setTab] = useState<MobileMonTab>('dashboard');
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSecs, setTimerSecs] = useState(0);
  const [aiQuestion, setAiQuestion] = useState('What is the current project status?');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [bugInput, setBugInput] = useState('');
  const [bugs, setBugs] = useState([
    { id: 'BUG-1', title: 'Payment Webhook Retry Timeout Metadata', severity: 'CRITICAL', status: 'IN_PROGRESS' },
  ]);
  const [features, setFeatures] = useState([
    { id: 'F1', title: 'User Registration', status: 'APPROVED', progress: 100 },
    { id: 'F2', title: 'Shopping Cart', status: 'IN_PROGRESS', progress: 65 },
    { id: 'F3', title: 'Payment Gateway', status: 'IN_PROGRESS', progress: 40 },
  ]);
  const [crList, setCrList] = useState([
    { id: 'CR-101', title: 'GST PDF Invoice Generator', cost: 5000, days: 3, clientOk: true, flOk: true, status: 'APPROVED' },
    { id: 'CR-102', title: 'Signed Audit Log CSV Export', cost: 3500, days: 2, clientOk: true, flOk: false, status: 'CLIENT_APPROVED' },
  ]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setTimerSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const projTasks = tasks.filter((t) => t.contractId === contract.id || t.contractId === 1);
  const doneCount = projTasks.filter((t) => t.column === 'COMPLETED').length;
  const overallProgress = Math.round(((doneCount / Math.max(1, projTasks.length)) * 100 + 60) / 2);
  const evm = computeEvmMetrics(60000, 45000, 50000);
  const health = evaluateProjectHealth({
    overallProgress,
    timeElapsedPercent: 60,
    budgetUtilizedPercent: 50,
    overdueTasksCount: 1,
    criticalBugsCount: bugs.filter((b) => b.severity === 'CRITICAL').length,
    highRisksCount: 1,
    blockedTasksCount: 1,
    spi: evm.spi,
    cpi: evm.cpi,
  });

  const handleAskAi = async () => {
    setAiLoading(true);
    try {
      const res = await runAiToolAsync('Project Monitoring Assistant', aiQuestion);
      setAiAnswer(
        `Verified Status: ${health.label} (${overallProgress}% complete · SPI ${evm.spi} · CPI ${evm.cpi})\n\nAI Insight: ${res.output}`
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Monitoring & Control"
        subtitle={`${contract.title} (${health.status} · ${health.label})`}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {MON_TABS.map((t) => (
            <FilterChip key={t.id} label={t.label} active={tab === t.id} onPress={() => setTab(t.id)} />
          ))}
        </ScrollView>

        {tab === 'dashboard' && (
          <>
            <View style={styles.statRow}>
              <StatTile label="Progress" value={`${overallProgress}%`} accent={palette.primary} />
              <StatTile label="Health" value={health.label} accent={health.status === 'GREEN' ? palette.success : palette.warning} />
            </View>
            <View style={styles.statRow}>
              <StatTile label="Budget Used" value="50% (₹50k)" accent={palette.secondary} />
              <StatTile label="EVM SPI / CPI" value={`${evm.spi} / ${evm.cpi}`} accent={palette.text} />
            </View>
            <Card>
              <Badge label={`Health Score ${health.score}/100`} tone={health.status === 'GREEN' ? 'success' : 'warning'} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: palette.text, marginTop: 4 }}>
                Root Health Explanations
              </Text>
              {health.reasons.map((r, i) => (
                <Text key={i} style={{ fontSize: 12, color: palette.textMuted, lineHeight: 18 }}>
                  • {r}
                </Text>
              ))}
            </Card>
          </>
        )}

        {tab === 'overview' && (
          <Card>
            <Badge label="Locked Original Baseline" tone="primary" />
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text, marginTop: 4 }}>{contract.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              Original Contract: ₹1,00,000 · Revised: ₹1,05,000 · Duration: 40 Days · Approved CRs retain original baseline permanently.
            </Text>
          </Card>
        )}

        {tab === 'time' && (
          <Card>
            <Badge label="Live Task Timer" tone="primary" />
            <Text style={{ fontSize: 26, fontWeight: '800', color: palette.primary }}>
              {String(Math.floor(timerSecs / 60)).padStart(2, '0')}:{String(timerSecs % 60).padStart(2, '0')}
            </Text>
            <View style={styles.rowGap}>
              {role === 'freelancer' ? (
                <>
                  <PrimaryButton
                    label={timerRunning ? 'Pause Timer' : 'Start / Resume'}
                    onPress={() => setTimerRunning((v) => !v)}
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    label="Stop & Log"
                    variant="secondary"
                    onPress={() => {
                      setTimerRunning(false);
                      Alert.alert('Time Logged', `Saved ${Math.max(1, Math.round(timerSecs / 60))} minute(s) to task log.`);
                      setTimerSecs(0);
                    }}
                    style={{ flex: 1 }}
                  />
                </>
              ) : (
                <Text style={{ fontSize: 12, color: palette.textMuted }}>
                  Client Read-Only View: Elapsed 60% (24/40 days) · SPI {evm.spi}
                </Text>
              )}
            </View>
          </Card>
        )}

        {tab === 'budget' && (
          <Card>
            <Badge label="Escrow Ledger Breakdown" tone="secondary" />
            <Text style={{ fontSize: 13, fontWeight: '800', color: palette.text }}>Original: ₹1,00,000</Text>
            <Text style={{ fontSize: 12, color: palette.success }}>Funded: ₹50,000 | Released: ₹30,000</Text>
            <Text style={{ fontSize: 12, color: palette.warning }}>Pending Escrow: ₹20,000 | Unfunded: ₹50,000</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>Approved Additional Cost: ₹5,000 (CR-101)</Text>
          </Card>
        )}

        {tab === 'features' &&
          features.map((f) => (
            <Card key={f.id}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', color: palette.text }}>{f.title}</Text>
                <Badge label={`${f.progress}% (${f.status})`} tone={f.status === 'APPROVED' ? 'success' : 'primary'} />
              </View>
              {role === 'client' && f.status !== 'APPROVED' && (
                <PrimaryButton
                  label="Approve Feature"
                  onPress={() => setFeatures((prev) => prev.map((x) => (x.id === f.id ? { ...x, status: 'APPROVED', progress: 100 } : x)))}
                />
              )}
            </Card>
          ))}

        {(tab === 'tasks' || tab === 'kanban') &&
          projTasks.map((t) => (
            <Card key={t.id}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', color: palette.text, flex: 1 }}>{t.title}</Text>
                <Badge label={t.column} tone={t.column === 'COMPLETED' ? 'success' : 'primary'} />
              </View>
              <Text style={{ fontSize: 11, color: palette.textMuted }}>Due: {t.dueDate} · Priority: {t.priority}</Text>
              <View style={styles.rowGap}>
                <PrimaryButton label="In Progress" variant="outline" onPress={() => moveTask(t.id, 'IN_PROGRESS')} style={{ flex: 1 }} />
                <PrimaryButton label="Complete" variant="success" onPress={() => moveTask(t.id, 'COMPLETED')} style={{ flex: 1 }} />
              </View>
            </Card>
          ))}

        {tab === 'milestones' &&
          milestones.slice(0, 4).map((m) => (
            <Card key={m.num}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', color: palette.text }}>#{m.num} {m.title}</Text>
                <Badge label={m.status} tone="primary" />
              </View>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>Budget: ₹{m.amount.toLocaleString()} · {m.date}</Text>
            </Card>
          ))}

        {tab === 'quality' && (
          <>
            {role !== 'client' ? null : (
              <Card>
                <FieldInput label="Report Bug Title" value={bugInput} onChangeText={setBugInput} placeholder="Describe UI or API defect..." />
                <PrimaryButton
                  label="Log Bug Ticket"
                  onPress={() => {
                    if (!bugInput.trim()) return;
                    setBugs((p) => [{ id: `BUG-${p.length + 2}`, title: bugInput.trim(), severity: 'HIGH', status: 'OPEN' }, ...p]);
                    setBugInput('');
                  }}
                />
              </Card>
            )}
            {bugs.map((b) => (
              <Card key={b.id}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontWeight: '800', color: palette.text }}>{b.id}: {b.title}</Text>
                  <Badge label={b.severity} tone={b.severity === 'CRITICAL' ? 'danger' : 'warning'} />
                </View>
                <Text style={{ fontSize: 11, color: palette.textMuted }}>Status: {b.status}</Text>
              </Card>
            ))}
          </>
        )}

        {tab === 'changes' &&
          crList.map((cr) => (
            <Card key={cr.id}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', color: palette.text }}>{cr.id}: {cr.title}</Text>
                <Badge label={cr.status} tone={cr.status === 'APPROVED' ? 'success' : 'warning'} />
              </View>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>+₹{cr.cost.toLocaleString()} · +{cr.days} days</Text>
              {cr.status !== 'APPROVED' && role === 'freelancer' && !cr.flOk && (
                <PrimaryButton
                  label="Approve Change & Amend Baseline"
                  onPress={() => setCrList((prev) => prev.map((c) => (c.id === cr.id ? { ...c, flOk: true, status: 'APPROVED' } : c)))}
                />
              )}
            </Card>
          ))}

        {tab === 'performance' && (
          <Card>
            <Badge label="Earned Value Management (EVM)" tone="secondary" />
            <Text style={{ fontSize: 13, fontWeight: '800', color: palette.text }}>PV: ₹{evm.pv.toLocaleString()} | EV: ₹{evm.ev.toLocaleString()} | AC: ₹{evm.ac.toLocaleString()}</Text>
            <Text style={{ fontSize: 12, color: palette.warning }}>Schedule Variance (SV): ₹{evm.sv.toLocaleString()} (SPI {evm.spi})</Text>
            <Text style={{ fontSize: 12, color: palette.danger }}>Cost Variance (CV): ₹{evm.cv.toLocaleString()} (CPI {evm.cpi})</Text>
          </Card>
        )}

        {tab === 'ai' && (
          <Card>
            <FieldInput label="Ask AI Monitoring Assistant" value={aiQuestion} onChangeText={setAiQuestion} />
            <PrimaryButton label={aiLoading ? 'Analyzing Project...' : 'Ask AI Assistant'} loading={aiLoading} onPress={() => void handleAskAi()} />
            {aiAnswer ? <Text style={{ fontSize: 12, color: palette.text, lineHeight: 18, marginTop: 8 }}>{aiAnswer}</Text> : null}
          </Card>
        )}

        {(tab === 'deadlines' || tab === 'deliverables' || tab === 'risks' || tab === 'activity' || tab === 'notifications') && (
          <Card>
            <Badge label={tab.toUpperCase()} tone="primary" />
            <Text style={{ fontSize: 13, color: palette.text, lineHeight: 20, marginTop: 4 }}>
              {tab === 'notifications'
                ? `${notifications.length} active monitoring alerts tracked across deadlines, budget (50% used), and critical bugs.`
                : tab === 'risks'
                ? 'HIGH RISK ALERT: Payment gateway integration lag + blocked dependent task MT-6 (~6d delay forecast).'
                : tab === 'deliverables'
                ? 'Version History Preserved: Auth Gateway v1.0 (Approved) · Payment Module v1.1 (Pending Client Review).'
                : tab === 'deadlines'
                ? 'Revised Deadline: 2026-12-10 · 1 overdue task detected (+2d) · Next Milestone due in 4 days.'
                : 'Chronological Stream: Baseline established -> CR-101 dual approved -> BUG-1 logged -> Payment v1.1 uploaded.'}
            </Text>
          </Card>
        )}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  tabs: { gap: 8, paddingVertical: 2 },
  statRow: { flexDirection: 'row', gap: 10 },
  rowGap: { flexDirection: 'row', gap: 8, marginTop: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
