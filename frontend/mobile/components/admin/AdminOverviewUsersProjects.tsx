import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useMobileApp } from '../../context/MobileAppContext';
import { Card, Badge, PrimaryButton, FilterChip, StatTile, FieldInput } from '../ui';

export const AdminDashboardSection: React.FC = () => {
  const { palette, flaggedAccounts, securityReports, auditLogs, transactions, managedUsers, jobs, contracts } =
    useMobileApp();

  const activeFlags = flaggedAccounts.filter((f) => f.status === 'ACTIVE').length;
  const openReports = securityReports.filter((r) => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW').length;
  const totalFees = transactions.reduce((a, b) => a + b.fee, 0);

  return (
    <>
      <Card style={{ backgroundColor: '#0F172A', borderColor: '#1E293B', padding: 18 }}>
        <Badge label="AI FRAUD & ESCROW TELEMETRY" tone="danger" />
        <Text style={styles.heroTitle}>Platform Governance</Text>
        <Text style={styles.heroSub}>
          {activeFlags} active fraud flags · {openReports} open reports · {auditLogs.length} audit entries
        </Text>
      </Card>

      <View style={styles.statsRow}>
        <StatTile label="Total Users" value={(24180 + managedUsers.length).toLocaleString()} accent={palette.primary} />
        <StatTile label="Revenue" value={`$${(142000 + totalFees).toLocaleString()}`} accent={palette.success} />
      </View>

      <View style={styles.statsRow}>
        <StatTile label="Projects" value={jobs.length} accent={palette.secondary} />
        <StatTile label="Contracts" value={contracts.length} accent={palette.warning} />
        <StatTile label="Open Flags" value={activeFlags + openReports} accent={palette.danger} />
      </View>

      <Card>
        <Badge label="MONTHLY REVENUE TREND ($)" tone="success" />
        <View style={styles.barWrap}>
          {[
            ['Sep', 24500, '58%'],
            ['Oct', 28900, '70%'],
            ['Nov', 34200, '82%'],
            ['Dec', 41600, '100%'],
          ].map(([m, val, w]) => (
            <View key={String(m)} style={styles.barRow}>
              <Text style={{ width: 32, fontSize: 11, fontWeight: '700', color: palette.text }}>{m}</Text>
              <View style={[styles.barTrack, { backgroundColor: palette.cardAlt }]}>
                <View style={[styles.barFill, { width: w as `${number}%`, backgroundColor: palette.primary }]} />
              </View>
              <Text style={{ fontSize: 11, fontWeight: '800', color: palette.success }}>
                ${Number(val).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>
      </Card>
    </>
  );
};

export const AdminUsersSection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const { palette, managedUsers, verifyManagedUser, toggleManagedUserStatus, deleteManagedUser } = useMobileApp();
  const [userSearch, setUserSearch] = useState('');
  const [userTab, setUserTab] = useState<'ALL' | 'SUSPENDED'>('ALL');

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return managedUsers.filter((u) => {
      if (userTab === 'SUSPENDED' && u.status !== 'SUSPENDED') return false;
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.id.toLowerCase().includes(q);
    });
  }, [managedUsers, userSearch, userTab]);

  return (
    <>
      <FieldInput
        label="Search Managed Users"
        placeholder="Name, email, or USR ID..."
        value={userSearch}
        onChangeText={setUserSearch}
      />
      <View style={styles.rowGap}>
        <FilterChip label={`All (${managedUsers.length})`} active={userTab === 'ALL'} onPress={() => setUserTab('ALL')} />
        <FilterChip
          label={`Suspended (${managedUsers.filter((u) => u.status === 'SUSPENDED').length})`}
          active={userTab === 'SUSPENDED'}
          onPress={() => setUserTab('SUSPENDED')}
        />
      </View>

      {filteredUsers.map((u) => (
        <Card key={u.id}>
          <View style={styles.rowBetween}>
            <Badge
              label={`${u.role} · ${u.status}`}
              tone={u.status === 'ACTIVE' ? 'success' : u.status === 'SUSPENDED' ? 'danger' : 'warning'}
            />
            <Text style={{ fontSize: 11, fontWeight: '700', color: palette.textMuted }}>
              {u.verified ? 'Verified ✓' : 'Unverified'}
            </Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{u.name}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            {u.email} · {u.location} · {u.totalVolume}
          </Text>
          <View style={styles.rowGap}>
            {!u.verified ? (
              <PrimaryButton
                label="Verify"
                variant="success"
                onPress={() => {
                  verifyManagedUser(u.id);
                  onNotify(`Verified ${u.name}.`);
                }}
                style={{ flex: 1 }}
              />
            ) : null}
            <PrimaryButton
              label={u.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
              variant={u.status === 'SUSPENDED' ? 'outline' : 'danger'}
              onPress={() => {
                toggleManagedUserStatus(u.id);
                onNotify(`Toggled status for ${u.name}.`);
              }}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="Delete"
              variant="outline"
              onPress={() => {
                deleteManagedUser(u.id);
                onNotify(`Removed ${u.name}.`);
              }}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ))}
    </>
  );
};

export const AdminProjectsSection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const { palette, jobs, contracts, updateJobStatus, deleteJob, addAuditLog } = useMobileApp();

  return (
    <>
      <Text style={[styles.sectionTitle, { color: palette.text }]}>Projects Moderation ({jobs.length})</Text>
      {jobs.map((j) => (
        <Card key={j.id}>
          <View style={styles.rowBetween}>
            <Badge label={j.status} tone={j.status === 'OPEN' ? 'success' : 'neutral'} />
            <Text style={{ fontSize: 12, fontWeight: '800', color: palette.primary }}>{j.budget}</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{j.title}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{j.client}</Text>
          <View style={styles.rowGap}>
            <PrimaryButton
              label={j.status === 'OPEN' ? 'Close Listing' : 'Reopen'}
              variant="outline"
              onPress={() => {
                const next = j.status === 'OPEN' ? 'CANCELLED' : 'OPEN';
                updateJobStatus(j.id, next);
                addAuditLog(`JOB_${next}`, j.title, `Moderated job status -> ${next}`);
                onNotify(`Job ${next}`);
              }}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="Remove"
              variant="danger"
              onPress={() => {
                deleteJob(j.id);
                addAuditLog('JOB_DELETED', j.title, 'Removed project listing.');
                onNotify(`Removed "${j.title}".`);
              }}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ))}

      <Text style={[styles.sectionTitle, { color: palette.text }]}>Active Contracts ({contracts.length})</Text>
      {contracts.map((c) => (
        <Card key={c.id}>
          <View style={styles.rowBetween}>
            <Badge label={`${c.status} · ${c.progress}%`} tone="primary" />
            <Text style={{ fontWeight: '800', color: palette.success }}>${c.amount.toLocaleString()}</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{c.title}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            {c.clientName} ↔ {c.freelancerName}
          </Text>
        </Card>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowGap: { flexDirection: 'row', gap: 8, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 8 },
  heroTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '800', marginTop: 6 },
  heroSub: { color: '#94A3B8', fontSize: 12, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  barWrap: { gap: 8, marginTop: 6 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barTrack: { flex: 1, height: 10, borderRadius: 6, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 6 },
});
