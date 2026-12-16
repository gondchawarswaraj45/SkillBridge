import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Edit3, Landmark, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useApp, PaymentMethodItem } from '@/context/AppContext';

export const PaymentMethodsPage: React.FC = () => {
  const {
    currentUser,
    paymentMethods,
    addPaymentMethod,
    updatePaymentMethod,
    removePaymentMethod,
    setDefaultPaymentMethod,
  } = useApp();

  const role = currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin';

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PaymentMethodItem | null>(null);
  const [kind, setKind] = useState<PaymentMethodItem['kind']>('BANK_ACCOUNT');
  const [label, setLabel] = useState('');
  const [holderName, setHolderName] = useState(currentUser.name);
  const [accountNumber, setAccountNumber] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PaymentMethodItem | null>(null);

  const openAdd = () => {
    setEditing(null);
    setKind('BANK_ACCOUNT');
    setLabel('');
    setHolderName(currentUser.name);
    setAccountNumber('');
    setIsDefault(false);
    setModalOpen(true);
  };

  const openEdit = (pm: PaymentMethodItem) => {
    setEditing(pm);
    setKind(pm.kind);
    setLabel(pm.label);
    setHolderName(pm.holderName);
    setAccountNumber(pm.maskedIdentifier);
    setIsDefault(pm.isDefault);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !holderName.trim() || !accountNumber.trim()) return;

    if (editing) {
      updatePaymentMethod(editing.id, {
        kind,
        label: label.trim(),
        holderName: holderName.trim(),
        isDefault,
      });
    } else {
      addPaymentMethod({
        kind,
        label: label.trim(),
        holderName: holderName.trim(),
        maskedIdentifier: accountNumber.trim(),
        isDefault,
      });
    }
    setModalOpen(false);
  };

  return (
    <DashboardLayout role={role}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Payment &amp; Payout Methods
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Manage linked bank accounts, corporate cards, and withdrawal destinations. Raw account digits are automatically masked upon entry.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openAdd} className="gap-1.5 shrink-0">
            <Plus className="w-4 h-4" /> Add Bank / Card Method
          </Button>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-xs flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-semibold">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          PCI-DSS Tokenized Custody: SkillBridge stores only masked trailing references (**** XXXX) and never exposes raw card or bank routing numbers.
        </div>

        <div className="space-y-4">
          {paymentMethods.map((pm) => (
            <Card key={pm.id} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-500 flex items-center justify-center shrink-0">
                  {pm.kind === 'BANK_ACCOUNT' ? <Landmark className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-extrabold text-slate-900 dark:text-white">{pm.label}</p>
                    <Badge variant={pm.isDefault ? 'success' : 'neutral'} size="sm">
                      {pm.isDefault ? 'Default' : pm.kind.replace('_', ' ')}
                    </Badge>
                    {pm.verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Account Holder: <span className="font-bold text-slate-700 dark:text-slate-200">{pm.holderName}</span> ·{' '}
                    <span className="font-mono">{pm.maskedIdentifier}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!pm.isDefault && (
                  <Button variant="outline" size="sm" onClick={() => setDefaultPaymentMethod(pm.id)}>
                    Set Default
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => openEdit(pm)} className="gap-1">
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteTarget(pm)}
                  className="gap-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Payment Method' : 'Add Bank Account or Card'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Method Type
            </label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as PaymentMethodItem['kind'])}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="BANK_ACCOUNT">Bank Account (ACH / IMPS / Wire)</option>
              <option value="CARD">Debit / Credit Card</option>
              <option value="UPI">Instant UPI Settlement</option>
              <option value="PAYPAL">PayPal Payout</option>
            </select>
          </div>
          <Input
            label="Nickname / Bank or Card Label"
            placeholder="e.g., Primary Chase Checking or HDFC Salary"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
          />
          <Input label="Account / Card Holder Name" value={holderName} onChange={(e) => setHolderName(e.target.value)} required />
          {!editing && (
            <Input
              label="Account Number / Last 4 / UPI ID (stored masked)"
              placeholder="e.g., 982144551234 -> stored as **** 1234"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              required
            />
          )}
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} />
            Set as default payment &amp; payout destination
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editing ? 'Save Changes' : 'Save Method'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Payment Method?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.label}" (${deleteTarget.maskedIdentifier}) from your saved methods?`
            : ''
        }
        confirmLabel="Remove"
        onConfirm={() => {
          if (deleteTarget) {
            removePaymentMethod(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </DashboardLayout>
  );
};
