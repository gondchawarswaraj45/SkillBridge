import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, CheckCircle2, Clock, Eye } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp, ManagedUser } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminSuspendedUsersPage: React.FC = () => {
  const { currentUser, usersList, setManagedUserStatus } = useApp();
  const { addAuditLog } = usePlatform();

  const [extendingUser, setExtendingUser] = useState<ManagedUser | null>(null);
  const [newUntil, setNewUntil] = useState('Jan 31, 2027');
  const [reasonNote, setReasonNote] = useState('');

  const suspended = usersList.filter((u) => u.status === 'SUSPENDED');

  const handleReactivate = (u: ManagedUser) => {
    setManagedUserStatus(u.id, 'ACTIVE', undefined, undefined);
    addAuditLog(currentUser.name, 'USER_REACTIVATED', u.id, `Reactivated suspended account ${u.name}.`);
  };

  const handleExtend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendingUser) return;
    setManagedUserStatus(
      extendingUser.id,
      'SUSPENDED',
      reasonNote.trim() || extendingUser.suspensionReason,
      newUntil.trim() || 'Jan 31, 2027'
    );
    addAuditLog(
      currentUser.name,
      'SUSPENSION_EXTENDED',
      extendingUser.id,
      `Extended suspension for ${extendingUser.name} until ${newUntil}.`
    );
    setExtendingUser(null);
    setReasonNote('');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Ban className="w-6 h-6 text-rose-500" /> Suspended Accounts Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage restricted accounts, extend suspension windows, or reinstate cleared users.
          </p>
        </div>

        {suspended.length === 0 ? (
          <EmptyState
            title="No Suspended Accounts"
            description="Zero marketplace accounts are currently suspended."
          />
        ) : (
          <div className="space-y-4">
            {suspended.map((u) => (
              <Card key={u.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">{u.id}</span>
                    <Badge variant="danger" size="sm">SUSPENDED</Badge>
                    <Badge variant="primary" size="sm">{u.role}</Badge>
                    {u.suspensionUntil && (
                      <Badge variant="warning" size="sm">Until: {u.suspensionUntil}</Badge>
                    )}
                  </div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {u.name} <span className="text-xs font-normal text-slate-400">({u.email})</span>
                  </h3>
                  <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
                    {u.suspensionReason || 'Policy or fraud review suspension active.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link to={`/admin/users/${u.id}`}>
                    <Button size="sm" variant="outline">
                      <Eye className="w-3.5 h-3.5" /> Review Account
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setExtendingUser(u);
                      setNewUntil(u.suspensionUntil || 'Jan 31, 2027');
                      setReasonNote(u.suspensionReason || '');
                    }}
                  >
                    <Clock className="w-3.5 h-3.5" /> Extend Suspension
                  </Button>
                  <Button size="sm" variant="success" onClick={() => handleReactivate(u)}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Reactivate
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {extendingUser && (
        <Modal
          isOpen={!!extendingUser}
          onClose={() => setExtendingUser(null)}
          title={`Extend Suspension: ${extendingUser.name}`}
        >
          <form onSubmit={handleExtend} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                New Suspension Expiry Date
              </label>
              <input
                type="text"
                value={newUntil}
                onChange={(e) => setNewUntil(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Updated Reason
              </label>
              <textarea
                rows={3}
                value={reasonNote}
                onChange={(e) => setReasonNote(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setExtendingUser(null)}>Cancel</Button>
              <Button type="submit" variant="danger">Extend Suspension</Button>
            </div>
          </form>
        </Modal>
      )}
    </AdminLayout>
  );
};
