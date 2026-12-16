import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calendar, Clock, Edit3, Trash2, ExternalLink, DollarSign } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, calendarEvents, updateCalendarEvent, deleteCalendarEvent } = useApp();

  const eventItem = calendarEvents.find((ev) => ev.id === id);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(eventItem?.title || '');
  const [editDate, setEditDate] = useState(eventItem?.date || '');
  const [editTime, setEditTime] = useState(eventItem?.time || '');
  const [editDescription, setEditDescription] = useState(eventItem?.description || '');

  const role: 'freelancer' | 'client' | 'admin' =
    currentUser.role === 'ADMIN'
      ? 'admin'
      : currentUser.role === 'CLIENT'
      ? 'client'
      : 'freelancer';

  const openEditModal = () => {
    if (!eventItem) return;
    setEditTitle(eventItem.title);
    setEditDate(eventItem.date);
    setEditTime(eventItem.time);
    setEditDescription(eventItem.description);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventItem) return;
    updateCalendarEvent(eventItem.id, {
      title: editTitle.trim() || eventItem.title,
      date: editDate || eventItem.date,
      time: editTime.trim() || eventItem.time,
      description: editDescription.trim() || eventItem.description,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (!eventItem) return;
    deleteCalendarEvent(eventItem.id);
    navigate('/calendar');
  };

  if (!eventItem) {
    return (
      <DashboardLayout role={role}>
        <div className="space-y-4">
          <BackButton />
          <EmptyState
            title="Calendar Event Not Found"
            description="This event may have been deleted or rescheduled."
            actionLabel="Back to Calendar"
            onAction={() => navigate('/calendar')}
          />
        </div>
      </DashboardLayout>
    );
  }

  const relatedUrl =
    eventItem.locationOrLink ||
    (eventItem.contractId ? `/workspace/${eventItem.contractId}` : '/calendar');

  return (
    <DashboardLayout role={role}>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-2">
          <BackButton />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" size="sm">
              {eventItem.category.replace(/_/g, ' ')}
            </Badge>
            <span className="font-mono text-xs text-slate-400">{eventItem.id}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {eventItem.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Linked Project: {eventItem.projectTitle}
          </p>
        </div>

        <Card className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-4 h-4 text-brand-500" />
              <div>
                <p className="text-slate-400">Scheduled Date</p>
                <p className="font-extrabold text-slate-900 dark:text-white">{eventItem.date}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Clock className="w-4 h-4 text-brand-500" />
              <div>
                <p className="text-slate-400">Time</p>
                <p className="font-extrabold text-slate-900 dark:text-white">{eventItem.time}</p>
              </div>
            </div>
            {eventItem.amountLabel && (
              <div className="flex items-center gap-2 text-xs">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <div>
                  <p className="text-slate-400">Escrow / Payout</p>
                  <p className="font-extrabold text-emerald-600 dark:text-emerald-400">
                    {eventItem.amountLabel}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Event Notes &amp; Scope
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {eventItem.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={openEditModal}>
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </Button>
            <Link to={relatedUrl}>
              <Button variant="primary" size="sm">
                Open Related Project <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Calendar Event"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Title
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Time
              </label>
              <input
                type="text"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
