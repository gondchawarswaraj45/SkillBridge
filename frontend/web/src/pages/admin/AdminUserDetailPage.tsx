import React from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ShieldCheck, Ban, CheckCircle2, Trash2, MapPin, Calendar } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminUserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentUser,
    usersList,
    contracts,
    securityReports,
    setManagedUserStatus,
    verifyUserAccount,
    deleteManagedUser,
  } = useApp();
  const { addAuditLog } = usePlatform();

  const user = usersList.find((u) => u.id === id);

  if (!user) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Managed User Not Found"
            description="This account may have been removed from the platform directory."
            actionLabel="Return to Users"
            onAction={() => navigate('/admin/users')}
          />
        </div>
      </AdminLayout>
    );
  }

  const userContracts = contracts.filter(
    (c) =>
      c.freelancerId === user.id ||
      c.freelancerName.toLowerCase().includes(user.name.toLowerCase()) ||
      c.clientName.toLowerCase().includes(user.name.split('(')[0].trim().toLowerCase())
  );
  const userReports = securityReports.filter(
    (r) =>
      r.targetId === user.id ||
      r.targetName.toLowerCase().includes(user.name.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="max-w-4xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <div className="flex items-center gap-3">
              <Avatar name={user.name} size="lg" status={user.status === 'ACTIVE' ? 'online' : 'busy'} />
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  {user.name}
                  {user.verified && <ShieldCheck className="w-5 h-5 text-brand-500" />}
                </h1>
                <p className="text-xs text-slate-500">{user.email} · ID: {user.id}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {!user.verified && (
              <Button
                size="sm"
                variant="success"
                onClick={() => {
                  verifyUserAccount(user.id);
                  addAuditLog(currentUser.name, 'USER_VERIFIED', user.id, `Verified ${user.name}`);
                }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Verify Account
              </Button>
            )}
            <Button
              size="sm"
              variant={user.status === 'SUSPENDED' ? 'success' : 'danger'}
              onClick={() => {
                const next = user.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
                setManagedUserStatus(user.id, next);
                addAuditLog(currentUser.name, `USER_${next}`, user.id, `Changed status to ${next}`);
              }}
            >
              <Ban className="w-3.5 h-3.5" /> {user.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend Account'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                deleteManagedUser(user.id);
                addAuditLog(currentUser.name, 'USER_DELETED', user.id, `Deleted ${user.name}`);
                navigate('/admin/users');
              }}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-400">ROLE</span>
            <div><Badge variant="primary">{user.role}</Badge></div>
          </Card>
          <Card className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-400">ACCOUNT STATUS</span>
            <div><Badge variant={user.status === 'ACTIVE' ? 'success' : 'danger'}>{user.status}</Badge></div>
          </Card>
          <Card className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-400">PLATFORM VOLUME</span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{user.totalVolume}</p>
          </Card>
          <Card className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-400">LOCATION &amp; JOINED</span>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {user.location}
            </p>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {user.joinedAt}
            </p>
          </Card>
        </div>

        {user.suspensionReason && (
          <Card className="p-5 border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30 space-y-1">
            <p className="text-xs font-extrabold text-rose-700 dark:text-rose-300">Suspension Notice</p>
            <p className="text-xs text-rose-800 dark:text-rose-200">{user.suspensionReason}</p>
            {user.suspensionUntil && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 font-bold">
                Review / Expiry Date: {user.suspensionUntil}
              </p>
            )}
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Contracts Involved ({userContracts.length})
            </h2>
            {userContracts.length === 0 ? (
              <p className="text-xs text-slate-400">No linked contracts on file.</p>
            ) : (
              userContracts.map((c) => (
                <Link
                  key={c.id}
                  to={`/admin/contracts/${c.id}`}
                  className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 text-xs space-y-1"
                >
                  <p className="font-bold text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-slate-500">Status: {c.status} · Budget: ${c.amount.toLocaleString()}</p>
                </Link>
              ))
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Security Reports ({userReports.length})
            </h2>
            {userReports.length === 0 ? (
              <p className="text-xs text-slate-400">Clean compliance standing — 0 security reports.</p>
            ) : (
              userReports.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{r.id}</span>
                    <Badge variant="warning" size="sm">{r.status}</Badge>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{r.description}</p>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};
