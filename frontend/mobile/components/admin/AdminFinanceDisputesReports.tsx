import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useMobileApp } from '../../context/MobileAppContext';
import { Card, Badge, PrimaryButton } from '../ui';

export const AdminFinanceSection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const {
    palette,
    transactions,
    refundRequests,
    approveWithdrawalMobile,
    rejectWithdrawalMobile,
    processRefundMobile,
  } = useMobileApp();

  const withdrawals = useMemo(() => transactions.filter((t) => t.type === 'WITHDRAWAL'), [transactions]);

  return (
    <>
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Withdrawals Queue ({withdrawals.length})
      </Text>
      {withdrawals.map((w) => (
        <Card key={w.id}>
          <View style={styles.rowBetween}>
            <Badge
              label={`${w.id} · ${w.status}`}
              tone={w.status === 'COMPLETED' ? 'success' : w.status === 'FAILED' ? 'danger' : 'warning'}
            />
            <Text style={{ fontWeight: '800', color: palette.text }}>${w.amount.toLocaleString()}</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{w.party}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{w.date}</Text>
          {w.status === 'PENDING' ? (
            <View style={styles.rowGap}>
              <PrimaryButton
                label="Approve"
                variant="success"
                onPress={() => {
                  approveWithdrawalMobile(w.id);
                  onNotify(`Approved withdrawal ${w.id}.`);
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Reject"
                variant="danger"
                onPress={() => {
                  rejectWithdrawalMobile(w.id);
                  onNotify(`Rejected withdrawal ${w.id}.`);
                }}
                style={{ flex: 1 }}
              />
            </View>
          ) : null}
        </Card>
      ))}

      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Escrow Refunds ({refundRequests.length})
      </Text>
      {refundRequests.map((r) => (
        <Card key={r.id}>
          <View style={styles.rowBetween}>
            <Badge
              label={`${r.id} · ${r.status}`}
              tone={r.status === 'APPROVED' ? 'success' : r.status === 'REJECTED' ? 'danger' : 'warning'}
            />
            <Text style={{ fontWeight: '800', color: palette.text }}>${r.amount}</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{r.clientName}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{r.reason}</Text>
          {r.status === 'PENDING' ? (
            <View style={styles.rowGap}>
              <PrimaryButton
                label="Approve Refund"
                variant="success"
                onPress={() => {
                  processRefundMobile(r.id, 'APPROVED');
                  onNotify(`Refund ${r.id} approved.`);
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Reject"
                variant="outline"
                onPress={() => {
                  processRefundMobile(r.id, 'REJECTED');
                  onNotify(`Refund ${r.id} rejected.`);
                }}
                style={{ flex: 1 }}
              />
            </View>
          ) : null}
        </Card>
      ))}
    </>
  );
};

export const AdminDisputesSection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const { palette, disputesList, resolveDisputeMobile } = useMobileApp();

  return (
    <>
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Escrow Dispute Arbitration ({disputesList.length})
      </Text>
      {disputesList.map((d) => (
        <Card key={d.id}>
          <View style={styles.rowBetween}>
            <Badge
              label={`${d.id} · ${d.status}`}
              tone={d.status === 'RESOLVED' ? 'success' : d.status === 'REJECTED' ? 'neutral' : 'danger'}
            />
            <Text style={{ fontWeight: '800', color: palette.primary }}>${d.amountDisputed.toLocaleString()} Held</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{d.projectTitle}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            {d.clientName} ↔ {d.freelancerName}
          </Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{d.reason}</Text>
          {d.decisionSummary ? (
            <Text style={{ fontSize: 11, fontWeight: '700', color: palette.success }}>Decision: {d.decisionSummary}</Text>
          ) : null}
          {d.status === 'OPEN' || d.status === 'UNDER_REVIEW' ? (
            <View style={styles.rowGap}>
              <PrimaryButton
                label="50/50 Split"
                variant="primary"
                onPress={() => {
                  resolveDisputeMobile(d.id, 'SPLIT');
                  onNotify(`Resolved ${d.id} with 50/50 split.`);
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Refund"
                variant="danger"
                onPress={() => {
                  resolveDisputeMobile(d.id, 'REFUND_CLIENT');
                  onNotify(`Refunded ${d.id} to client.`);
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Release"
                variant="success"
                onPress={() => {
                  resolveDisputeMobile(d.id, 'RELEASE_FREELANCER');
                  onNotify(`Released ${d.id} to freelancer.`);
                }}
                style={{ flex: 1 }}
              />
            </View>
          ) : null}
        </Card>
      ))}
    </>
  );
};

export const AdminReportsSection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const {
    palette,
    securityReports,
    flaggedAccounts,
    reviewsList,
    updateSecurityReportStatus,
    suspendFlaggedAccount,
    dismissFlaggedAccount,
    deleteReviewMobile,
    addAuditLog,
  } = useMobileApp();

  return (
    <>
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        User Security Reports ({securityReports.length})
      </Text>
      {securityReports.map((rpt) => (
        <Card key={rpt.id}>
          <View style={styles.rowBetween}>
            <Badge
              label={`${rpt.id} · ${rpt.status.replace(/_/g, ' ')}`}
              tone={rpt.status === 'ACTION_TAKEN' ? 'success' : rpt.status === 'DISMISSED' ? 'neutral' : 'warning'}
            />
            <Badge label={`Risk ${rpt.aiRiskScore}/100`} tone={rpt.aiSeverity === 'HIGH' ? 'danger' : 'warning'} />
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>
            {rpt.targetName} ({rpt.targetType})
          </Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{rpt.description}</Text>
          {rpt.status === 'SUBMITTED' || rpt.status === 'UNDER_REVIEW' ? (
            <View style={styles.rowGap}>
              <PrimaryButton
                label="Take Action"
                variant="danger"
                onPress={() => {
                  updateSecurityReportStatus(rpt.id, 'ACTION_TAKEN', 'Restricted via Admin Mobile Console.');
                  addAuditLog('REPORT_ACTIONED', rpt.id, `Action taken on ${rpt.targetName}`);
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Dismiss"
                variant="outline"
                onPress={() => {
                  updateSecurityReportStatus(rpt.id, 'DISMISSED', 'Dismissed by Admin.');
                  addAuditLog('REPORT_DISMISSED', rpt.id, `Dismissed ${rpt.id}`);
                }}
                style={{ flex: 1 }}
              />
            </View>
          ) : null}
        </Card>
      ))}

      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        AI Flagged Accounts ({flaggedAccounts.length})
      </Text>
      {flaggedAccounts.map((item) => (
        <Card key={item.id}>
          <View style={styles.rowBetween}>
            <Badge label={`${item.riskLevel} · ${item.status}`} tone="danger" />
            <Text style={{ fontSize: 11, fontWeight: '700', color: palette.primary }}>{item.aiConfidence}</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{item.user}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{item.reason}</Text>
          {item.status === 'ACTIVE' ? (
            <View style={styles.rowGap}>
              <PrimaryButton
                label="Dismiss"
                variant="outline"
                onPress={() => {
                  dismissFlaggedAccount(item.id);
                  addAuditLog('FLAG_DISMISSED', item.user, 'Cleared fraud alert.');
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Suspend"
                variant="danger"
                onPress={() => {
                  suspendFlaggedAccount(item.id);
                  addAuditLog('ACCOUNT_SUSPENDED', item.user, 'Suspended from AI fraud queue.');
                }}
                style={{ flex: 1 }}
              />
            </View>
          ) : null}
        </Card>
      ))}

      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Review Moderation ({reviewsList.length})
      </Text>
      {reviewsList.map((rev) => (
        <Card key={rev.id}>
          <View style={styles.rowBetween}>
            <Badge label={`${rev.id} · ★ ${rev.overallRating.toFixed(1)}`} tone="warning" />
            <Text style={{ fontSize: 11, color: palette.textMuted }}>{rev.createdAt}</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>
            {rev.reviewerName} → {rev.recipientName}
          </Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>“{rev.feedback}”</Text>
          <PrimaryButton
            label="Remove Violating Review"
            variant="danger"
            onPress={() => {
              deleteReviewMobile(rev.id);
              onNotify(`Removed review ${rev.id}.`);
            }}
          />
        </Card>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowGap: { flexDirection: 'row', gap: 8, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', marginTop: 4 },
});
