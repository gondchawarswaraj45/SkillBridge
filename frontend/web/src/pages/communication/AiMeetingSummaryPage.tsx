import React, { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Kanban,
  RefreshCw,
  Share2,
  Sparkles,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { triggerTextDownload } from '@/pages/workspace/WorkspaceShell';

export const AiMeetingSummaryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const {
    meetings,
    generateMeetingSummary,
    createTasksFromMeetingSummary,
    sendMessage,
    currentUser,
  } = useApp();
  const toast = useToast();

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : (currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin');

  const meeting = meetings.find((m) => m.id === id) || meetings[0];

  useEffect(() => {
    if (meeting && !meeting.aiSummary) {
      generateMeetingSummary(meeting.id);
    }
  }, [meeting, generateMeetingSummary]);

  if (!meeting) {
    return (
      <DashboardLayout role={role} userName={currentUser.name}>
        <Card className="p-8 text-center">Meeting summary unavailable.</Card>
      </DashboardLayout>
    );
  }

  const ai = meeting.aiSummary;
  const contractId = meeting.contractId || 1;
  const kanbanHref =
    role === 'freelancer'
      ? `/freelancer/projects/${contractId}/kanban`
      : role === 'client'
      ? `/client/projects/${contractId}/kanban`
      : `/workspace/${contractId}/kanban`;

  const handleDownloadSummary = () => {
    if (!ai) return;
    const content = [
      `SKILLBRIDGE AI MEETING SUMMARY`,
      `Meeting: ${meeting.title} (${meeting.id})`,
      `Participant: ${meeting.participantName} | Generated: ${ai.generatedAt}`,
      ``,
      `SUMMARY`,
      ai.summary,
      ``,
      `MAIN DISCUSSION POINTS`,
      ...ai.discussionPoints.map((p) => ` - ${p}`),
      ``,
      `KEY DECISIONS`,
      ...ai.decisions.map((d) => ` - ${d}`),
      ``,
      `ASSIGNED ACTION ITEMS`,
      ...ai.actionItems.map((a) => ` - [${a.priority}] ${a.title} -> ${a.assignee} (Due ${a.deadline})`),
    ].join('\n');
    triggerTextDownload(`SkillBridge_Meeting_Summary_${meeting.id}.txt`, content);
  };

  const handleShareToChat = () => {
    if (!ai) return;
    sendMessage(
      `📋 Shared AI Meeting Summary (${meeting.title}): ${ai.summary} (${ai.actionItems.length} action items logged.)`,
      `Meeting_Summary_${meeting.id}.txt`,
      { attachmentType: 'DOCUMENT', attachmentSize: '18 KB' }
    );
    toast.success('Summary Shared!', 'Posted meeting summary & action items into active Chat.');
  };

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="max-w-5xl mx-auto space-y-6">
        <BackButton />

        <Card className="p-6 sm:p-8 space-y-6 border-t-4 border-t-accent-500">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" size="sm">
                  <Sparkles className="w-3 h-3 mr-1" /> AI Autonomous Meeting Summary
                </Badge>
                {ai && <span className="text-[11px] text-slate-400">Generated {ai.generatedAt}</span>}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {meeting.title}
              </h1>
              <p className="text-xs text-slate-500">
                Participants: {currentUser.name} &amp; {meeting.participantName} · {meeting.projectName || `Contract #${contractId}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={() => generateMeetingSummary(meeting.id)} className="gap-1.5">
                <RefreshCw className="w-3.5 h-3.5" /> Regenerate
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadSummary} className="gap-1.5">
                <Download className="w-3.5 h-3.5" /> Download Summary
              </Button>
              <Button variant="outline" size="sm" onClick={handleShareToChat} className="gap-1.5">
                <Share2 className="w-3.5 h-3.5" /> Share Summary
              </Button>
            </div>
          </div>

          {ai && (
            <>
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Executive Summary
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{ai.summary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Main Discussion Points
                  </h2>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {ai.discussionPoints.map((pt) => (
                      <li
                        key={pt}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Key Decisions Recorded
                  </h2>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {ai.decisions.map((dec) => (
                      <li
                        key={dec}
                        className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{dec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-brand-500" /> Extracted Action Items &amp; Deadlines
                    </h2>
                    <p className="text-xs text-slate-500">
                      Convert AI action items directly into trackable cards on Contract #{contractId}&apos;s Kanban Board.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={ai.tasksCreated}
                      onClick={() => createTasksFromMeetingSummary(meeting.id, contractId)}
                      className="gap-1.5"
                    >
                      <Kanban className="w-4 h-4" />
                      {ai.tasksCreated ? 'Tasks Added to Kanban ✓' : 'Create Tasks'}
                    </Button>
                    <Link to={kanbanHref}>
                      <Button variant="outline" size="sm">Open Kanban Board →</Button>
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ai.actionItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant={item.priority === 'HIGH' ? 'warning' : 'primary'} size="sm">
                          {item.priority} PRIORITY
                        </Badge>
                        <span className="text-slate-400">Due {item.deadline}</span>
                      </div>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">{item.title}</p>
                      <p className="text-slate-500">Assigned to: {item.assignee}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};
