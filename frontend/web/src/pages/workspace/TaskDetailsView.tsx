import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Calendar,
  FileText,
  Layers,
  MessageSquare,
  Paperclip,
  Send,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { WorkspaceShell, triggerTextDownload, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';
import { useApp, TaskItem } from '@/context/AppContext';

const COLUMN_OPTIONS = [
  { id: 'TODO', label: 'To Do' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'IN_REVIEW', label: 'Review' },
  { id: 'COMPLETED', label: 'Completed' },
];

export const TaskDetailsView: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const { tasks, moveTask, addTaskComment, addTaskAttachment } = useApp();
  const { contract, basePath } = useWorkspaceScope();

  let foundCol = 'TODO';
  let foundTask: TaskItem | undefined;

  for (const colKey of Object.keys(tasks)) {
    const match = tasks[colKey].find((t) => t.id === taskId);
    if (match) {
      foundCol = colKey;
      foundTask = match;
      break;
    }
  }

  if (!foundTask) {
    foundCol = 'IN_PROGRESS';
    foundTask = Object.values(tasks).flat()[0];
  }

  const [commentText, setCommentText] = useState('');

  if (!foundTask) {
    return (
      <WorkspaceShell activeSection="kanban">
        <Card className="p-8 text-center space-y-3">
          <p className="font-bold text-slate-500">Task not found.</p>
          <Link to={`${basePath}/kanban`}>
            <Button size="sm">Return to Kanban Board</Button>
          </Link>
        </Card>
      </WorkspaceShell>
    );
  }

  const priorityVariant =
    foundTask.priority === 'CRITICAL'
      ? 'danger'
      : foundTask.priority === 'HIGH'
      ? 'warning'
      : foundTask.priority === 'MEDIUM'
      ? 'primary'
      : 'neutral';

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !foundTask) return;
    addTaskComment(foundTask.id, commentText);
    setCommentText('');
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !foundTask) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const size = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    addTaskAttachment(foundTask.id, file.name, size);
    e.target.value = '';
  };

  return (
    <WorkspaceShell activeSection="kanban">
      <div className="space-y-4">
        <Link
          to={`${basePath}/kanban`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-500 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Kanban Board
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold">
                    {foundTask.id}
                  </span>
                  <Badge variant={priorityVariant} size="sm">{foundTask.priority}</Badge>
                  <Badge variant="outline" size="sm">
                    <Layers className="w-3 h-3 mr-1" /> {foundTask.milestone}
                  </Badge>
                </div>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" /> Due {foundTask.dueDate}
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  {foundTask.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                  {foundTask.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-brand-500" /> Attachments (
                    {foundTask.attachments?.length ?? foundTask.filesCount})
                  </h3>
                  <label className="cursor-pointer">
                    <input type="file" className="hidden" onChange={handleFileAttach} />
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                      <Upload className="w-3.5 h-3.5" /> Attach File
                    </span>
                  </label>
                </div>

                {(foundTask.attachments || []).length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No files attached to this task card yet. Use Attach File to upload screenshots or specs.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {foundTask.attachments?.map((att) => (
                      <div
                        key={att.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                      >
                        <div className="min-w-0 pr-2 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-brand-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">{att.name}</p>
                            <p className="text-[11px] text-slate-400">{att.size}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            triggerTextDownload(att.name, `SkillBridge attachment placeholder for ${att.name}`)
                          }
                          className="text-brand-500 font-bold hover:underline shrink-0"
                        >
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-brand-500" /> Task Comments (
                {foundTask.comments?.length ?? foundTask.commentsCount})
              </h3>

              <div className="space-y-3">
                {(foundTask.comments || []).length === 0 ? (
                  <p className="text-xs text-slate-500">Start a discussion thread on this task below.</p>
                ) : (
                  foundTask.comments?.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {c.author} <span className="text-brand-500 text-[11px]">({c.role})</span>
                        </span>
                        <span className="text-[11px] text-slate-400">{c.timestamp}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{c.text}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handlePostComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment or technical note..."
                  className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <Button type="submit" variant="primary" size="sm" className="gap-1.5">
                  <Send className="w-3.5 h-3.5" /> Comment
                </Button>
              </form>
            </Card>
          </div>

          <div className="space-y-5">
            <Card className="p-6 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                Task Metadata
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Board Column Status</label>
                <select
                  value={foundCol}
                  onChange={(e) => moveTask(foundTask.id, e.target.value, contract.id)}
                  className="w-full px-3 py-2.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {COLUMN_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Assignee</span>
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <Avatar name={foundTask.assignee} size="sm" />
                    <span>{foundTask.assignee}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Due Date</span>
                  <span className="font-bold text-slate-900 dark:text-white">{foundTask.dueDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Milestone</span>
                  <span className="font-bold text-brand-500">{foundTask.milestone}</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-brand-500" /> Task Activity History
              </h3>
              {(foundTask.activity || []).length === 0 ? (
                <p className="text-xs text-slate-500">Task initialized on contract board.</p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {foundTask.activity?.map((act) => (
                    <div
                      key={act.id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                    >
                      <p className="font-bold text-slate-900 dark:text-white">{act.action}</p>
                      <p className="text-[11px] text-slate-400">
                        {act.actor} · {act.time}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
};
