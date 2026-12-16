import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Users,
  Search,
  ShieldCheck,
  Trash2,
  Eye,
  Edit3,
  Ban,
  CheckCircle2,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Avatar } from '@/components/ui/Avatar';
import { useApp, ManagedUser } from '@/context/AppContext';
import { usePlatform } from '@/context/PlatformContext';

export const AdminUsersPage: React.FC = () => {
  const location = useLocation();
  const {
    currentUser,
    usersList,
    updateManagedUser,
    setManagedUserStatus,
    deleteManagedUser,
    verifyUserAccount,
  } = useApp();
  const { addAuditLog } = usePlatform();

  const fixedRole: 'ALL' | 'FREELANCER' | 'CLIENT' = location.pathname.includes('/freelancers')
    ? 'FREELANCER'
    : location.pathname.includes('/clients')
    ? 'CLIENT'
    : 'ALL';

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'FREELANCER' | 'CLIENT'>(fixedRole);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION'>('ALL');
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<ManagedUser | null>(null);

  const effectiveRole = fixedRole !== 'ALL' ? fixedRole : roleFilter;

  const filtered = useMemo(
    () =>
      usersList.filter((u) => {
        const q = search.toLowerCase();
        const matchesSearch =
          u.id.toLowerCase().includes(q) ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.location.toLowerCase().includes(q);
        const matchesRole = effectiveRole === 'ALL' || u.role === effectiveRole;
        const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
        return matchesSearch && matchesRole && matchesStatus;
      }),
    [usersList, search, effectiveRole, statusFilter]
  );

  const openEdit = (u: ManagedUser) => {
    setEditingUser(u);
    setEditName(u.name);
    setEditLocation(u.location);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    updateManagedUser(editingUser.id, {
      name: editName.trim() || editingUser.name,
      location: editLocation.trim() || editingUser.location,
    });
    addAuditLog(
      currentUser.name,
      'USER_UPDATED',
      editingUser.id,
      `Updated user metadata (${editName.trim()}, ${editLocation.trim()}).`
    );
    setEditingUser(null);
  };

  const handleStatusToggle = (u: ManagedUser) => {
    const nextStatus = u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    setManagedUserStatus(
      u.id,
      nextStatus,
      nextStatus === 'SUSPENDED' ? 'Suspended during Admin directory review.' : undefined,
      nextStatus === 'SUSPENDED' ? 'Dec 31, 2026' : undefined
    );
    addAuditLog(
      currentUser.name,
      nextStatus === 'SUSPENDED' ? 'USER_SUSPENDED' : 'USER_ACTIVATED',
      u.id,
      `${u.name} transitioned to ${nextStatus}.`
    );
  };

  const handleVerify = (u: ManagedUser) => {
    verifyUserAccount(u.id);
    addAuditLog(currentUser.name, 'USER_VERIFIED', u.id, `Granted verified badge to ${u.name}.`);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteUser) return;
    deleteManagedUser(confirmDeleteUser.id);
    addAuditLog(
      currentUser.name,
      'USER_DELETED',
      confirmDeleteUser.id,
      `Removed ${confirmDeleteUser.name} (${confirmDeleteUser.email}).`
    );
    setConfirmDeleteUser(null);
  };

  const heading =
    fixedRole === 'FREELANCER'
      ? 'Freelancer Account Management'
      : fixedRole === 'CLIENT'
      ? 'Client Account Management'
      : 'All Users Directory';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <BackButton />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-brand-500" /> {heading}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect user identities, edit records, verify badges, or suspend non-compliant accounts.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin/verifications">
              <Button size="sm" variant="outline">Verification Queue</Button>
            </Link>
            <Link to="/admin/suspended-users">
              <Button size="sm" variant="danger">Suspended Users</Button>
            </Link>
          </div>
        </div>

        <Card className="p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search ID, name, email, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {fixedRole === 'ALL' && (
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'ALL' | 'FREELANCER' | 'CLIENT')}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                <option value="ALL">All Roles</option>
                <option value="FREELANCER">Freelancers</option>
                <option value="CLIENT">Clients</option>
              </select>
            )}
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION')
              }
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="PENDING_VERIFICATION">Pending Verification</option>
            </select>
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-4">User ID</th>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Verification</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4 font-mono font-bold text-slate-400">{u.id}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} size="sm" status={u.status === 'ACTIVE' ? 'online' : 'busy'} />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                            {u.name}
                            {u.verified && <ShieldCheck className="w-3.5 h-3.5 text-brand-500" />}
                          </p>
                          <p className="text-[11px] text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={u.role === 'FREELANCER' ? 'primary' : 'secondary'} size="sm">
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-500">{u.joinedAt}</td>
                    <td className="px-5 py-4">
                      <Badge variant={u.verified ? 'success' : 'warning'} size="sm">
                        {u.verified ? 'VERIFIED' : 'UNVERIFIED'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={u.status === 'ACTIVE' ? 'success' : u.status === 'SUSPENDED' ? 'danger' : 'warning'}
                        size="sm"
                      >
                        {u.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link to={`/admin/users/${u.id}`}>
                          <Button size="sm" variant="outline" title="View User Details">
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <Button size="sm" variant="outline" onClick={() => openEdit(u)} title="Edit">
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                        {!u.verified && (
                          <Button size="sm" variant="success" onClick={() => handleVerify(u)}>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant={u.status === 'SUSPENDED' ? 'success' : 'danger'}
                          onClick={() => handleStatusToggle(u)}
                        >
                          {u.status === 'SUSPENDED' ? 'Activate' : <Ban className="w-3.5 h-3.5" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setConfirmDeleteUser(u)}
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Edit Modal */}
      {editingUser && (
        <Modal
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          title={`Edit User: ${editingUser.id}`}
        >
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Location</label>
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingUser(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Metadata</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {confirmDeleteUser && (
        <Modal
          isOpen={!!confirmDeleteUser}
          onClose={() => setConfirmDeleteUser(null)}
          title="Confirm Account Deletion"
          description={`Remove ${confirmDeleteUser.name} (${confirmDeleteUser.id}) permanently from the user directory?`}
        >
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setConfirmDeleteUser(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleConfirmDelete}>Confirm Delete</Button>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
};
