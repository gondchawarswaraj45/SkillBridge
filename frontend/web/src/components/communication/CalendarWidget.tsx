import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Video,
  Briefcase,
  Clock,
  DollarSign,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useApp, CalendarEventItem, CalendarEventType } from '@/context/AppContext';

export type CalendarViewMode = 'DAY' | 'WEEK' | 'MONTH';

const CATEGORY_META: Record<
  CalendarEventType,
  { label: string; badgeVariant: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'; pillClass: string }
> = {
  PROJECT_DEADLINE: {
    label: 'Project Deadline',
    badgeVariant: 'danger',
    pillClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 border-rose-200 dark:border-rose-800',
  },
  MILESTONE_DEADLINE: {
    label: 'Milestone Deadline',
    badgeVariant: 'warning',
    pillClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200 border-amber-200 dark:border-amber-800',
  },
  MEETING: {
    label: 'Meeting',
    badgeVariant: 'primary',
    pillClass: 'bg-brand-100 text-brand-800 dark:bg-brand-950/60 dark:text-brand-200 border-brand-200 dark:border-brand-800',
  },
  TASK_DEADLINE: {
    label: 'Task Deadline',
    badgeVariant: 'secondary',
    pillClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-200 border-purple-200 dark:border-purple-800',
  },
  PAYMENT_DATE: {
    label: 'Payment Date',
    badgeVariant: 'success',
    pillClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800',
  },
};

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CalendarWidget: React.FC = () => {
  const { calendarEvents, contracts, addCalendarEvent, currentUser } = useApp();

  const [viewMode, setViewMode] = useState<CalendarViewMode>('MONTH');
  const [cursorDate, setCursorDate] = useState<Date>(new Date(2026, 11, 16));
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CalendarEventType>('ALL');
  const [isAddOpen, setIsAddOpen] = useState(false);

  // New event form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CalendarEventType>('MILESTONE_DEADLINE');
  const [eventDate, setEventDate] = useState('2026-12-16');
  const [eventTime, setEventTime] = useState('04:00 PM');
  const [contractId, setContractId] = useState<number>(contracts[0]?.id ?? 1);
  const [description, setDescription] = useState('');
  const [amountLabel, setAmountLabel] = useState('');

  const visibleEvents = useMemo(
    () =>
      calendarEvents.filter((ev) => selectedCategory === 'ALL' || ev.category === selectedCategory),
    [calendarEvents, selectedCategory]
  );

  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = first.getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ date: Date; iso: string; inMonth: boolean }> = [];
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const d = new Date(year, month, -i);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
    }
    for (let dNum = 1; dNum <= totalDays; dNum += 1) {
      const d = new Date(year, month, dNum);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const nextIndex = cells.length - (startOffset + totalDays) + 1;
      const d = new Date(year, month + 1, nextIndex);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
    }
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const start = new Date(cursorDate);
    start.setDate(cursorDate.getDate() - cursorDate.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return { date: d, iso: toIsoDate(d) };
    });
  }, [cursorDate]);

  const selectedDayIso = toIsoDate(cursorDate);

  const stepCalendar = (dir: -1 | 1) => {
    const next = new Date(cursorDate);
    if (viewMode === 'DAY') next.setDate(next.getDate() + dir);
    else if (viewMode === 'WEEK') next.setDate(next.getDate() + dir * 7);
    else next.setMonth(next.getMonth() + dir);
    setCursorDate(next);
  };

  const handleOpenAddForDate = (iso: string) => {
    setEventDate(iso);
    setIsAddOpen(true);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const contract = contracts.find((c) => c.id === contractId);
    addCalendarEvent({
      title: title.trim(),
      category,
      date: eventDate,
      time: eventTime.trim() || '12:00 PM',
      contractId,
      projectTitle: contract?.title ?? 'SkillBridge Project',
      description: description.trim() || 'Scheduled project milestone & collaboration event.',
      locationOrLink: `/workspace/${contractId}`,
      amountLabel: amountLabel.trim() || undefined,
    });
    setTitle('');
    setDescription('');
    setAmountLabel('');
    setIsAddOpen(false);
  };

  const projectsLink =
    currentUser.role === 'CLIENT' ? '/client/projects' : '/freelancer/projects';

  const eventsForIso = (iso: string): CalendarEventItem[] =>
    visibleEvents.filter((ev) => ev.date === iso);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <Card className="p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1">
            {(['DAY', 'WEEK', 'MONTH'] as CalendarViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                  viewMode === mode
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mode.charAt(0) + mode.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="outline" onClick={() => stepCalendar(-1)} aria-label="Previous">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCursorDate(new Date(2026, 11, 16))}
            >
              Today
            </Button>
            <Button size="sm" variant="outline" onClick={() => stepCalendar(1)} aria-label="Next">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white ml-1">
            {viewMode === 'DAY'
              ? cursorDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })
              : cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="primary" onClick={() => handleOpenAddForDate(selectedDayIso)}>
            <Plus className="w-3.5 h-3.5" /> Add Event
          </Button>
          <Link to="/meetings/schedule">
            <Button size="sm" variant="outline">
              <Video className="w-3.5 h-3.5" /> Schedule Meeting
            </Button>
          </Link>
          <Link to={projectsLink}>
            <Button size="sm" variant="outline">
              <Briefcase className="w-3.5 h-3.5" /> View Project
            </Button>
          </Link>
        </div>
      </Card>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={selectedCategory === 'ALL' ? 'primary' : 'outline'}
          onClick={() => setSelectedCategory('ALL')}
        >
          All Events ({calendarEvents.length})
        </Button>
        {(Object.keys(CATEGORY_META) as CalendarEventType[]).map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={selectedCategory === cat ? 'primary' : 'outline'}
            onClick={() => setSelectedCategory(cat)}
          >
            {CATEGORY_META[cat].label}
          </Button>
        ))}
      </div>

      {/* Month View Grid */}
      {viewMode === 'MONTH' && (
        <Card className="p-4 overflow-x-auto">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {monthDays.map((cell) => {
                const dayEvents = eventsForIso(cell.iso);
                const isToday = cell.iso === '2026-12-16';
                return (
                  <div
                    key={cell.iso}
                    onClick={() => setCursorDate(cell.date)}
                    className={`min-h-[112px] p-2 rounded-xl border transition-colors cursor-pointer flex flex-col gap-1.5 ${
                      isToday
                        ? 'border-brand-500 bg-brand-50/40 dark:bg-brand-950/20'
                        : cell.inMonth
                        ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        : 'border-slate-100 dark:border-slate-800/50 bg-slate-50/60 dark:bg-slate-950/40 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-extrabold ${
                          isToday
                            ? 'text-brand-600 dark:text-brand-400'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {cell.date.getDate()}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="text-[10px] font-bold text-slate-400">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map((ev) => (
                        <Link
                          key={ev.id}
                          to={`/calendar/events/${ev.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className={`block px-2 py-1 rounded-lg border text-[10px] font-bold truncate hover:opacity-85 ${CATEGORY_META[ev.category].pillClass}`}
                        >
                          {ev.time.split(' ')[0]} · {ev.title}
                        </Link>
                      ))}
                      {dayEvents.length > 3 && (
                        <span className="block text-[10px] font-bold text-slate-400 px-1">
                          +{dayEvents.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Week View */}
      {viewMode === 'WEEK' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const list = eventsForIso(day.iso);
            const isToday = day.iso === '2026-12-16';
            return (
              <Card
                key={day.iso}
                className={`p-3.5 space-y-3 ${
                  isToday ? 'border-brand-500 ring-1 ring-brand-500/30' : ''
                }`}
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                  <p className="text-[11px] font-bold uppercase text-slate-400">
                    {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>

                {list.length === 0 ? (
                  <p className="text-[11px] text-slate-400">No deadlines</p>
                ) : (
                  <div className="space-y-2">
                    {list.map((ev) => (
                      <Link
                        key={ev.id}
                        to={`/calendar/events/${ev.id}`}
                        className={`block p-2 rounded-xl border text-[11px] font-bold space-y-1 ${CATEGORY_META[ev.category].pillClass}`}
                      >
                        <p className="truncate">{ev.title}</p>
                        <p className="text-[10px] opacity-80">{ev.time}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Day View */}
      {viewMode === 'DAY' && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-brand-500" /> Agenda for {selectedDayIso}
            </h3>
            <Button size="sm" variant="outline" onClick={() => handleOpenAddForDate(selectedDayIso)}>
              <Plus className="w-3.5 h-3.5" /> Add to This Day
            </Button>
          </div>

          {eventsForIso(selectedDayIso).length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
              No events scheduled on {selectedDayIso}. Use &ldquo;Add Event&rdquo; or switch dates.
            </p>
          ) : (
            <div className="space-y-3">
              {eventsForIso(selectedDayIso).map((ev) => (
                <div
                  key={ev.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={CATEGORY_META[ev.category].badgeVariant} size="sm">
                        {CATEGORY_META[ev.category].label}
                      </Badge>
                      <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {ev.time}
                      </span>
                      {ev.amountLabel && (
                        <Badge variant="success" size="sm">
                          <DollarSign className="w-3 h-3 mr-0.5" /> {ev.amountLabel}
                        </Badge>
                      )}
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{ev.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ev.description}</p>
                  </div>
                  <Link to={`/calendar/events/${ev.id}`} className="shrink-0">
                    <Button size="sm" variant="outline">Event Details</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Add Event Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Calendar Event"
        description="Add a project deadline, milestone due date, payment reminder, or meeting."
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Event Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Milestone #3 Escrow Review"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CalendarEventType)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                {(Object.keys(CATEGORY_META) as CalendarEventType[]).map((k) => (
                  <option key={k} value={k}>
                    {CATEGORY_META[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Related Contract
              </label>
              <select
                value={contractId}
                onChange={(e) => setContractId(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                {contracts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Time
              </label>
              <input
                type="text"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                placeholder="04:00 PM"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {(category === 'PAYMENT_DATE' || category === 'MILESTONE_DEADLINE') && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Amount Label (Optional)
              </label>
              <input
                type="text"
                value={amountLabel}
                onChange={(e) => setAmountLabel(e.target.value)}
                placeholder="e.g. $1,500"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Notes
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Checklist items or deliverable expectations..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Event
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
