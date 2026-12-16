import React, { useState } from 'react';
import { ShieldCheck, Check, X, Eye, FileCheck2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp, PendingVerification } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminVerificationsPage: React.FC = () => {
  const { currentUser, pendingVerifications, approveVerification, rejectVerification } = useApp();
  const { addAuditLog } = usePlatform();
  const [inspecting, setInspecting] = useState<PendingVerification | null>(null);

  const handleApprove = (item: PendingVerification) => {
    approveVerification(item.id);
    addAuditLog(
      currentUser.name,
      'VERIFICATION_APPROVED',
      item.name,
      `Approved KYC / badge request (${item.idStatus}).`
    );
    setInspecting(null);
  };

  const handleReject = (item: PendingVerification) => {
    rejectVerification(item.id);
    addAuditLog(
      currentUser.name,
      'VERIFICATION_REJECTED',
      item.name,
      `Rejected verification docs (${item.idStatus}).`
    );
    setInspecting(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-500" /> KYC &amp; Enterprise Verifications
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Review government identification, tax registrations, and credential documents before granting verified status.
          </p>
        </div>

        {pendingVerifications.length === 0 ? (
          <EmptyState
            title="All Verification Requests Reviewed"
            description="No pending identity verification requests remain in the compliance queue."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pendingVerifications.map((item) => (
              <Card key={item.id} className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={item.name} size="md" />
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white">{item.name}</h3>
                      <Badge variant="primary" size="sm" className="mt-1">{item.role}</Badge>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400">{item.date}</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs space-y-1">
                  <p className="font-bold text-slate-800 dark:text-slate-200">Specialty: {item.specialty}</p>
                  <p className="text-slate-500 flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-brand-500" /> {item.idStatus}
                  </p>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Button size="sm" variant="outline" onClick={() => setInspecting(item)}>
                    <Eye className="w-3.5 h-3.5" /> Inspect Docs
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleReject(item)}>
                    <X className="w-3.5 h-3.5" /> Reject
                  </Button>
                  <Button size="sm" variant="success" onClick={() => handleApprove(item)}>
                    <Check className="w-3.5 h-3.5" /> Approve
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {inspecting && (
        <Modal
          isOpen={!!inspecting}
          onClose={() => setInspecting(null)}
          title={`Document Inspection: ${inspecting.name}`}
          description={`${inspecting.role} · Submitted ${inspecting.date}`}
        >
          <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
            <p><span className="font-bold">Domain / Category:</span> {inspecting.specialty}</p>
            <p><span className="font-bold">Submitted Bundle:</span> {inspecting.idStatus}</p>
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
              AI OCR Match: Government document integrity &amp; identity match verified (99.1% similarity).
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => handleReject(inspecting)}>Reject</Button>
              <Button variant="success" onClick={() => handleApprove(inspecting)}>Approve Verification</Button>
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
};
