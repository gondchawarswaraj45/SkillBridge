import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import {
  useMobileApp,
  MobileTransaction,
  MobileTransactionStatus,
  MobilePaymentMethod,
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

type PaymentsTab = 'OVERVIEW' | 'TRANSACTIONS' | 'WALLET' | 'METHODS';

function txnTone(status: MobileTransactionStatus): BadgeTone {
  if (status === 'RELEASED' || status === 'COMPLETED') return 'success';
  if (status === 'LOCKED' || status === 'PENDING') return 'warning';
  if (status === 'FAILED') return 'danger';
  return 'neutral';
}

export const MobilePaymentsModule: React.FC<{ role: 'CLIENT' | 'FREELANCER' }> = ({ role }) => {
  const {
    palette,
    currentUser,
    contracts,
    milestones,
    transactions,
    paymentMethods,
    processMilestonePayment,
    requestWithdrawal,
    addPaymentMethod,
    removePaymentMethod,
    setDefaultPaymentMethod,
  } = useMobileApp();

  const [tab, setTab] = useState<PaymentsTab>('OVERVIEW');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | MobileTransactionStatus>('ALL');
  const [selectedTxn, setSelectedTxn] = useState<MobileTransaction | null>(null);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);

  // Client Escrow Funding state
  const [selectedMethodId, setSelectedMethodId] = useState<string>(
    paymentMethods.find((m) => m.isDefault)?.id ?? paymentMethods[0]?.id ?? ''
  );
  const [simulateFail, setSimulateFail] = useState(false);

  // Freelancer Withdrawal state
  const [withdrawAmount, setWithdrawAmount] = useState('500');
  const [withdrawMethodId, setWithdrawMethodId] = useState<string>(
    paymentMethods.find((m) => m.type !== 'CARD')?.id ?? paymentMethods[0]?.id ?? ''
  );

  // Add Payment Method state
  const [newMethodType, setNewMethodType] = useState<MobilePaymentMethod['type']>('CARD');
  const [newMethodLabel, setNewMethodLabel] = useState('');
  const [newMethodLast4, setNewMethodLast4] = useState('');
  const [newMethodSublabel, setNewMethodSublabel] = useState('');

  const pendingMilestones = useMemo(
    () => milestones.filter((m) => m.status === 'PENDING'),
    [milestones]
  );

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.projectTitle.toLowerCase().includes(q) ||
        t.invoiceNumber.toLowerCase().includes(q)
      );
    });
  }, [transactions, search, statusFilter]);

  const totalReleased = useMemo(
    () =>
      transactions
        .filter((t) => t.status === 'RELEASED' || t.status === 'COMPLETED')
        .reduce((acc, t) => acc + t.netAmount, 0),
    [transactions]
  );

  const totalEscrowLocked = useMemo(
    () =>
      transactions
        .filter((t) => t.status === 'LOCKED')
        .reduce((acc, t) => acc + t.amount, 0),
    [transactions]
  );

  const totalFees = useMemo(
    () => transactions.reduce((acc, t) => acc + t.fee, 0),
    [transactions]
  );

  const activeFundingMethod =
    paymentMethods.find((m) => m.id === selectedMethodId) ??
    paymentMethods.find((m) => m.isDefault) ??
    paymentMethods[0];

  const activePayoutMethod =
    paymentMethods.find((m) => m.id === withdrawMethodId) ??
    paymentMethods.find((m) => m.type !== 'CARD') ??
    paymentMethods[0];

  const handleFundMilestone = (contractId: number, milestoneNum: number) => {
    const methodLabel = activeFundingMethod
      ? `${activeFundingMethod.label} •••• ${activeFundingMethod.last4}`
      : 'Visa Corporate •••• 4242';
    const result = processMilestonePayment(
      contractId,
      milestoneNum,
      methodLabel,
      simulateFail ? 'FAIL' : 'SUCCESS'
    );
    if (result.ok) {
      setBanner({
        ok: true,
        text: `Escrow funded! Ref ${result.transactionId} (${result.invoiceNumber}).`,
      });
    } else {
      setBanner({
        ok: false,
        text: `${result.error ?? 'Payment declined.'} (Ref ${result.transactionId}) — retry after switching method.`,
      });
    }
  };

  const handleWithdraw = () => {
    const num = Number(withdrawAmount);
    if (!Number.isFinite(num) || num <= 0) {
      setBanner({ ok: false, text: 'Enter a valid withdrawal amount greater than $0.' });
      return;
    }
    if (num > currentUser.balance) {
      setBanner({ ok: false, text: 'Requested amount exceeds available wallet balance.' });
      return;
    }
    const methodLabel = activePayoutMethod
      ? `${activePayoutMethod.label} •••• ${activePayoutMethod.last4}`
      : 'Primary Bank •••• 8812';
    const wdrId = requestWithdrawal(num, methodLabel);
    if (wdrId) {
      setBanner({
        ok: true,
        text: `Withdrawal queued (${wdrId}) for $${num.toLocaleString()} to ${methodLabel}.`,
      });
      setWithdrawAmount('');
    }
  };

  const handleAddMethod = () => {
    if (!newMethodLabel.trim() || !newMethodLast4.trim()) {
      setBanner({ ok: false, text: 'Enter method nickname and last 4 digits / handle.' });
      return;
    }
    addPaymentMethod({
      type: newMethodType,
      label: newMethodLabel.trim(),
      last4: newMethodLast4.trim().slice(-4),
      sublabel: newMethodSublabel.trim() || 'Verified & Encrypted · SkillBridge Vault',
      isDefault: false,
    });
    setNewMethodLabel('');
    setNewMethodLast4('');
    setNewMethodSublabel('');
    setBanner({ ok: true, text: 'New masked payment method added to vault.' });
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={role === 'CLIENT' ? 'Escrow & Billing' : 'Wallet & Earnings'}
        subtitle={role === 'CLIENT' ? 'Milestones, Escrow & Invoices' : 'Payouts, Ledger & Tax Receipts'}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          <FilterChip label="Overview" active={tab === 'OVERVIEW'} onPress={() => setTab('OVERVIEW')} />
          <FilterChip label="Transactions" active={tab === 'TRANSACTIONS'} onPress={() => setTab('TRANSACTIONS')} />
          <FilterChip
            label={role === 'CLIENT' ? 'Invoices' : 'Withdraw'}
            active={tab === 'WALLET'}
            onPress={() => setTab('WALLET')}
          />
          <FilterChip label="Methods" active={tab === 'METHODS'} onPress={() => setTab('METHODS')} />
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

        {selectedTxn ? (
          <Card style={{ borderColor: palette.primary }}>
            <View style={styles.rowBetween}>
              <Badge label={`Receipt · ${selectedTxn.status}`} tone={txnTone(selectedTxn.status)} />
              <TouchableOpacity onPress={() => setSelectedTxn(null)}>
                <Text style={{ color: palette.primary, fontWeight: '800', fontSize: 12 }}>Close ✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.cardTitle, { color: palette.text }]}>{selectedTxn.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>{selectedTxn.projectTitle}</Text>
            <View style={[styles.receiptGrid, { borderColor: palette.border }]}>
              <View style={styles.rowBetween}>
                <Text style={{ color: palette.textMuted, fontSize: 12 }}>Transaction ID</Text>
                <Text style={{ color: palette.text, fontWeight: '800', fontSize: 12 }}>{selectedTxn.id}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ color: palette.textMuted, fontSize: 12 }}>Invoice Ref</Text>
                <Text style={{ color: palette.text, fontWeight: '700', fontSize: 12 }}>{selectedTxn.invoiceNumber}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ color: palette.textMuted, fontSize: 12 }}>Counterparty / Dest</Text>
                <Text style={{ color: palette.text, fontWeight: '700', fontSize: 12 }}>{selectedTxn.party}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ color: palette.textMuted, fontSize: 12 }}>Method</Text>
                <Text style={{ color: palette.text, fontWeight: '700', fontSize: 12 }}>{selectedTxn.paymentMethod}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ color: palette.textMuted, fontSize: 12 }}>Gross Amount</Text>
                <Text style={{ color: palette.text, fontWeight: '700', fontSize: 12 }}>${selectedTxn.amount.toLocaleString()}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ color: palette.textMuted, fontSize: 12 }}>Platform Fee</Text>
                <Text style={{ color: palette.warning, fontWeight: '700', fontSize: 12 }}>${selectedTxn.fee.toLocaleString()}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ color: palette.text, fontWeight: '800', fontSize: 13 }}>Net Settled</Text>
                <Text style={{ color: palette.success, fontWeight: '800', fontSize: 14 }}>
                  ${selectedTxn.netAmount.toLocaleString()}
                </Text>
              </View>
            </View>
            {selectedTxn.notes ? (
              <Text style={{ fontSize: 12, color: palette.textMuted }}>{selectedTxn.notes}</Text>
            ) : null}
            <PrimaryButton
              label={`Copy Invoice Ref (${selectedTxn.invoiceNumber})`}
              variant="outline"
              onPress={() =>
                setBanner({ ok: true, text: `Invoice ${selectedTxn.invoiceNumber} ready for PDF download.` })
              }
            />
          </Card>
        ) : null}

        {tab === 'OVERVIEW' ? (
          <>
            <Card
              style={{
                backgroundColor: role === 'CLIENT' ? palette.secondary : palette.primary,
                borderColor: 'transparent',
                padding: 18,
              }}
            >
              <Badge
                label={role === 'CLIENT' ? 'PROTECTED MILESTONE ESCROW' : 'AVAILABLE FOR PAYOUT'}
                tone={role === 'CLIENT' ? 'primary' : 'secondary'}
              />
              <Text style={styles.heroAmount}>${currentUser.balance.toLocaleString()}</Text>
              <Text style={styles.heroCaption}>
                {role === 'CLIENT'
                  ? `Escrow Locked: $${totalEscrowLocked.toLocaleString()} · ${pendingMilestones.length} milestone(s) pending funding`
                  : `Escrow In-Flight: $${totalEscrowLocked.toLocaleString()} · Net Settled: $${totalReleased.toLocaleString()}`}
              </Text>
              <View style={styles.heroActionsRow}>
                {role === 'FREELANCER' ? (
                  <PrimaryButton
                    label="Withdraw Funds"
                    variant="success"
                    onPress={() => setTab('WALLET')}
                    style={{ flex: 1 }}
                  />
                ) : (
                  <PrimaryButton
                    label="View Invoices"
                    variant="primary"
                    onPress={() => setTab('WALLET')}
                    style={{ flex: 1 }}
                  />
                )}
                <PrimaryButton
                  label="Payment Methods"
                  variant="outline"
                  onPress={() => setTab('METHODS')}
                  style={{ flex: 1, backgroundColor: '#FFFFFF' }}
                />
              </View>
            </Card>

            <View style={styles.statsRow}>
              <StatTile label="Escrow Held" value={`$${totalEscrowLocked.toLocaleString()}`} accent={palette.warning} />
              <StatTile label="Settled" value={`$${totalReleased.toLocaleString()}`} accent={palette.success} />
              <StatTile label="Fees" value={`$${totalFees.toLocaleString()}`} accent={palette.primary} />
            </View>

            {role === 'CLIENT' ? (
              <>
                <View style={styles.rowBetween}>
                  <Text style={[styles.sectionTitle, { color: palette.text }]}>
                    Milestones Ready to Fund ({pendingMilestones.length})
                  </Text>
                  <TouchableOpacity onPress={() => setSimulateFail((v) => !v)}>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '800',
                        color: simulateFail ? palette.danger : palette.textMuted,
                      }}
                    >
                      {simulateFail ? 'Fail Test: ON' : 'Fail Test: OFF'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
                  {paymentMethods.map((m) => (
                    <FilterChip
                      key={m.id}
                      label={`${m.label} •••• ${m.last4}`}
                      active={activeFundingMethod?.id === m.id}
                      onPress={() => setSelectedMethodId(m.id)}
                    />
                  ))}
                </ScrollView>

                {pendingMilestones.length === 0 ? (
                  <Card>
                    <Text style={{ color: palette.textMuted, fontSize: 13 }}>
                      All milestones across active contracts are already funded or completed.
                    </Text>
                  </Card>
                ) : (
                  pendingMilestones.map((m) => {
                    const contract = contracts.find((c) => c.id === m.contractId);
                    const fee = Math.round(m.amount * 0.03 * 100) / 100;
                    return (
                      <Card key={m.id}>
                        <View style={styles.rowBetween}>
                          <Badge label={`Milestone #${m.num} · ${m.status}`} tone="warning" />
                          <Text style={{ fontWeight: '800', color: palette.text, fontSize: 15 }}>
                            ${m.amount.toLocaleString()}
                          </Text>
                        </View>
                        <Text style={[styles.cardTitle, { color: palette.text }]}>{m.title}</Text>
                        <Text style={{ fontSize: 12, color: palette.textMuted }}>
                          {contract?.title ?? `Contract #${m.contractId}`} · 3% Escrow Fee: ${fee}
                        </Text>
                        <PrimaryButton
                          label={simulateFail ? 'Test Failed Payment' : `Fund Escrow ($${(m.amount + fee).toLocaleString()})`}
                          variant={simulateFail ? 'danger' : 'secondary'}
                          onPress={() => handleFundMilestone(m.contractId, m.num)}
                        />
                      </Card>
                    );
                  })
                )}
              </>
            ) : null}

            <View style={styles.rowBetween}>
              <Text style={[styles.sectionTitle, { color: palette.text }]}>Recent Ledger Activity</Text>
              <TouchableOpacity onPress={() => setTab('TRANSACTIONS')}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: palette.primary }}>Full Ledger →</Text>
              </TouchableOpacity>
            </View>

            {transactions.slice(0, 4).map((t) => (
              <TouchableOpacity key={t.id} activeOpacity={0.85} onPress={() => setSelectedTxn(t)}>
                <Card>
                  <View style={styles.rowBetween}>
                    <Badge label={`${t.id} · ${t.status}`} tone={txnTone(t.status)} />
                    <Text style={{ fontWeight: '800', color: palette.text, fontSize: 15 }}>
                      ${t.netAmount.toLocaleString()}
                    </Text>
                  </View>
                  <Text style={[styles.cardTitle, { color: palette.text }]}>{t.title}</Text>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>
                    {t.date} · {t.party}
                  </Text>
                </Card>
              </TouchableOpacity>
            ))}
          </>
        ) : null}

        {tab === 'TRANSACTIONS' ? (
          <>
            <FieldInput
              label="Search Ledger (ID, Invoice, Project)"
              placeholder="Search TXN-9041 or INV-2026..."
              value={search}
              onChangeText={setSearch}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
              {(['ALL', 'RELEASED', 'LOCKED', 'COMPLETED', 'PENDING', 'FAILED'] as const).map((st) => (
                <FilterChip
                  key={st}
                  label={st}
                  active={statusFilter === st}
                  onPress={() => setStatusFilter(st)}
                />
              ))}
            </ScrollView>

            {filteredTransactions.length === 0 ? (
              <Card>
                <Text style={{ color: palette.textMuted, fontSize: 13 }}>No matching transactions found.</Text>
              </Card>
            ) : (
              filteredTransactions.map((t) => (
                <TouchableOpacity key={t.id} activeOpacity={0.85} onPress={() => setSelectedTxn(t)}>
                  <Card>
                    <View style={styles.rowBetween}>
                      <Badge label={`${t.type} · ${t.status}`} tone={txnTone(t.status)} />
                      <Text style={{ fontWeight: '800', color: palette.text, fontSize: 15 }}>
                        ${t.amount.toLocaleString()}
                      </Text>
                    </View>
                    <Text style={[styles.cardTitle, { color: palette.text }]}>{t.title}</Text>
                    <Text style={{ fontSize: 12, color: palette.textMuted }}>
                      {t.invoiceNumber} · {t.date} · {t.paymentMethod}
                    </Text>
                  </Card>
                </TouchableOpacity>
              ))
            )}
          </>
        ) : null}

        {tab === 'WALLET' ? (
          role === 'FREELANCER' ? (
            <>
              <Card>
                <Badge label="INSTANT WALLET PAYOUT" tone="success" />
                <Text style={[styles.cardTitle, { color: palette.text }]}>
                  Available: ${currentUser.balance.toLocaleString()}
                </Text>
                <FieldInput
                  label="Withdrawal Amount (USD)"
                  keyboardType="numeric"
                  placeholder="Enter amount (e.g. 500)"
                  value={withdrawAmount}
                  onChangeText={setWithdrawAmount}
                />
                <View style={styles.presetRow}>
                  {[0.25, 0.5, 1].map((pct) => (
                    <PrimaryButton
                      key={pct}
                      label={pct === 1 ? 'MAX' : `${Math.round(pct * 100)}%`}
                      variant="outline"
                      onPress={() => setWithdrawAmount(String(Math.floor(currentUser.balance * pct)))}
                      style={{ flex: 1 }}
                    />
                  ))}
                </View>

                <Text style={[styles.fieldSubLabel, { color: palette.text }]}>Destination Account</Text>
                <View style={styles.methodList}>
                  {paymentMethods.map((m) => (
                    <FilterChip
                      key={m.id}
                      label={`${m.label} •••• ${m.last4}`}
                      active={activePayoutMethod?.id === m.id}
                      onPress={() => setWithdrawMethodId(m.id)}
                    />
                  ))}
                </View>

                <PrimaryButton
                  label="Submit Withdrawal Request"
                  variant="success"
                  onPress={handleWithdraw}
                />
              </Card>

              <Text style={[styles.sectionTitle, { color: palette.text }]}>Withdrawal History</Text>
              {transactions
                .filter((t) => t.type === 'WITHDRAWAL')
                .map((w) => (
                  <TouchableOpacity key={w.id} activeOpacity={0.85} onPress={() => setSelectedTxn(w)}>
                    <Card>
                      <View style={styles.rowBetween}>
                        <Badge label={`${w.id} · ${w.status}`} tone={txnTone(w.status)} />
                        <Text style={{ fontWeight: '800', color: palette.text }}>${w.netAmount.toLocaleString()}</Text>
                      </View>
                      <Text style={[styles.cardTitle, { color: palette.text }]}>{w.party}</Text>
                      <Text style={{ fontSize: 12, color: palette.textMuted }}>
                        {w.date} · {w.invoiceNumber}
                      </Text>
                    </Card>
                  </TouchableOpacity>
                ))}
            </>
          ) : (
            <>
              <Text style={[styles.sectionTitle, { color: palette.text }]}>Invoices & Escrow Statements</Text>
              {transactions.map((t) => (
                <Card key={t.id}>
                  <View style={styles.rowBetween}>
                    <Badge label={t.invoiceNumber} tone="primary" />
                    <Text style={{ fontWeight: '800', color: palette.text }}>${t.amount.toLocaleString()}</Text>
                  </View>
                  <Text style={[styles.cardTitle, { color: palette.text }]}>{t.title}</Text>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>
                    Party: {t.party} · Fee: ${t.fee} · {t.date}
                  </Text>
                  <PrimaryButton
                    label="Inspect Receipt"
                    variant="outline"
                    onPress={() => setSelectedTxn(t)}
                  />
                </Card>
              ))}
            </>
          )
        ) : null}

        {tab === 'METHODS' ? (
          <>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              Saved Payment & Payout Methods
            </Text>
            {paymentMethods.map((m) => (
              <Card key={m.id}>
                <View style={styles.rowBetween}>
                  <Badge label={`${m.type}${m.isDefault ? ' · DEFAULT' : ''}`} tone={m.isDefault ? 'success' : 'primary'} />
                  <Text style={{ color: palette.textMuted, fontWeight: '700', fontSize: 12 }}>
                    •••• {m.last4}
                  </Text>
                </View>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{m.label}</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>{m.sublabel}</Text>
                <View style={styles.presetRow}>
                  {!m.isDefault ? (
                    <PrimaryButton
                      label="Set Default"
                      variant="outline"
                      onPress={() => setDefaultPaymentMethod(m.id)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  {paymentMethods.length > 1 ? (
                    <PrimaryButton
                      label="Remove"
                      variant="danger"
                      onPress={() => removePaymentMethod(m.id)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                </View>
              </Card>
            ))}

            <Card>
              <Text style={[styles.cardTitle, { color: palette.text }]}>Add Masked Method</Text>
              <View style={styles.methodList}>
                {(['CARD', 'BANK', 'UPI'] as const).map((kind) => (
                  <FilterChip
                    key={kind}
                    label={kind}
                    active={newMethodType === kind}
                    onPress={() => setNewMethodType(kind)}
                  />
                ))}
              </View>
              <FieldInput
                label="Method Nickname"
                placeholder="e.g. Axis Business Visa or SBI Checking"
                value={newMethodLabel}
                onChangeText={setNewMethodLabel}
              />
              <FieldInput
                label={newMethodType === 'UPI' ? 'UPI Suffix (Last 4-7 chars)' : 'Last 4 Digits Only'}
                placeholder={newMethodType === 'UPI' ? 'okaxis' : '9012'}
                maxLength={8}
                value={newMethodLast4}
                onChangeText={setNewMethodLast4}
              />
              <FieldInput
                label="Description (Optional)"
                placeholder="e.g. Exp 12/2029 or Instant Settlement"
                value={newMethodSublabel}
                onChangeText={setNewMethodSublabel}
              />
              <PrimaryButton label="Save Masked Method" variant="primary" onPress={handleAddMethod} />
            </Card>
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
  heroAmount: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', marginTop: 8 },
  heroCaption: { color: '#E0E7FF', fontSize: 12, marginTop: 4 },
  heroActionsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  statsRow: { flexDirection: 'row', gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  receiptGrid: {
    marginVertical: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    gap: 6,
  },
  presetRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  fieldSubLabel: { fontSize: 12, fontWeight: '700', marginTop: 6 },
  methodList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 4 },
});
