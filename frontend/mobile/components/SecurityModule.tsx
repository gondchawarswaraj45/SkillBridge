import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import {
  useMobileApp,
  MobileReportStatus,
  MobileReportType,
  MobileScamAnalysis,
  MobileSecurityReport,
} from '../context/MobileAppContext';
import {
  ScreenContainer,
  AppHeader,
  Card,
  Badge,
  BadgeTone,
  PrimaryButton,
  FilterChip,
  StatTile,
  FieldInput,
} from './ui';

type SecurityTab = 'CENTER' | 'ANALYZE' | 'REPORT' | 'MY_REPORTS';

function reportStatusTone(status: MobileReportStatus): BadgeTone {
  if (status === 'ACTION_TAKEN') return 'success';
  if (status === 'UNDER_REVIEW') return 'primary';
  if (status === 'SUBMITTED') return 'warning';
  return 'neutral';
}

const REPORT_TYPES: { key: MobileReportType; label: string }[] = [
  { key: 'SCAM_PROJECT', label: 'Scam Project' },
  { key: 'OFF_PLATFORM_PAYMENT', label: 'Off-Platform Pay' },
  { key: 'FAKE_PROFILE', label: 'Fake Profile' },
  { key: 'PLAGIARISM', label: 'Plagiarism' },
  { key: 'HARASSMENT', label: 'Harassment' },
  { key: 'OTHER', label: 'Other' },
];

export const MobileSecurityModule: React.FC = () => {
  const {
    palette,
    jobs,
    flaggedAccounts,
    securityReports,
    analyzeProjectScamRisk,
    submitSecurityReport,
  } = useMobileApp();

  const [tab, setTab] = useState<SecurityTab>('CENTER');
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);

  // Risk Analyzer State
  const [scanBudget, setScanBudget] = useState('3500');
  const [scanVerified, setScanVerified] = useState(true);
  const [scanDescription, setScanDescription] = useState(
    'Spring Boot + React milestone platform build with SkillBridge Escrow.'
  );
  const [scanRequirements, setScanRequirements] = useState(
    'Weekly staging builds and milestone sign-off prior to payout.'
  );
  const [scanResult, setScanResult] = useState<MobileScamAnalysis | null>(null);

  // Report Form State
  const [reportType, setReportType] = useState<MobileReportType>('SCAM_PROJECT');
  const [targetType, setTargetType] = useState<MobileSecurityReport['targetType']>('PROJECT');
  const [targetName, setTargetName] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<string[]>([]);

  // My Reports Filter
  const [statusFilter, setStatusFilter] = useState<'ALL' | MobileReportStatus>('ALL');

  const openFlags = useMemo(
    () => flaggedAccounts.filter((f) => f.status === 'ACTIVE').length,
    [flaggedAccounts]
  );

  const openReports = useMemo(
    () =>
      securityReports.filter((r) => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW')
        .length,
    [securityReports]
  );

  const filteredReports = useMemo(
    () =>
      securityReports.filter((r) => statusFilter === 'ALL' || r.status === statusFilter),
    [securityReports, statusFilter]
  );

  const handleRunScan = () => {
    const numBudget = Number(scanBudget) || 0;
    const res = analyzeProjectScamRisk(scanDescription, scanRequirements, numBudget, scanVerified);
    setScanResult(res);
    setBanner({
      ok: res.severity === 'LOW',
      text: `AI Scam Scan complete: Risk Score ${res.riskScore}/100 (${res.severity}).`,
    });
  };

  const handleLoadRiskySample = () => {
    setScanBudget('40');
    setScanVerified(false);
    setScanDescription(
      'Message HR on Telegram immediately. Send free test work zip before contract; payout later via crypto only outside platform.'
    );
    setScanRequirements('24h unpaid test build before escrow.');
    setScanResult(null);
  };

  const handleEscalateToReport = () => {
    setTargetType('PROJECT');
    setTargetName(scanDescription.slice(0, 48).trim() || 'Suspicious Project Brief');
    setReportType('SCAM_PROJECT');
    setReportDescription(
      scanResult
        ? `AI Risk Scan (${scanResult.riskScore}/100 ${scanResult.severity}): ${scanResult.redFlags.join('; ')}`
        : scanDescription
    );
    setTab('REPORT');
  };

  const handleSubmitReport = () => {
    if (!targetName.trim() || reportDescription.trim().length < 12) {
      setBanner({
        ok: false,
        text: 'Enter a target name and at least 12 characters describing the incident.',
      });
      return;
    }
    const id = submitSecurityReport({
      reportType,
      targetType,
      targetName: targetName.trim(),
      description: reportDescription.trim(),
      evidenceFiles,
    });
    setTargetName('');
    setReportDescription('');
    setEvidenceFiles([]);
    setBanner({
      ok: true,
      text: `Report ${id} submitted and synced to My Reports & Admin Queue.`,
    });
    setTab('MY_REPORTS');
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="AI Scam & Security"
        subtitle="Risk Analyzer, Reports & Trust Guard"
      />

      <ScrollView contentContainerStyle={styles.container}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          <FilterChip label="Security Center" active={tab === 'CENTER'} onPress={() => setTab('CENTER')} />
          <FilterChip label="Analyze Project" active={tab === 'ANALYZE'} onPress={() => setTab('ANALYZE')} />
          <FilterChip label="Submit Report" active={tab === 'REPORT'} onPress={() => setTab('REPORT')} />
          <FilterChip
            label={`My Reports (${securityReports.length})`}
            active={tab === 'MY_REPORTS'}
            onPress={() => setTab('MY_REPORTS')}
          />
        </ScrollView>

        {banner ? (
          <Card
            style={{
              backgroundColor: banner.ok ? '#064E3B' : '#7F1D1D',
              borderColor: banner.ok ? palette.success : palette.danger,
            }}
          >
            <View style={styles.rowBetween}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700', flex: 1, fontSize: 13 }}>
                {banner.text}
              </Text>
              <TouchableOpacity onPress={() => setBanner(null)}>
                <Text style={{ color: '#E5E7EB', fontWeight: '800', fontSize: 12 }}>Dismiss</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ) : null}

        {tab === 'CENTER' ? (
          <>
            <Card style={{ backgroundColor: '#0F172A', borderColor: '#1E293B', padding: 18 }}>
              <Badge label="ESCROW & SCAM GUARD ACTIVE" tone="danger" />
              <Text style={styles.heroTitle}>AI Trust &amp; Security Center</Text>
              <Text style={styles.heroSub}>
                Autonomous scanning for off-platform solicitation, spoofed portfolios, and unpaid spec-work traps.
              </Text>
              <View style={styles.rowActions}>
                <PrimaryButton
                  label="Analyze Project"
                  variant="primary"
                  onPress={() => setTab('ANALYZE')}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  label="Report Issue"
                  variant="danger"
                  onPress={() => setTab('REPORT')}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>

            <View style={styles.statsRow}>
              <StatTile label="AI Flags" value={openFlags} accent={palette.danger} />
              <StatTile label="Open Reports" value={openReports} accent={palette.warning} />
              <StatTile label="Escrow Rate" value="99.6%" accent={palette.success} />
            </View>

            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              Live Suspicious Activity Alerts ({flaggedAccounts.length})
            </Text>
            {flaggedAccounts.slice(0, 3).map((acc) => (
              <Card key={acc.id}>
                <View style={styles.rowBetween}>
                  <Badge
                    label={`${acc.riskLevel} · ${acc.status}`}
                    tone={acc.riskLevel === 'HIGH' ? 'danger' : 'warning'}
                  />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: palette.primary }}>
                    {acc.aiConfidence}
                  </Text>
                </View>
                <Text style={[styles.cardTitle, { color: palette.text }]}>
                  {acc.user} ({acc.role})
                </Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>{acc.reason}</Text>
              </Card>
            ))}

            <Card>
              <Badge label="PLATFORM SAFETY CHECKLIST" tone="success" />
              <Text style={{ fontSize: 12, color: palette.textMuted, lineHeight: 19 }}>
                • Keep all chat, files, and milestone payouts strictly inside SkillBridge Escrow.{'\n'}
                • Never submit un-funded free test code before verifying milestone funding.{'\n'}
                • Report Telegram, WhatsApp, or direct wire transfer pitches immediately.
              </Text>
            </Card>
          </>
        ) : null}

        {tab === 'ANALYZE' ? (
          <>
            <Card>
              <View style={styles.rowBetween}>
                <Badge label="✦ AI SCAM RISK ANALYZER" tone="primary" />
                <TouchableOpacity onPress={handleLoadRiskySample}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: palette.danger }}>
                    Load Scam Sample
                  </Text>
                </TouchableOpacity>
              </View>

              <FieldInput
                label="Proposed Budget (USD)"
                keyboardType="numeric"
                value={scanBudget}
                onChangeText={setScanBudget}
              />

              <TouchableOpacity
                onPress={() => setScanVerified((v) => !v)}
                style={[styles.toggleRow, { borderColor: palette.border, backgroundColor: palette.cardAlt }]}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: palette.text }}>
                  Client Verification Status
                </Text>
                <Badge
                  label={scanVerified ? 'VERIFIED CLIENT' : 'UNVERIFIED / NEW'}
                  tone={scanVerified ? 'success' : 'danger'}
                />
              </TouchableOpacity>

              <FieldInput
                label="Project Description"
                multiline
                numberOfLines={4}
                style={{ minHeight: 84, textAlignVertical: 'top' }}
                value={scanDescription}
                onChangeText={setScanDescription}
              />

              <FieldInput
                label="Requirements & Payment Terms"
                multiline
                numberOfLines={3}
                style={{ minHeight: 70, textAlignVertical: 'top' }}
                value={scanRequirements}
                onChangeText={setScanRequirements}
              />

              <PrimaryButton label="Run Risk Analysis" variant="primary" onPress={handleRunScan} />
            </Card>

            {scanResult ? (
              <Card style={{ borderColor: scanResult.severity === 'HIGH' ? palette.danger : palette.primary }}>
                <View style={styles.rowBetween}>
                  <Badge
                    label={`${scanResult.severity} RISK`}
                    tone={
                      scanResult.severity === 'HIGH'
                        ? 'danger'
                        : scanResult.severity === 'MEDIUM'
                        ? 'warning'
                        : 'success'
                    }
                  />
                  <Text style={{ fontWeight: '800', fontSize: 15, color: palette.text }}>
                    Score: {scanResult.riskScore}/100
                  </Text>
                </View>

                <Text style={[styles.subHeading, { color: palette.text }]}>Suspicious Wording</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>
                  {scanResult.suspiciousWording.length
                    ? scanResult.suspiciousWording.map((w) => `"${w}"`).join(', ')
                    : 'None detected'}
                </Text>

                <Text style={[styles.subHeading, { color: palette.text }]}>Payment &amp; Red Flags</Text>
                {[...scanResult.paymentFlags, ...scanResult.redFlags].map((f, idx) => (
                  <Text key={idx} style={{ fontSize: 12, color: palette.danger }}>
                    • {f}
                  </Text>
                ))}

                <Text style={[styles.subHeading, { color: palette.text }]}>Recommendations</Text>
                {scanResult.recommendations.map((rec, idx) => (
                  <Text key={idx} style={{ fontSize: 12, color: palette.success }}>
                    ✓ {rec}
                  </Text>
                ))}

                <PrimaryButton
                  label="Escalate to Scam Report →"
                  variant="danger"
                  onPress={handleEscalateToReport}
                />
              </Card>
            ) : null}
          </>
        ) : null}

        {tab === 'REPORT' ? (
          <Card>
            <Badge label="REPORT SUSPICIOUS ACTIVITY" tone="danger" />

            <Text style={[styles.subHeading, { color: palette.text }]}>Report Type</Text>
            <View style={styles.chipsWrap}>
              {REPORT_TYPES.map((rt) => (
                <FilterChip
                  key={rt.key}
                  label={rt.label}
                  active={reportType === rt.key}
                  onPress={() => setReportType(rt.key)}
                />
              ))}
            </View>

            <Text style={[styles.subHeading, { color: palette.text }]}>Target Category</Text>
            <View style={styles.chipsWrap}>
              {(['PROJECT', 'USER', 'MESSAGE'] as const).map((tt) => (
                <FilterChip
                  key={tt}
                  label={tt}
                  active={targetType === tt}
                  onPress={() => setTargetType(tt)}
                />
              ))}
            </View>

            {jobs.length > 0 && targetType === 'PROJECT' ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
                {jobs.slice(0, 3).map((j) => (
                  <FilterChip
                    key={j.id}
                    label={j.title.slice(0, 22) + '...'}
                    active={targetName === j.title}
                    onPress={() => setTargetName(j.title)}
                  />
                ))}
              </ScrollView>
            ) : null}

            <FieldInput
              label="Reported User / Project Name"
              placeholder="e.g. CrypticSolutions Ltd or Project Title"
              value={targetName}
              onChangeText={setTargetName}
            />

            <FieldInput
              label="Incident Description"
              placeholder="Describe what happened, payment evasion attempt, or evidence..."
              multiline
              numberOfLines={4}
              style={{ minHeight: 92, textAlignVertical: 'top' }}
              value={reportDescription}
              onChangeText={setReportDescription}
            />

            <View style={styles.rowBetween}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: palette.text }}>
                Evidence Files ({evidenceFiles.length})
              </Text>
              <TouchableOpacity
                onPress={() =>
                  setEvidenceFiles((prev) =>
                    Array.from(new Set([...prev, 'evidence_screenshot.png']))
                  )
                }
              >
                <Text style={{ fontSize: 12, fontWeight: '800', color: palette.primary }}>
                  + Attach Sample Log
                </Text>
              </TouchableOpacity>
            </View>

            {evidenceFiles.length > 0 ? (
              <Text style={{ fontSize: 11, color: palette.textMuted }}>
                Attached: {evidenceFiles.join(', ')}
              </Text>
            ) : null}

            <PrimaryButton label="Submit Report" variant="danger" onPress={handleSubmitReport} />
          </Card>
        ) : null}

        {tab === 'MY_REPORTS' ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
              {(['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'ACTION_TAKEN', 'DISMISSED'] as const).map((st) => (
                <FilterChip
                  key={st}
                  label={st.replace(/_/g, ' ')}
                  active={statusFilter === st}
                  onPress={() => setStatusFilter(st)}
                />
              ))}
            </ScrollView>

            {filteredReports.length === 0 ? (
              <Card>
                <Text style={{ color: palette.textMuted, fontSize: 13 }}>
                  No submitted reports match this filter.
                </Text>
              </Card>
            ) : (
              filteredReports.map((rpt) => (
                <Card key={rpt.id}>
                  <View style={styles.rowBetween}>
                    <Badge
                      label={`${rpt.id} · ${rpt.status.replace(/_/g, ' ')}`}
                      tone={reportStatusTone(rpt.status)}
                    />
                    <Badge
                      label={`Risk ${rpt.aiRiskScore}/100`}
                      tone={rpt.aiSeverity === 'HIGH' ? 'danger' : 'warning'}
                    />
                  </View>
                  <Text style={[styles.cardTitle, { color: palette.text }]}>
                    {rpt.targetName} ({rpt.targetType})
                  </Text>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>{rpt.description}</Text>
                  <Text style={{ fontSize: 11, color: palette.textMuted }}>
                    {rpt.reportType.replace(/_/g, ' ')} · {rpt.submittedAt}
                  </Text>
                  {rpt.resolutionNotes ? (
                    <Text style={{ fontSize: 11, fontWeight: '700', color: palette.success }}>
                      Admin Update: {rpt.resolutionNotes}
                    </Text>
                  ) : null}
                </Card>
              ))
            )}
          </>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  tabsRow: { gap: 8, paddingBottom: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  heroTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '800', marginTop: 6 },
  heroSub: { color: '#94A3B8', fontSize: 12, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  subHeading: { fontSize: 12, fontWeight: '800', marginTop: 6 },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
});
