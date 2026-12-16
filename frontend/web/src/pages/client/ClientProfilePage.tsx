import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Building2, Edit3, Globe, MapPin, Save, ShieldCheck, Users } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useApp, ClientProfileData } from '@/context/AppContext';

export const ClientProfilePage: React.FC = () => {
  const { clientProfile, updateClientProfile, contracts } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const isEditRoute = location.pathname.endsWith('/edit');
  const [editing, setEditing] = useState(isEditRoute);
  const [form, setForm] = useState<ClientProfileData>(clientProfile);

  useEffect(() => {
    setEditing(isEditRoute);
    setForm(clientProfile);
  }, [isEditRoute, clientProfile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateClientProfile(form);
    setEditing(false);
    if (isEditRoute) navigate('/client/profile');
  };

  return (
    <DashboardLayout role="client">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton />
          <div className="flex gap-2">
            {!editing ? (
              <Button variant="primary" size="sm" onClick={() => setEditing(true)}>
                <Edit3 className="w-3.5 h-3.5" /> Edit Company Profile
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditing(false);
                  if (isEditRoute) navigate('/client/profile');
                }}
              >
                Cancel
              </Button>
            )}
            <Link to="/client/onboarding/welcome">
              <Button variant="outline" size="sm">Re-Run Onboarding Wizard</Button>
            </Link>
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-accent-600 text-white flex items-center justify-center shadow-soft-md">
                <Building2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {clientProfile.companyName}
                  </h1>
                  <Badge variant="success" size="sm">
                    <ShieldCheck className="w-3 h-3 mr-1" /> Payment Verified
                  </Badge>
                </div>
                <p className="text-sm font-semibold text-accent-600 dark:text-accent-400">
                  {clientProfile.industry} · {clientProfile.companySize}
                </p>
                <p className="text-xs text-slate-400 flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" /> {clientProfile.location}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right text-xs">
              <p className="font-extrabold text-slate-900 dark:text-white">{clientProfile.contactName}</p>
              <p className="text-slate-400">{clientProfile.email}</p>
              <Badge variant="primary" size="sm" className="mt-1">
                <Users className="w-3 h-3 mr-1" /> {contracts.length} Active Contracts
              </Badge>
            </div>
          </div>

          {!editing ? (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  About Organization
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {clientProfile.companyDescription}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
                  <span className="text-slate-500">Corporate Website</span>
                  <a
                    href={clientProfile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-500 font-bold flex items-center gap-1 hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" /> {clientProfile.website}
                  </a>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
                  <span className="text-slate-500">Escrow Policy</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Milestone Protection Enabled</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Company Name"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  required
                />
                <Input
                  label="Primary Contact Name"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  required
                />
                <Input
                  label="Contact Email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
                <Input
                  label="Industry"
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                />
                <Select
                  label="Company Size"
                  value={form.companySize}
                  onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                  options={[
                    { label: '1-10 Employees', value: '1-10 Employees' },
                    { label: '11-50 Employees', value: '11-50 Employees' },
                    { label: '51-200 Employees', value: '51-200 Employees' },
                    { label: '201+ Enterprise', value: '201+ Enterprise' },
                  ]}
                />
                <Input
                  label="Location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>

              <Input
                label="Corporate Website URL"
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Organization Description
                </label>
                <textarea
                  rows={4}
                  value={form.companyDescription}
                  onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
                <Button type="submit" variant="primary">
                  <Save className="w-4 h-4" /> Save Company Profile
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};
