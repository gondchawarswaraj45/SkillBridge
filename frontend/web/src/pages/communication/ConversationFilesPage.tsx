import React, { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Download, FileText, FolderOpen, Image as ImageIcon, Mic, MessageSquare, Upload } from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp, ChatMessage } from '@/context/AppContext';
import { triggerTextDownload } from '@/pages/workspace/WorkspaceShell';
import { cn } from '@/utils/cn';

const TYPE_FILTERS = ['ALL', 'DOCUMENT', 'IMAGE', 'VOICE', 'FILE'] as const;

export const ConversationFilesPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const location = useLocation();
  const { chatThreads, activeThreadId, setActiveThreadId, messages, sendMessage, currentUser } = useApp();

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : (currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin');

  const messagesBase = location.pathname.startsWith('/freelancer')
    ? '/freelancer/messages'
    : location.pathname.startsWith('/client')
    ? '/client/messages'
    : '/messages';

  const thread =
    chatThreads.find((t) => t.id === (conversationId || activeThreadId)) || chatThreads[0];
  const [filter, setFilter] = useState<(typeof TYPE_FILTERS)[number]>('ALL');

  const sharedAttachments = useMemo(() => {
    return messages.filter((m) => {
      if (m.threadId !== thread.id || !m.attachmentName) return false;
      const type = m.attachmentType || 'FILE';
      return filter === 'ALL' || type === filter;
    });
  }, [messages, thread.id, filter]);

  const handleUploadNew = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setActiveThreadId(thread.id);
    const type: ChatMessage['attachmentType'] = file.type.startsWith('image/') ? 'IMAGE' : 'DOCUMENT';
    sendMessage(`Shared attachment: ${file.name}`, file.name, {
      attachmentType: type,
      attachmentSize: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    });
    e.target.value = '';
  };

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BackButton />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderOpen className="w-6 h-6 text-brand-500" /> Shared Conversation Files
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              All documents, images, deliverables, and voice clips shared with {thread.participantName} ({thread.company}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link to={`${messagesBase}/${thread.id}`}>
              <Button variant="outline" size="sm" className="gap-1.5">
                <MessageSquare className="w-4 h-4" /> Back to Chat
              </Button>
            </Link>
            <label className="cursor-pointer">
              <input type="file" onChange={handleUploadNew} className="hidden" />
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-soft-sm">
                <Upload className="w-4 h-4" /> Upload to Thread
              </span>
            </label>
          </div>
        </div>

        <Card className="p-3.5 flex flex-wrap gap-1.5">
          {TYPE_FILTERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors',
                filter === t
                  ? 'bg-brand-500 text-white shadow-soft-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              )}
            >
              {t === 'ALL' ? 'All Shared Assets' : t}
            </button>
          ))}
        </Card>

        {sharedAttachments.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="w-6 h-6" />}
            title="No shared files match this filter"
            description="Attachments shared inside the conversation appear automatically here."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sharedAttachments.map((item) => {
              const type = item.attachmentType || 'FILE';
              return (
                <Card key={item.id} className="p-5 flex flex-col justify-between space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-500 flex items-center justify-center shrink-0">
                      {type === 'IMAGE' ? (
                        <ImageIcon className="w-5 h-5" />
                      ) : type === 'VOICE' ? (
                        <Mic className="w-5 h-5" />
                      ) : (
                        <FileText className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {item.attachmentName}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {item.attachmentSize || '340 KB'} · Shared {item.timestamp}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" size="sm">{type}</Badge>
                        <span className="text-[11px] text-slate-400 truncate">by {item.senderName}</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      triggerTextDownload(
                        item.attachmentName || 'shared-file.txt',
                        `SkillBridge Shared Chat Asset\nSender: ${item.senderName}\nTimestamp: ${item.timestamp}\nMessage: ${item.content}`
                      )
                    }
                    className="w-full gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Asset
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
