import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Copy,
  MessageSquare,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  Send,
  Users,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

interface RoomChatMsg {
  id: string;
  sender: string;
  text: string;
  time: string;
}

export const VideoMeetingRoomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { meetings, updateMeetingStatus, generateMeetingSummary, currentUser } = useApp();
  const toast = useToast();

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : (currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin');

  const meetingsBase = location.pathname.startsWith('/freelancer')
    ? '/freelancer/meetings'
    : location.pathname.startsWith('/client')
    ? '/client/meetings'
    : '/meetings';

  const meeting = meetings.find((m) => m.id === id) || meetings[0];

  const [videoOn, setVideoOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [sideTab, setSideTab] = useState<'chat' | 'participants'>('chat');
  const [mediaNotice, setMediaNotice] = useState<string>('');
  const [hasLiveCam, setHasLiveCam] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  const stopAllMedia = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    localStreamRef.current = null;
    screenStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    screenStreamRef.current = null;
    setHasLiveCam(false);
  }, []);

  useEffect(() => {
    let active = true;
    const initMedia = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (active) setMediaNotice('Camera/Mic API unavailable in this browser context — using preview mode.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!active) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        setHasLiveCam(true);
      } catch {
        if (active) setMediaNotice('Camera/Mic permission not granted — continue with avatar preview or allow device access.');
      }
    };
    void initMedia();
    return () => {
      active = false;
      stopAllMedia();
    };
  }, [stopAllMedia]);

  useEffect(() => {
    localStreamRef.current?.getAudioTracks().forEach((tr) => {
      tr.enabled = micOn;
    });
  }, [micOn]);

  useEffect(() => {
    localStreamRef.current?.getVideoTracks().forEach((tr) => {
      tr.enabled = videoOn;
    });
  }, [videoOn]);

  const toggleScreenShare = async () => {
    if (screenSharing) {
      screenStreamRef.current?.getTracks().forEach((tr) => tr.stop());
      screenStreamRef.current = null;
      if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
      setScreenSharing(false);
      return;
    }
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setScreenSharing(true);
      setMediaNotice('Display capture unavailable — showing simulated share preview.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = stream;
      if (screenVideoRef.current) screenVideoRef.current.srcObject = stream;
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        setScreenSharing(false);
        screenStreamRef.current = null;
      });
      setScreenSharing(true);
    } catch {
      toast.info('Screen Share Cancelled', 'No screen or window was selected.');
    }
  };

  const [roomChat, setRoomChat] = useState<RoomChatMsg[]>([
    {
      id: 'RC-1',
      sender: meeting?.participantName || 'Marcus Vance',
      text: 'Audio & screen telemetry look crisp! Ready to review the milestone deliverables.',
      time: 'Just now',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  if (!meeting) {
    return (
      <DashboardLayout role={role} userName={currentUser.name}>
        <Card className="p-8 text-center">Meeting room not found.</Card>
      </DashboardLayout>
    );
  }

  const participants = [
    { name: currentUser.name, role: `${currentUser.role} (You)`, mic: micOn, cam: videoOn },
    { name: meeting.participantName, role: meeting.participantRole, mic: true, cam: true },
  ];

  const handleSendRoomChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setRoomChat((prev) => [
      ...prev,
      {
        id: `RC-${Date.now()}`,
        sender: currentUser.name,
        text: chatInput.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setChatInput('');
  };

  const handleLeaveAndSummarize = () => {
    stopAllMedia();
    updateMeetingStatus(meeting.id, 'ENDED');
    generateMeetingSummary(meeting.id);
    navigate(`${meetingsBase}/${meeting.id}/summary`);
  };

  const handleCopyInvite = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.info('Room Invite Copied', `Code: ${meeting.roomCode}`);
  };

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="space-y-5">
        <BackButton />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="success" size="sm" className="gap-1 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Live WebRTC Session
              </Badge>
              <span className="text-xs text-slate-400 font-mono">Room: {meeting.roomCode}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {meeting.title}
            </h1>
          </div>

          <Button size="sm" variant="outline" onClick={handleCopyInvite} className="gap-1.5 text-xs shrink-0">
            <Copy className="w-3.5 h-3.5" /> Copy Room Link
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Video Stage */}
          <div className="lg:col-span-8 space-y-4">
            {mediaNotice && (
              <div className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
                {mediaNotice}
              </div>
            )}
            <div className="aspect-video w-full rounded-3xl bg-slate-950 relative overflow-hidden shadow-2xl border border-slate-800 flex items-center justify-center p-6">
              {screenSharing ? (
                <div className="w-full h-full flex flex-col items-center justify-center text-center text-white space-y-2">
                  <video ref={screenVideoRef} autoPlay playsInline className="w-full h-full object-contain rounded-2xl" />
                  {!screenStreamRef.current && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2">
                      <Badge variant="secondary" size="sm">Screen Sharing Active</Badge>
                      <p className="font-extrabold text-lg">Sharing IDE &amp; Milestone Preview Window</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-white space-y-3">
                  <Avatar name={meeting.participantName} size="xl" className="mx-auto" />
                  <div>
                    <p className="font-extrabold text-base">{meeting.participantName} (Speaking)</p>
                    <p className="text-xs text-brand-300">{meeting.participantRole}</p>
                  </div>
                </div>
              )}

              <div className="absolute bottom-4 right-4 w-36 sm:w-48 aspect-video rounded-2xl bg-slate-800 border-2 border-brand-500 overflow-hidden shadow-lg flex items-center justify-center">
                {videoOn && hasLiveCam ? (
                  <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                ) : videoOn ? (
                  <div className="text-center text-white p-2">
                    <p className="text-[11px] font-bold truncate">{currentUser.name} (You)</p>
                    <span className="text-[10px] text-emerald-400">Preview · {micOn ? 'Mic On' : 'Muted'}</span>
                  </div>
                ) : (
                  <div className="text-center text-slate-400">
                    <VideoOff className="w-5 h-5 mx-auto mb-1" />
                    <p className="text-[10px]">Camera Off</p>
                  </div>
                )}
              </div>
            </div>

            {/* Media Control Deck */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-3">
              <Button variant={micOn ? 'outline' : 'danger'} onClick={() => setMicOn(!micOn)} className="gap-2">
                {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                {micOn ? 'Mute Mic' : 'Unmute'}
              </Button>

              <Button variant={videoOn ? 'outline' : 'danger'} onClick={() => setVideoOn(!videoOn)} className="gap-2">
                {videoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                {videoOn ? 'Stop Camera' : 'Start Camera'}
              </Button>

              <Button variant={audioOn ? 'outline' : 'danger'} onClick={() => setAudioOn(!audioOn)} className="gap-2">
                {audioOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                {audioOn ? 'Speaker On' : 'Muted'}
              </Button>

              <Button variant={screenSharing ? 'secondary' : 'outline'} onClick={() => void toggleScreenShare()} className="gap-2">
                <Monitor className="w-4 h-4" />
                {screenSharing ? 'Stop Share' : 'Share Screen'}
              </Button>

              <Button variant="danger" onClick={handleLeaveAndSummarize} className="gap-2">
                <PhoneOff className="w-4 h-4" /> Leave &amp; AI Summary
              </Button>
            </div>
          </div>

          {/* Right Panel: In-Room Chat & Participants */}
          <div className="lg:col-span-4">
            <Card className="p-5 h-[500px] flex flex-col">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <Button
                  size="sm"
                  variant={sideTab === 'chat' ? 'primary' : 'ghost'}
                  onClick={() => setSideTab('chat')}
                  className="flex-1 gap-1.5 text-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> In-Room Chat
                </Button>
                <Button
                  size="sm"
                  variant={sideTab === 'participants' ? 'primary' : 'ghost'}
                  onClick={() => setSideTab('participants')}
                  className="flex-1 gap-1.5 text-xs"
                >
                  <Users className="w-3.5 h-3.5" /> People ({participants.length})
                </Button>
              </div>

              {sideTab === 'chat' ? (
                <>
                  <div className="flex-1 overflow-y-auto py-3 space-y-3">
                    {roomChat.map((m) => (
                      <div key={m.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900 dark:text-white">{m.sender}</span>
                          <span className="text-[10px] text-slate-400">{m.time}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{m.text}</p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSendRoomChat} className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Send note in room..."
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <Button type="submit" size="sm" variant="primary">
                      <Send className="w-3.5 h-3.5" />
                    </Button>
                  </form>
                </>
              ) : (
                <div className="py-3 space-y-2.5">
                  {participants.map((p) => (
                    <div
                      key={p.name}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={p.name} size="sm" status="online" />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white truncate">{p.name}</p>
                          <p className="text-[11px] text-slate-400 truncate">{p.role}</p>
                        </div>
                      </div>
                      <Badge variant={p.mic ? 'success' : 'danger'} size="sm">
                        {p.mic ? 'Audio' : 'Muted'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
