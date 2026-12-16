import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CheckCheck,
  FileText,
  Flag,
  FolderOpen,
  Image as ImageIcon,
  Mic,
  MicOff,
  Paperclip,
  Reply,
  Search,
  Send,
  Trash2,
  User,
  Video,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useApp, ChatMessage } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/utils/cn';

const REACTIONS = ['👍', '❤️', '🎉', '🚀'] as const;

interface ChatInterfaceProps {
  initialConversationId?: string;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ initialConversationId }) => {
  const {
    chatThreads,
    activeThreadId,
    setActiveThreadId,
    markThreadRead,
    messages,
    sendMessage,
    toggleMessageReaction,
    deleteMessage,
    currentUser,
  } = useApp();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const isFreelancer = location.pathname.startsWith('/freelancer');
  const isClient = location.pathname.startsWith('/client');
  const messagesBase = isFreelancer
    ? '/freelancer/messages'
    : isClient
    ? '/client/messages'
    : '/messages';
  const meetingsBase = isFreelancer
    ? '/freelancer/meetings'
    : isClient
    ? '/client/meetings'
    : '/meetings';

  useEffect(() => {
    if (initialConversationId && chatThreads.some((t) => t.id === initialConversationId)) {
      setActiveThreadId(initialConversationId);
      markThreadRead(initialConversationId);
    }
  }, [initialConversationId, chatThreads, setActiveThreadId, markThreadRead]);

  const activeThread = chatThreads.find((t) => t.id === activeThreadId) || chatThreads[0];
  const [threadSearch, setThreadSearch] = useState('');
  const [msgSearchOpen, setMsgSearchOpen] = useState(false);
  const [msgSearch, setMsgSearch] = useState('');
  const [inputText, setInputText] = useState('');
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Off-platform solicitation or unprofessional behavior');

  const endRef = useRef<HTMLDivElement>(null);

  const threadMessages = messages.filter((m) => {
    if (m.threadId !== activeThread.id) return false;
    const q = msgSearch.trim().toLowerCase();
    return !q || m.content.toLowerCase().includes(q) || (m.attachmentName || '').toLowerCase().includes(q);
  });

  const filteredThreads = chatThreads.filter((t) => {
    const q = threadSearch.trim().toLowerCase();
    return (
      !q ||
      t.participantName.toLowerCase().includes(q) ||
      t.company.toLowerCase().includes(q) ||
      t.contractRef.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length, activeThread.id]);

  const handleSelectThread = (id: string) => {
    setActiveThreadId(id);
    markThreadRead(id);
    navigate(`${messagesBase}/${id}`);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText, undefined, {
      replyTo: replyingTo
        ? { id: replyingTo.id, senderName: replyingTo.senderName, content: replyingTo.content }
        : undefined,
    });
    setInputText('');
    setReplyingTo(null);
  };

  const handleAttach = (
    e: React.ChangeEvent<HTMLInputElement>,
    attachmentType: ChatMessage['attachmentType']
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const size = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    sendMessage(inputText || `Shared ${attachmentType?.toLowerCase()}: ${file.name}`, file.name, {
      attachmentType,
      attachmentSize: size,
    });
    setInputText('');
    e.target.value = '';
  };

  const handleVoiceToggle = () => {
    if (!recordingVoice) {
      setRecordingVoice(true);
      toast.info('Voice Recorder Active', 'Recording voice note. Click again to attach & send.');
    } else {
      setRecordingVoice(false);
      sendMessage('Voice note shared (0:14)', `VoiceNote_${Date.now().toString().slice(-4)}.webm`, {
        attachmentType: 'VOICE',
        attachmentSize: '185 KB',
      });
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReportModalOpen(false);
    toast.success(
      'Safety Report Submitted',
      `Flagged conversation with ${activeThread.participantName} for Trust & Safety review.`
    );
  };

  const projectHref = isFreelancer
    ? `/freelancer/projects/${activeThread.contractId || 1}`
    : isClient
    ? `/client/projects/${activeThread.contractId || 1}/workspace`
    : `/workspace/${activeThread.contractId || 1}`;

  const profileHref = isClient
    ? `/client/freelancers/${activeThread.participantId || '101'}`
    : `/freelancers/${activeThread.participantId || '101'}`;

  return (
    <>
      <div className="h-[calc(100vh-140px)] min-h-[540px] flex flex-col md:flex-row rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft-lg">
        {/* Left Conversation List */}
        <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0 max-h-64 md:max-h-none">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                Messages ({chatThreads.length})
              </h2>
              <Badge variant="primary" size="sm">{currentUser.role}</Badge>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredThreads.map((thread) => {
              const isSelected = thread.id === activeThread.id;
              const lastMsg = [...messages].reverse().find((m) => m.threadId === thread.id);
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => handleSelectThread(thread.id)}
                  className={cn(
                    'w-full text-left p-4 flex items-start gap-3 transition-colors',
                    isSelected
                      ? 'bg-brand-50/70 dark:bg-brand-950/40 border-l-4 border-brand-500'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  )}
                >
                  <Avatar name={thread.participantName} size="md" status={thread.status} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {thread.participantName}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {lastMsg?.timestamp || thread.lastTime}
                      </span>
                    </div>
                    <p className="text-[11px] text-brand-600 dark:text-brand-400 font-semibold truncate">
                      {thread.company}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {lastMsg?.content || 'No messages yet'}
                      </p>
                      {(thread.unreadCount || 0) > 0 && (
                        <span className="min-w-[18px] h-4 px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Active Conversation */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={activeThread.participantName} size="sm" status={activeThread.status} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {activeThread.participantName}
                  </h3>
                  <Badge variant="primary" size="sm">{activeThread.roleLabel}</Badge>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {activeThread.company} · {activeThread.contractRef}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setMsgSearchOpen((v) => !v)}
                title="Search messages"
                className="gap-1 text-xs"
              >
                <Search className="w-3.5 h-3.5" />
              </Button>
              <Link to={profileHref}>
                <Button size="sm" variant="outline" className="gap-1 text-xs">
                  <User className="w-3.5 h-3.5" /> View Profile
                </Button>
              </Link>
              <Link to={projectHref}>
                <Button size="sm" variant="outline" className="gap-1 text-xs">
                  <Briefcase className="w-3.5 h-3.5" /> View Project
                </Button>
              </Link>
              <Link to={`${messagesBase}/${activeThread.id}/files`}>
                <Button size="sm" variant="outline" className="gap-1 text-xs">
                  <FolderOpen className="w-3.5 h-3.5 text-brand-500" /> Shared Files
                </Button>
              </Link>
              <Link to={`${meetingsBase}/schedule`}>
                <Button size="sm" variant="secondary" className="gap-1 text-xs">
                  <Video className="w-3.5 h-3.5" /> Schedule Meeting
                </Button>
              </Link>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setReportModalOpen(true)}
                title="Report User"
                className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Flag className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {msgSearchOpen && (
            <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={msgSearch}
                onChange={(e) => setMsgSearch(e.target.value)}
                placeholder="Filter messages in this conversation..."
                className="flex-1 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
              />
              {msgSearch && (
                <button type="button" onClick={() => setMsgSearch('')} className="text-xs text-slate-400">
                  Clear
                </button>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {threadMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col group ${msg.isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">{msg.senderName}</span>
                  <span>· {msg.timestamp}</span>
                </div>

                <div
                  className={cn(
                    'max-w-lg p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-soft-sm space-y-2',
                    msg.isMe
                      ? 'bg-brand-500 text-white rounded-br-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-sm'
                  )}
                >
                  {msg.replyTo && (
                    <div
                      className={cn(
                        'p-2 rounded-xl border-l-2 text-[11px]',
                        msg.isMe
                          ? 'bg-white/15 border-white/70 text-white/90'
                          : 'bg-white dark:bg-slate-900 border-brand-500 text-slate-500 dark:text-slate-300'
                      )}
                    >
                      <p className="font-bold">{msg.replyTo.senderName}</p>
                      <p className="line-clamp-1">{msg.replyTo.content}</p>
                    </div>
                  )}

                  {msg.attachmentName && (
                    <Link
                      to={`${messagesBase}/${activeThread.id}/files`}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold',
                        msg.isMe ? 'bg-black/15 text-white' : 'bg-white dark:bg-slate-900 text-brand-500'
                      )}
                    >
                      {msg.attachmentType === 'IMAGE' ? (
                        <ImageIcon className="w-4 h-4 shrink-0" />
                      ) : msg.attachmentType === 'VOICE' ? (
                        <Mic className="w-4 h-4 shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 shrink-0" />
                      )}
                      <span className="truncate">{msg.attachmentName}</span>
                      {msg.attachmentSize && <span className="opacity-75 text-[10px]">({msg.attachmentSize})</span>}
                    </Link>
                  )}

                  <p>{msg.content}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  {msg.reactions && msg.reactions.length > 0 && (
                    <div className="flex items-center gap-1">
                      {msg.reactions.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => toggleMessageReaction(msg.id, emoji)}
                          className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:scale-105 transition-transform"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                    {REACTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => toggleMessageReaction(msg.id, emoji)}
                        className="px-1 text-xs hover:scale-110 transition-transform"
                        title={`React with ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setReplyingTo(msg)}
                      className="p-1 text-slate-400 hover:text-brand-500"
                      title="Reply"
                    >
                      <Reply className="w-3.5 h-3.5" />
                    </button>
                    {msg.isMe && (
                      <button
                        type="button"
                        onClick={() => deleteMessage(msg.id)}
                        className="p-1 text-slate-400 hover:text-rose-500"
                        title="Delete message"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {msg.isMe && (
                    <span className="flex items-center gap-1 text-[10px] text-slate-400">
                      Read <CheckCheck className="w-3 h-3 text-brand-500" />
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {replyingTo && (
            <div className="px-4 py-2 bg-brand-50 dark:bg-brand-950/40 border-t border-brand-200 dark:border-brand-800/50 flex items-center justify-between text-xs">
              <div className="truncate pr-2">
                <span className="font-bold text-brand-600 dark:text-brand-300">
                  Replying to {replyingTo.senderName}:{' '}
                </span>
                <span className="text-slate-600 dark:text-slate-300">{replyingTo.content}</span>
              </div>
              <button type="button" onClick={() => setReplyingTo(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSend} className="p-3.5 sm:p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <label title="Attach File" className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              <Paperclip className="w-4 h-4" />
              <input type="file" onChange={(e) => handleAttach(e, 'FILE')} className="hidden" />
            </label>
            <label title="Share Image" className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              <ImageIcon className="w-4 h-4" />
              <input type="file" accept="image/*" onChange={(e) => handleAttach(e, 'IMAGE')} className="hidden" />
            </label>
            <button
              type="button"
              onClick={handleVoiceToggle}
              title="Voice Note"
              className={cn(
                'p-2 rounded-xl transition-colors',
                recordingVoice
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
            >
              {recordingVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              placeholder={`Message ${activeThread.participantName}...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <Button type="submit" variant="primary" size="sm" className="gap-1.5 shrink-0 px-4 py-2.5">
              Send <Send className="w-3.5 h-3.5" />
            </Button>
          </form>
        </div>
      </div>

      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title={`Report Conversation — ${activeThread.participantName}`}
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Reason for Report
            </label>
            <textarea
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setReportModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="danger">Submit Report</Button>
          </div>
        </form>
      </Modal>
    </>
  );
};
