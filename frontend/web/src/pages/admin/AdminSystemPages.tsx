import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Settings, ClipboardList, Shield, Bell, Search, CheckCircle2, Save } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminSettingsPage: React.FC = () => {
  const { currentUser } = useApp();
  const { platformSettings, updatePlatformSettings, addAuditLog } = usePlatform();

  const [platformName, setPlatformName] = useState(platformSettings.platformName);
  const [supportEmail, setSupportEmail] = useState(platformSettings.supportEmail);
  const [freelancerFee, setFreelancerFee] = useState(platformSettings.freelancerFeePercent);
  const [clientFee, setClientFee] = useState(platformSettings.clientFeePercent);
  const [allowReg, setAllowReg] = useState(platformSettings.allowPublicRegistration);
  const [requireVerify, setRequireVerify] = useState(platformSettings.requireEmailVerification);
  const [maintenanceMode, setMaintenanceMode] = useState(platformSettings.maintenanceMode);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformSettings({
      platformName: platformName.trim() || 'SkillBridge',
      supportEmail: supportEmail.trim() || 'support@skillbridge.dev',
      freelancerFeePercent: Number(freelancerFee) || 0,
      clientFeePercent: Number(clientFee) || 0,
      allowPublicRegistration: allowReg,
      requireEmailVerification: requireVerify,
      maintenanceMode,
    });
    addAuditLog(
      currentUser.name,
      'SETTINGS_UPDATED',
      platformName,
      `Fees -> Freelancer ${freelancerFee}% / Client ${clientFee}% · Maintenance=${String(maintenanceMode)}`
    );
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-brand-500" /> Platform Policy &amp; Fee Settings
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Fee adjustments sync live across escrow checkout estimators and the public /pricing page.
            </p>
          </div>
          <Link to="/pricing">
            <Button size="sm" variant="outline">Preview Public /pricing</Button>
          </Link>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Platform Name</label>
                <input
                  type="text"
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Support Contact Email</label>
                <input
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Freelancer Service Fee (%)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={freelancerFee}
                  onChange={(e) => setFreelancerFee(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Client Processing Fee (%)</label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  value={clientFee}
                  onChange={(e) => setClientFee(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              {(
                [
                  [allowReg, setAllowReg, 'Allow Public Registration', 'Users can sign up on /register as Client or Freelancer'],
                  [requireVerify, setRequireVerify, 'Require Email Verification', 'Verify new accounts via OTP/email link before bidding'],
                  [maintenanceMode, setMaintenanceMode, 'Maintenance Mode Banner', 'Displays planned maintenance notice to public sessions'],
                ] as Array<[boolean, (v: boolean) => void, string, string]>
              ).map(([checked, setter, title, desc]) => (
                <div key={title} className="flex items-center justify-between gap-4 py-1">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">{title}</p>
                    <p className="text-[11px] text-slate-500">{desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setter(!checked)}
                    className={`relative inline-flex h-6 w-11 rounded-full border-2 border-transparent transition-colors ${
                      checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" size="md">
                <Save className="w-4 h-4" /> Save Platform Settings
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminAuditLogsPage: React.FC = () => {
  const { auditLogs } = usePlatform();
  const [query, setQuery] = useState('');

  const filtered = auditLogs.filter((l) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      l.action.toLowerCase().includes(q) ||
      l.actor.toLowerCase().includes(q) ||
      l.target.toLowerCase().includes(q) ||
      l.details.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-brand-500" /> Immutable Administrative Audit Logs
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cryptographic ledger of suspensions, verifications, dispute resolutions, withdrawals, and policy edits.
          </p>
        </div>

        <Card className="p-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search actor, action, or target..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Log ID</th>
                <th className="px-5 py-3.5">Actor</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Target</th>
                <th className="px-5 py-3.5">Details</th>
                <th className="px-5 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3.5 font-mono font-bold text-slate-400">{log.id}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">{log.actor}</td>
                  <td className="px-5 py-3.5"><Badge variant="primary" size="sm">{log.action}</Badge></td>
                  <td className="px-5 py-3.5 font-semibold text-slate-700 dark:text-slate-300">{log.target}</td>
                  <td className="px-5 py-3.5 text-slate-500 max-w-md">{log.details}</td>
                  <td className="px-5 py-3.5 text-slate-400 shrink-0">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminProfilePage: React.FC = () => {
  const { currentUser } = useApp();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-2">
          <BackButton />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-500" /> Administrator Profile &amp; Security
          </h1>
        </div>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{currentUser.name}</h2>
              <p className="text-xs text-slate-500">{currentUser.email} · Role: SUPER ADMIN</p>
            </div>
            <Badge variant="danger" size="md">ISOLATED RBAC</Badge>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Session guarded with dedicated Admin RBAC isolation.</span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">Enforce Admin 2FA Prompt</p>
              <p className="text-[11px] text-slate-500">Require OTP / Authenticator validation during elevated actions</p>
            </div>
            <Button
              size="sm"
              variant={twoFactorEnabled ? 'success' : 'outline'}
              onClick={() => setTwoFactorEnabled((v) => !v)}
            >
              {twoFactorEnabled ? 'Enabled ✓' : 'Disabled'}
            </Button>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminNotificationsPage: React.FC = () => {
  const { notifications, unreadNotificationsCount, markNotificationRead, markAllNotificationsRead } =
    usePlatform();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-6 h-6 text-brand-500" /> System &amp; Governance Alerts
            </h1>
          </div>
          {unreadNotificationsCount > 0 && (
            <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
              Mark All Read ({unreadNotificationsCount})
            </Button>
          )}
        </div>

        <div className="space-y-3">
          {notifications.map((n) => (
            <Card key={n.id} className="p-5 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={n.read ? 'neutral' : 'primary'} size="sm">{n.category}</Badge>
                  <span className="text-[11px] text-slate-400">{n.timestamp}</span>
                </div>
                <p className="font-bold text-sm mt-1">{n.title}</p>
                <p className="text-xs text-slate-500">{n.description}</p>
              </div>
              {!n.read && (
                <Button size="sm" variant="outline" onClick={() => markNotificationRead(n.id)}>
                  Mark Read
                </Button>
              )}
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};
