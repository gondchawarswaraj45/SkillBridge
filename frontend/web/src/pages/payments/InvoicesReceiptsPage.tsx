import React, { useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useApp, TransactionItem } from '@/context/AppContext';
import { txnStatusVariant } from '@/pages/payments/PaymentDashboardPage';
import { triggerTextDownload } from '@/pages/workspace/WorkspaceShell';

export const InvoicesReceiptsPage: React.FC = () => {
  const { transactions, currentUser } = useApp();
  const role = currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin';

  const invoices = transactions.filter((t) => t.status !== 'FAILED');
  const [selected, setSelected] = useState<TransactionItem | null>(null);

  const downloadInvoice = (t: TransactionItem) => {
    const invCode = t.invoiceNumber || `INV-${t.id}`;
    const doc = [
      `=======================================================`,
      `SKILLBRIDGE TAX INVOICE & ESCROW RECEIPT (${invCode})`,
      `=======================================================`,
      `Issue Date     : ${t.date}`,
      `Transaction ID : ${t.id}`,
      `Description    : ${t.description}`,
      `Project        : ${t.projectTitle || 'SkillBridge Engagement'}`,
      `Counterparty   : ${t.party}`,
      `Method         : ${t.paymentMethod || 'Escrow Ledger'}`,
      `Subtotal       : $${t.amount.toLocaleString()} USD`,
      `Platform Fee   : $${t.fee.toLocaleString()} USD`,
      `Total Amount   : $${(t.amount + (t.type === 'ESCROW_DEPOSIT' ? t.fee : 0)).toLocaleString()} USD`,
      `Settlement     : ${t.status}`,
      `=======================================================`,
    ].join('\n');
    triggerTextDownload(`${invCode}.txt`, doc);
  };

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-brand-500" /> Invoices &amp; Official Receipts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Preview and download formatted billing statements for escrow funding, milestone releases, and withdrawals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {invoices.map((t) => {
            const invCode = t.invoiceNumber || `INV-${t.id}`;
            return (
              <Card key={t.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-brand-600 dark:text-brand-400">
                        {invCode}
                      </span>
                      <Badge variant={txnStatusVariant(t.status)} size="sm">{t.status}</Badge>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                      {t.description}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.date} · Ref {t.id}
                    </p>
                  </div>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-white shrink-0">
                    ${t.amount.toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Button variant="outline" size="sm" onClick={() => setSelected(t)} className="gap-1.5">
                    <Eye className="w-3.5 h-3.5" /> Preview Invoice
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => downloadInvoice(t)} className="gap-1.5">
                    <Download className="w-3.5 h-3.5" /> Download
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Statement ${selected.invoiceNumber || `INV-${selected.id}`}` : 'Invoice'}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Date Issued</span>
                <span className="font-bold text-slate-900 dark:text-white">{selected.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction Reference</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{selected.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Parties</span>
                <span className="font-bold text-slate-900 dark:text-white">{selected.party}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Subtotal</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  ${selected.amount.toLocaleString()} USD
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Service Fee</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  ${selected.fee.toLocaleString()} USD
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              <Button variant="primary" onClick={() => downloadInvoice(selected)} className="gap-1.5">
                <Download className="w-3.5 h-3.5" /> Download Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};
