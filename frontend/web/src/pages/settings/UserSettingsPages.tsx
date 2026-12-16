import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Settings,
  User,
  Shield,
  Bell,
  Lock,
  Palette,
  Globe,
  CreditCard,
  Plug,
  Trash2,
  Download,
  LogOut,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';

type SettingsTabKey =
  | 'ACCOUNT'
  | 'PROFILE'
  | 'SECURITY'
  | 'NOTIFICATIONS'
  | 'PRIVACY'
  | 'APPEARANCE'
  | 'LANGUAGE'
  | 'PAYMENTS'
  | 'INTEGRATIONS'
  | 'DELETE';

function tabFromPath(pathname: string): SettingsTabKey {
  if (pathname.endsWith('/security')) return 'SECURITY';
  if (pathname.endsWith('/privacy')) return 'PRIVACY';
  if (pathname.endsWith('/appearance')) return 'APPEARANCE';
  if (pathname.endsWith('/language')) return 'LANGUAGE';
  if (pathname.endsWith('/integrations')) return 'INTEGRATIONS';
  if (pathname.endsWith('/delete-account')) return 'DELETE';
  if (pathname.endsWith('/account')) return 'ACCOUNT';
  return 'ACCOUNT';
}

export const UserSettingsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const {
    currentUser,
    updateCurrentUserEmail,
    resetUserPassword,
    freelancerProfile,
    updateFreelancerProfile,
    clientProfile,
    updateClientProfile,
    userSettings,
    updateUserSettings,
    activeSessions,
    logoutAllDevices,
    deleteCurrentAccount,
    transactions,
    contracts,
  } = useApp();
  const { language, setLanguage, clearSession } = useAuth();
  const { theme, setTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<SettingsTabKey>(() => tabFromPath(location.pathname));

  useEffect(() => {
    setActiveTab(tabFromPath(location.pathname));
  }, [location.pathname]);

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/client')
    ? 'client'
    : location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : currentUser.role === 'ADMIN'
    ? 'admin'
    : currentUser.role === 'CLIENT'
    ? 'client'
    : 'freelancer';

  // Account form state
  const [fullName, setFullName] = useState(
    role === 'client' ? clientProfile.contactName : freelancerProfile.fullName
  );
  const [emailInput, setEmailInput] = useState(currentUser.email);
  const [phoneInput, setPhoneInput] = useState(userSettings.phone);
  const [locationInput, setLocationInput] = useState(userSettings.location);

  // Security password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Danger Zone Delete Account state
  const [deleteReason, setDeleteReason] = useState('Switching accounts or no longer using marketplace');
  const [deleteConfirmPhrase, setDeleteConfirmPhrase] = useState('');

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'client') {
      updateClientProfile({ contactName: fullName.trim() || clientProfile.contactName, location: locationInput });
    } else {
      updateFreelancerProfile({ fullName: fullName.trim() || freelancerProfile.fullName, location: locationInput });
    }
    if (emailInput.trim() && emailInput !== currentUser.email) {
      updateCurrentUserEmail(emailInput.trim());
    }
    updateUserSettings({ phone: phoneInput.trim(), location: locationInput.trim() });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword.trim() || newPassword.length < 6) {
      toast.error('Invalid Password', 'Enter current password and at least 6 characters for new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Password Mismatch', 'New password and confirmation do not match.');
      return;
    }
    resetUserPassword(currentUser.email, newPassword);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleExportJson = () => {
    const dump = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        user: currentUser,
        settings: userSettings,
        contractsCount: contracts.length,
        transactionsCount: transactions.length,
      },
      null,
      2
    );
    const blob = new Blob([dump], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skillbridge_personal_data_export.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data Export Ready', 'Downloaded GDPR JSON snapshot.');
  };

  const handleDeleteAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirmPhrase.trim().toUpperCase() !== 'DELETE') {
      toast.error('Confirmation Required', 'Type DELETE in the confirmation box to proceed.');
      return;
    }
    deleteCurrentAccount(deleteReason);
    clearSession();
    navigate('/');
  };

  const TABS: Array<{ key: SettingsTabKey; label: string; icon: React.ReactNode }> = [
    { key: 'ACCOUNT', label: 'Account', icon: <User className="w-3.5 h-3.5" /> },
    { key: 'PROFILE', label: 'Profile', icon: <Settings className="w-3.5 h-3.5" /> },
    { key: 'SECURITY', label: 'Security', icon: <Shield className="w-3.5 h-3.5" /> },
    { key: 'NOTIFICATIONS', label: 'Notifications', icon: <Bell className="w-3.5 h-3.5" /> },
    { key: 'PRIVACY', label: 'Privacy', icon: <Lock className="w-3.5 h-3.5" /> },
    { key: 'APPEARANCE', label: 'Appearance', icon: <Palette className="w-3.5 h-3.5" /> },
    { key: 'LANGUAGE', label: 'Language', icon: <Globe className="w-3.5 h-3.5" /> },
    { key: 'PAYMENTS', label: 'Payments', icon: <CreditCard className="w-3.5 h-3.5" /> },
    { key: 'INTEGRATIONS', label: 'Integrations', icon: <Plug className="w-3.5 h-3.5" /> },
    { key: 'DELETE', label: 'Delete Account', icon: <Trash2 className="w-3.5 h-3.5 text-rose-500" /> },
  ];

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="space-y-6">
        <div className="space-y-1.5">
          <BackButton />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-brand-500" /> Account &amp; Workspace Settings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage personal details, security credentials, privacy visibility, appearance, connected apps, and data controls.
          </p>
        </div>

        {/* Navigation Pills */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <Button
              key={t.key}
              size="sm"
              variant={activeTab === t.key ? 'primary' : 'outline'}
              onClick={() => setActiveTab(t.key)}
              className="gap-1.5"
            >
              {t.icon} {t.label}
            </Button>
          ))}
        </div>

        {/* Tab 1: Personal Info (/settings/account) */}
        {activeTab === 'ACCOUNT' && (
          <Card className="p-6 max-w-3xl space-y-6">
            <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <Avatar name={currentUser.name} size="lg" status="online" />
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">{currentUser.name}</h2>
                <p className="text-xs text-slate-500">{currentUser.role} · Verified Badge {currentUser.verified ? 'Active ✓' : 'Pending'}</p>
              </div>
            </div>

            <form onSubmit={handleSavePersonal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Primary Email</label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Location / Timezone</label>
                  <input
                    type="text"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="sm">Save Personal Info</Button>
              </div>
            </form>
          </Card>
        )}

        {/* Tab 2: Role-specific Profile shortcut */}
        {activeTab === 'PROFILE' && (
          <Card className="p-6 max-w-3xl space-y-4">
            <Badge variant="primary" size="sm">Role-Specific Profile Controls</Badge>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {role === 'client' ? 'Company & Hiring Profile' : 'Public Talent Portfolio & Skills'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {role === 'client'
                ? 'Edit organization name, industry vertical, hiring budget preferences, and verified corporate domain.'
                : 'Update headline, hourly rate, availability status, portfolio projects, and AI-indexed skills.'}
            </p>
            <Link to={role === 'client' ? '/client/profile/edit' : '/freelancer/profile/edit'}>
              <Button variant="primary" size="sm">Open Full Profile Editor →</Button>
            </Link>
          </Card>
        )}

        {/* Tab 3: Security Settings (/settings/security) */}
        {activeTab === 'SECURITY' && (
          <div className="max-w-3xl space-y-6">
            <Card className="p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Change Password</h2>
              <form onSubmit={handleChangePassword} className="space-y-3">
                <input
                  type="password"
                  placeholder="Current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="password"
                    placeholder="New password (min 6 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm">Update Password</Button>
              </form>
            </Card>

            <Card className="p-6 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Two-Factor Authentication (2FA)
                </h3>
                <p className="text-xs text-slate-500">Protect escrow withdrawals and login sessions with an authenticator code.</p>
              </div>
              <Button
                size="sm"
                variant={userSettings.twoFactorEnabled ? 'success' : 'outline'}
                onClick={() => updateUserSettings({ twoFactorEnabled: !userSettings.twoFactorEnabled })}
              >
                {userSettings.twoFactorEnabled ? 'Enabled ✓' : 'Enable 2FA'}
              </Button>
            </Card>

            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Active Sessions &amp; Login History ({activeSessions.length})
                </h3>
                <Button size="sm" variant="danger" onClick={logoutAllDevices}>
                  <LogOut className="w-3.5 h-3.5" /> Logout All Devices
                </Button>
              </div>
              <div className="space-y-2.5">
                {activeSessions.map((s) => (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{s.device}</p>
                      <p className="text-slate-500">{s.location} · {s.lastActive}</p>
                    </div>
                    {s.current && <Badge variant="success" size="sm">Current</Badge>}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Tab 4: Notifications link */}
        {activeTab === 'NOTIFICATIONS' && (
          <Card className="p-6 max-w-3xl space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Notification Channels &amp; Categories
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Control Email, In-App, Project, Payment, Message, and Meeting reminder preferences.
            </p>
            <Link to="/settings/notifications">
              <Button variant="primary" size="sm">Open Notification Settings →</Button>
            </Link>
          </Card>
        )}

        {/* Tab 5: Privacy (/settings/privacy) */}
        {activeTab === 'PRIVACY' && (
          <Card className="p-6 max-w-3xl space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Privacy &amp; Visibility</h2>
            <div className="space-y-3">
              {(
                [
                  ['publicProfile', 'Public Profile Directory Listing', 'Allow verified clients and talent to view your public profile'],
                  ['searchEngineIndexing', 'Search Engine Indexing', 'Allow portfolio previews to appear in search engine results'],
                  ['onlineStatusVisible', 'Live Online Availability Dot', 'Display active/online presence in messages and proposals'],
                ] as const
              ).map(([key, title, desc]) => (
                <div key={key} className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">{title}</p>
                    <p className="text-[11px] text-slate-500">{desc}</p>
                  </div>
                  <Button
                    size="sm"
                    variant={userSettings[key] ? 'success' : 'outline'}
                    onClick={() => updateUserSettings({ [key]: !userSettings[key] })}
                  >
                    {userSettings[key] ? 'ON' : 'OFF'}
                  </Button>
                </div>
              ))}

              <div className="pt-1">
                <label className="block text-xs font-bold mb-1">Profile Visibility Scope</label>
                <select
                  value={userSettings.profileVisibility}
                  onChange={(e) =>
                    updateUserSettings({
                      profileVisibility: e.target.value as 'PUBLIC' | 'MARKETPLACE_ONLY' | 'PRIVATE',
                    })
                  }
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold"
                >
                  <option value="PUBLIC">Public (Anyone)</option>
                  <option value="MARKETPLACE_ONLY">SkillBridge Logged-In Users Only</option>
                  <option value="PRIVATE">Private (Active Contracts Only)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button size="sm" variant="outline" onClick={handleExportJson}>
                <Download className="w-3.5 h-3.5" /> Export Personal Data (.json)
              </Button>
              <Button
                size="sm"
                variant={userSettings.deactivated ? 'success' : 'danger'}
                onClick={() => updateUserSettings({ deactivated: !userSettings.deactivated })}
              >
                {userSettings.deactivated ? 'Reactivate Account' : 'Temporarily Deactivate Account'}
              </Button>
            </div>
          </Card>
        )}

        {/* Tab 6: Appearance (/settings/appearance) */}
        {activeTab === 'APPEARANCE' && (
          <Card className="p-6 max-w-3xl space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Theme &amp; Workspace Layout</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Button variant={theme === 'light' ? 'primary' : 'outline'} onClick={() => setTheme('light')}>
                Light Mode
              </Button>
              <Button variant={theme === 'dark' ? 'primary' : 'outline'} onClick={() => setTheme('dark')}>
                Dark Mode
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  setTheme(prefersDark ? 'dark' : 'light');
                  toast.info('System Theme Synced', 'Matched OS color appearance.');
                }}
              >
                Match OS System
              </Button>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">Compact Left Sidebar</p>
                <p className="text-[11px] text-slate-500">Condense workspace spacing for high-density views</p>
              </div>
              <Button
                size="sm"
                variant={userSettings.compactSidebar ? 'success' : 'outline'}
                onClick={() => updateUserSettings({ compactSidebar: !userSettings.compactSidebar })}
              >
                {userSettings.compactSidebar ? 'Compact ✓' : 'Standard'}
              </Button>
            </div>
          </Card>
        )}

        {/* Tab 7: Language (/settings/language) */}
        {activeTab === 'LANGUAGE' && (
          <Card className="p-6 max-w-3xl space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Interface Language</h2>
            <p className="text-xs text-slate-500">Select preferred display locale across web &amp; notifications.</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {(
                [
                  ['en', 'English'],
                  ['hi', 'Hindi (हिन्दी)'],
                  ['es', 'Español'],
                  ['fr', 'Français'],
                  ['de', 'Deutsch'],
                ] as const
              ).map(([code, label]) => (
                <Button
                  key={code}
                  size="sm"
                  variant={language === code ? 'primary' : 'outline'}
                  onClick={() => setLanguage(code)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </Card>
        )}

        {/* Tab 8: Payments link */}
        {activeTab === 'PAYMENTS' && (
          <Card className="p-6 max-w-3xl space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Billing Cards, Bank Accounts &amp; Payout Methods
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Manage saved masked payment cards, withdrawal banks, and UPI handles in encrypted storage.
            </p>
            <Link to="/settings/payment-methods">
              <Button variant="primary" size="sm">Manage Payment Methods →</Button>
            </Link>
          </Card>
        )}

        {/* Tab 9: Integrations (/settings/integrations) */}
        {activeTab === 'INTEGRATIONS' && (
          <Card className="p-6 max-w-3xl space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Connected Services &amp; Sync</h2>
            <div className="space-y-3">
              {(
                [
                  ['githubConnected', 'GitHub Repositories', `Verified handle: ${userSettings.integrations.githubHandle}`],
                  ['linkedinConnected', 'LinkedIn Profile', 'Work history & identity verification sync'],
                  ['googleCalendarConnected', 'Google Calendar', 'Two-way sync for interviews & milestone deadlines'],
                  ['slackConnected', 'Slack Workspace', 'Escrow funded & chat notifications in channel'],
                ] as const
              ).map(([key, name, desc]) => {
                const connected = userSettings.integrations[key];
                return (
                  <div
                    key={key}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                        {name}
                        {connected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      </p>
                      <p className="text-[11px] text-slate-500">{desc}</p>
                    </div>
                    <Button
                      size="sm"
                      variant={connected ? 'outline' : 'primary'}
                      onClick={() =>
                        updateUserSettings({
                          integrations: {
                            ...userSettings.integrations,
                            [key]: !connected,
                          },
                        })
                      }
                    >
                      {connected ? 'Disconnect' : 'Connect'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Tab 10: Delete Account (/settings/delete-account) */}
        {activeTab === 'DELETE' && (
          <Card className="p-6 max-w-3xl border-rose-300 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 space-y-4">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h2 className="text-base font-extrabold">Permanent Account Deletion</h2>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Deleting your account permanently revokes marketplace access, removes your public portfolio or project listings, and archives active audit records after any open escrow balances settle.
            </p>
            <form onSubmit={handleDeleteAccount} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Reason for Leaving</label>
                <input
                  type="text"
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  className="w-full rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Type <span className="font-mono text-rose-600">DELETE</span> to confirm
                </label>
                <input
                  type="text"
                  placeholder="DELETE"
                  value={deleteConfirmPhrase}
                  onChange={(e) => setDeleteConfirmPhrase(e.target.value)}
                  className="w-full rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold"
                />
              </div>
              <Button type="submit" variant="danger" size="sm">
                <Trash2 className="w-3.5 h-3.5" /> Permanently Delete Account
              </Button>
            </form>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};
