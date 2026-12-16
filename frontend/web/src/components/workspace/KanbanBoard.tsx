import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Edit3,
  FileText,
  MessageSquare,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Avatar } from '@/components/ui/Avatar';
import { useApp, TaskItem } from '@/context/AppContext';
import { cn } from '@/utils/cn';
import type { TaskPriority } from '@skillbridge/shared';

const COLUMNS = [
  { id: 'TODO', title: 'To Do', color: 'border-t-slate-400', next: 'IN_PROGRESS', prev: null },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'border-t-brand-500', next: 'IN_REVIEW', prev: 'TODO' },
  { id: 'IN_REVIEW', title: 'Review', color: 'border-t-amber-500', next: 'COMPLETED', prev: 'IN_PROGRESS' },
  { id: 'COMPLETED', title: 'Completed', color: 'border-t-emerald-500', next: null, prev: 'IN_REVIEW' },
] as const;

interface KanbanBoardProps {
  contractId: number;
  taskBasePath: string;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ contractId, taskBasePath }) => {
  const { tasks, milestones, moveTask, addTask, updateTask, deleteTask, currentUser } = useApp();

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TaskPriority>('ALL');

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('MEDIUM');
  const [taskCol, setTaskCol] = useState<string>('TODO');
  const [taskAssignee, setTaskAssignee] = useState(currentUser.name);
  const [taskDueDate, setTaskDueDate] = useState('Nov 18, 2026');
  const [taskMilestone, setTaskMilestone] = useState('Milestone 2');

  const [pendingDelete, setPendingDelete] = useState<{ col: string; task: TaskItem } | null>(null);

  const contractMilestones = useMemo(() => {
    const filtered = milestones.filter((m) => (m.contractId ?? 1) === contractId);
    return filtered.length > 0 ? filtered : milestones.filter((m) => (m.contractId ?? 1) === 1);
  }, [milestones, contractId]);

  const openCreateModal = (defaultCol = 'TODO') => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskDesc('');
    setTaskPriority('MEDIUM');
    setTaskCol(defaultCol);
    setTaskAssignee(currentUser.name);
    setTaskDueDate('Nov 20, 2026');
    setTaskMilestone(`Milestone ${contractMilestones[0]?.num || 1}`);
    setTaskModalOpen(true);
  };

  const openEditModal = (task: TaskItem, colId: string) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description);
    setTaskPriority(task.priority);
    setTaskCol(colId);
    setTaskAssignee(task.assignee);
    setTaskDueDate(task.dueDate);
    setTaskMilestone(task.milestone);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    if (editingTask) {
      updateTask(editingTask.id, {
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        priority: taskPriority,
        assignee: taskAssignee.trim() || currentUser.name,
        dueDate: taskDueDate,
        milestone: taskMilestone,
      });
    } else {
      addTask(taskCol, {
        contractId,
        title: taskTitle.trim(),
        description: taskDesc.trim() || 'Execution task tracked inside project workspace.',
        priority: taskPriority,
        assignee: taskAssignee.trim() || currentUser.name,
        dueDate: taskDueDate,
        milestone: taskMilestone,
      });
    }
    setTaskModalOpen(false);
  };

  const priorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'CRITICAL':
        return <Badge variant="danger" size="sm">Critical</Badge>;
      case 'HIGH':
        return <Badge variant="warning" size="sm">High</Badge>;
      case 'MEDIUM':
        return <Badge variant="primary" size="sm">Medium</Badge>;
      default:
        return <Badge variant="neutral" size="sm">Low</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="w-full sm:w-64">
            <Input
              placeholder="Search tasks by title or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={cn(
                  'px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors',
                  priorityFilter === p
                    ? 'bg-brand-500 text-white shadow-soft-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                )}
              >
                {p === 'ALL' ? 'All Priorities' : p}
              </button>
            ))}
          </div>
        </div>

        <Button variant="primary" size="sm" onClick={() => openCreateModal('TODO')} className="gap-1.5 shrink-0">
          <Plus className="w-4 h-4" /> Create Task
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col) => {
          const columnTasks = (tasks[col.id] || []).filter((t) => {
            const belongsHere = !t.contractId || t.contractId === contractId;
            if (!belongsHere) return false;
            const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
              !q ||
              t.title.toLowerCase().includes(q) ||
              t.id.toLowerCase().includes(q) ||
              t.description.toLowerCase().includes(q);
            return matchesPriority && matchesSearch;
          });

          return (
            <div
              key={col.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedTaskId) {
                  moveTask(draggedTaskId, col.id, contractId);
                  setDraggedTaskId(null);
                }
              }}
              className={cn(
                'rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 border-t-4 p-3.5 space-y-3 min-h-[380px]',
                col.color
              )}
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{col.title}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {columnTasks.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateModal(col.id)}
                  className="p-1 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                  title={`Add task to ${col.title}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {columnTasks.map((task) => (
                  <Card
                    key={task.id}
                    draggable
                    onDragStart={() => setDraggedTaskId(task.id)}
                    className="p-4 space-y-2.5 cursor-grab active:cursor-grabbing hover:border-brand-400 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-slate-400">{task.id}</span>
                      {priorityBadge(task.priority)}
                    </div>

                    <Link
                      to={`${taskBasePath}/${task.id}`}
                      className="block text-sm font-extrabold text-slate-900 dark:text-white hover:text-brand-500 leading-snug"
                    >
                      {task.title}
                    </Link>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {task.description}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold">
                        {task.milestone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-amber-500" /> {task.dueDate}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar name={task.assignee} size="sm" />
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[95px]">
                          {task.assignee}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-0.5">
                          <MessageSquare className="w-3 h-3" /> {task.commentsCount}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <FileText className="w-3 h-3" /> {task.filesCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditModal(task, col.id)}
                          className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand-500"
                          title="Edit task"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete({ col: col.id, task })}
                          className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-500"
                          title="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {col.prev ? (
                        <button
                          type="button"
                          onClick={() => moveTask(task.id, col.prev!, contractId)}
                          className="text-[11px] font-bold text-slate-500 hover:text-brand-500 flex items-center gap-1"
                        >
                          <ArrowLeft className="w-3 h-3" /> Move Left
                        </button>
                      ) : (
                        <span />
                      )}
                      {col.next ? (
                        <button
                          type="button"
                          onClick={() => moveTask(task.id, col.next!, contractId)}
                          className="text-[11px] font-bold text-brand-500 hover:text-brand-600 flex items-center gap-1 ml-auto"
                        >
                          Advance <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : null}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={editingTask ? `Edit Task ${editingTask.id}` : 'Create Workspace Task'}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <Input
            label="Task Title"
            placeholder="e.g., Integrate Stripe webhook signature verification"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            required
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              placeholder="Outline technical acceptance criteria..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Priority
              </label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Linked Milestone
              </label>
              <select
                value={taskMilestone}
                onChange={(e) => setTaskMilestone(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              >
                {contractMilestones.map((m) => (
                  <option key={m.num} value={`Milestone ${m.num}`}>
                    Milestone {m.num}: {m.title.slice(0, 26)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Assignee"
              value={taskAssignee}
              onChange={(e) => setTaskAssignee(e.target.value)}
            />
            <Input
              label="Due Date"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete Kanban Task?"
        description={
          pendingDelete
            ? `Are you sure you want to remove "${pendingDelete.task.title}" from the project board?`
            : ''
        }
        confirmLabel="Delete Task"
        onConfirm={() => {
          if (pendingDelete) {
            deleteTask(pendingDelete.col, pendingDelete.task.id, contractId);
            setPendingDelete(null);
          }
        }}
      />
    </div>
  );
};
