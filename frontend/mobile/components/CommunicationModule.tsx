import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ScreenContainer,
  AppHeader,
  Card,
  Badge,
  FilterChip,
  PrimaryButton,
  FieldInput,
} from './ui';
import { MobileChatMessage, MobileMeeting, useMobileApp } from '../context/MobileAppContext';

const EMOJIS = ['👍', '❤️', '🎉', '🚀'];

export const MobileMessagesModule: React.FC<{ role: 'client' | 'freelancer' }> = ({ role }) => {
  const router = useRouter();
  const { palette, chatThreads, messages, sendMessage, toggleMessageReaction, deleteMessage } =
    useMobileApp();

  const [activeThreadId, setActiveThreadId] = useState(chatThreads[0].id);
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [replyTo, setReplyTo] = useState<MobileChatMessage | null>(null);
  const [viewFiles, setViewFiles] = useState(false);

  const thread = chatThreads.find((t) => t.id === activeThreadId) || chatThreads[0];
  const threadMsgs = messages.filter((m) => m.threadId === thread.id);
  const sharedFiles = threadMsgs.filter((m) => m.attachmentName);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(thread.id, input, {
      replyTo: replyTo ? { senderName: replyTo.senderName, content: replyTo.content } : undefined,
    });
    setInput('');
    setReplyTo(null);
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Messages"
        subtitle={thread.participantName}
        rightSlot={
          <TouchableOpacity
            onPress={() => setViewFiles((v) => !v)}
            style={[styles.pillBtn, { backgroundColor: palette.primary }]}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>
              {viewFiles ? 'Chat' : `Files (${sharedFiles.length})`}
            </Text>
          </TouchableOpacity>
        }
      />

      <View style={[styles.threadStrip, { borderBottomColor: palette.border, backgroundColor: palette.card }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowGap}>
          {chatThreads
            .filter((t) => !search.trim() || t.participantName.toLowerCase().includes(search.toLowerCase()))
            .map((t) => (
              <FilterChip
                key={t.id}
                label={`${t.status === 'online' ? '● ' : ''}${t.participantName}${
                  t.unreadCount > 0 ? ` (${t.unreadCount})` : ''
                }`}
                active={t.id === thread.id}
                onPress={() => setActiveThreadId(t.id)}
              />
            ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search conversations..."
          placeholderTextColor={palette.textMuted}
          style={[styles.search, { backgroundColor: palette.card, borderColor: palette.border, color: palette.text }]}
        />

        <Card>
          <View style={styles.rowBetween}>
            <Badge label={`${thread.company} · Contract #${thread.contractId}`} tone="primary" />
            <TouchableOpacity
              onPress={() =>
                router.push(
                  role === 'client'
                    ? `/(client)/workspace?contractId=${thread.contractId}`
                    : `/(freelancer)/workspace?contractId=${thread.contractId}`
                )
              }
            >
              <Text style={{ fontSize: 12, fontWeight: '800', color: palette.primary }}>Project →</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {viewFiles ? (
          sharedFiles.map((f) => (
            <Card key={f.id}>
              <Badge label={f.attachmentType || 'FILE'} tone="secondary" />
              <Text style={{ fontSize: 14, fontWeight: '800', color: palette.text }}>{f.attachmentName}</Text>
              <Text style={{ fontSize: 11, color: palette.textMuted }}>
                Shared by {f.senderName} at {f.timestamp}
              </Text>
            </Card>
          ))
        ) : (
          <>
            {threadMsgs.map((m) => (
              <Card
                key={m.id}
                style={{
                  borderColor: m.isMe ? palette.primary : palette.border,
                }}
              >
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: palette.text }}>{m.senderName}</Text>
                  <Text style={{ fontSize: 11, color: palette.textMuted }}>{m.timestamp}</Text>
                </View>

                {m.replyTo ? (
                  <View style={[styles.replyBox, { backgroundColor: palette.cardAlt, borderLeftColor: palette.primary }]}>
                    <Text style={{ fontSize: 11, color: palette.textMuted }}>
                      Reply to {m.replyTo.senderName}: {m.replyTo.content}
                    </Text>
                  </View>
                ) : null}

                {m.attachmentName ? (
                  <Badge label={`📎 ${m.attachmentName}`} tone="secondary" />
                ) : null}

                <Text style={{ fontSize: 13, color: palette.text, lineHeight: 19 }}>{m.content}</Text>

                <View style={styles.rowGap}>
                  {EMOJIS.map((emoji) => (
                    <TouchableOpacity
                      key={emoji}
                      onPress={() => toggleMessageReaction(m.id, emoji)}
                      style={[
                        styles.emojiBtn,
                        {
                          backgroundColor: m.reactions.includes(emoji) ? palette.primary : palette.cardAlt,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 12 }}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity onPress={() => setReplyTo(m)} style={{ paddingHorizontal: 6 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: palette.primary }}>Reply</Text>
                  </TouchableOpacity>
                  {m.isMe && (
                    <TouchableOpacity onPress={() => deleteMessage(m.id)} style={{ paddingHorizontal: 6 }}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: palette.danger }}>Delete</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </Card>
            ))}

            <Card>
              {replyTo ? (
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: 11, color: palette.primary, flex: 1 }} numberOfLines={1}>
                    Replying to {replyTo.senderName}: {replyTo.content}
                  </Text>
                  <TouchableOpacity onPress={() => setReplyTo(null)}>
                    <Text style={{ color: palette.danger, fontWeight: '800' }}>✕</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
              <FieldInput label="New Message" value={input} onChangeText={setInput} placeholder={`Message ${thread.participantName}...`} />
              <View style={styles.rowGap}>
                <PrimaryButton
                  label="+ Attach File"
                  variant="outline"
                  onPress={() =>
                    sendMessage(thread.id, 'Shared milestone spec packet', {
                      attachmentName: `Deliverable_${Date.now().toString().slice(-3)}.pdf`,
                      attachmentType: 'DOCUMENT',
                    })
                  }
                  style={{ flex: 1 }}
                />
                <PrimaryButton label="Send →" onPress={handleSend} style={{ flex: 1 }} />
              </View>
            </Card>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
};

export const MobileMeetingsModule: React.FC<{ role: 'client' | 'freelancer' }> = ({ role }) => {
  const router = useRouter();
  const {
    palette,
    meetings,
    contracts,
    scheduleMeeting,
    updateMeetingStatus,
    generateMeetingSummary,
    createTasksFromMeetingSummary,
  } = useMobileApp();

  const [tab, setTab] = useState<'UPCOMING' | 'ENDED' | 'SCHEDULE'>('UPCOMING');
  const [activeRoom, setActiveRoom] = useState<MobileMeeting | null>(null);
  const [summaryTargetId, setSummaryTargetId] = useState<string | null>(null);

  // Room controls
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [shareOn, setShareOn] = useState(false);

  // Schedule form
  const [title, setTitle] = useState('Milestone Architecture & QA Sync');
  const [participant, setParticipant] = useState(
    role === 'client' ? contracts[0]?.freelancerName || 'Swaraj Gondchawar' : contracts[0]?.clientName || 'Marcus Vance'
  );
  const [whenText, setWhenText] = useState('Dec 18 · 3:00 PM');

  const summaryMeeting = meetings.find((m) => m.id === summaryTargetId);

  return (
    <ScreenContainer>
      <AppHeader
        title="Video Meetings"
        subtitle={activeRoom ? `Live Room: ${activeRoom.roomCode}` : `${meetings.length} total sessions`}
      />

      {activeRoom ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={{ backgroundColor: '#0F172A', borderColor: '#1E293B', padding: 24, alignItems: 'center' }}>
            <Badge label={shareOn ? 'SCREEN SHARING ACTIVE' : 'LIVE WEBRTC ROOM'} tone="success" />
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 10 }}>
              {activeRoom.title}
            </Text>
            <Text style={{ color: '#94A3B8', fontSize: 12 }}>
              Participant: {activeRoom.participantName} · Room: {activeRoom.roomCode}
            </Text>
            <Text style={{ color: '#38BDF8', fontSize: 11, marginTop: 8 }}>
              Mic: {micOn ? 'ON' : 'MUTED'} | Camera: {camOn ? 'ON' : 'OFF'}
            </Text>
          </Card>

          <View style={styles.rowGap}>
            <PrimaryButton label={micOn ? 'Mute Mic' : 'Unmute'} variant="outline" onPress={() => setMicOn((v) => !v)} style={{ flex: 1 }} />
            <PrimaryButton label={camOn ? 'Cam Off' : 'Cam On'} variant="outline" onPress={() => setCamOn((v) => !v)} style={{ flex: 1 }} />
            <PrimaryButton label={shareOn ? 'Stop Share' : 'Share Screen'} variant="secondary" onPress={() => setShareOn((v) => !v)} style={{ flex: 1 }} />
          </View>

          <PrimaryButton
            label="Leave Meeting & Generate AI Summary"
            variant="danger"
            onPress={() => {
              updateMeetingStatus(activeRoom.id, 'ENDED');
              generateMeetingSummary(activeRoom.id);
              setSummaryTargetId(activeRoom.id);
              setActiveRoom(null);
              setTab('ENDED');
            }}
          />
        </ScrollView>
      ) : summaryMeeting?.aiSummary ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={{ borderColor: palette.secondary }}>
            <Badge label="✦ AI Meeting Summary" tone="secondary" />
            <Text style={{ fontSize: 16, fontWeight: '800', color: palette.text }}>{summaryMeeting.title}</Text>
            <Text style={{ fontSize: 13, color: palette.text, lineHeight: 20 }}>
              {summaryMeeting.aiSummary.summary}
            </Text>

            <Text style={{ fontSize: 13, fontWeight: '800', color: palette.text, marginTop: 6 }}>
              Key Decisions:
            </Text>
            {summaryMeeting.aiSummary.decisions.map((d) => (
              <Text key={d} style={{ fontSize: 12, color: palette.textMuted }}>
                • {d}
              </Text>
            ))}

            <Text style={{ fontSize: 13, fontWeight: '800', color: palette.text, marginTop: 6 }}>
              Assigned Action Items:
            </Text>
            {summaryMeeting.aiSummary.actionItems.map((a) => (
              <Text key={a.id} style={{ fontSize: 12, color: palette.textMuted }}>
                ✓ {a.title} ({a.assignee} · Due {a.deadline})
              </Text>
            ))}

            <PrimaryButton
              label={
                summaryMeeting.aiSummary.tasksCreated
                  ? 'Kanban Tasks Created ✓'
                  : 'Create Tasks on Project Kanban'
              }
              variant="success"
              onPress={() => {
                if (summaryMeeting.aiSummary?.tasksCreated) {
                  router.push(
                    role === 'client'
                      ? `/(client)/workspace?contractId=${summaryMeeting.contractId}`
                      : `/(freelancer)/workspace?contractId=${summaryMeeting.contractId}`
                  );
                  return;
                }
                const count = createTasksFromMeetingSummary(summaryMeeting.id);
                Alert.alert('Tasks Created!', `${count} AI action items pushed to Project Kanban board.`);
              }}
            />
            <PrimaryButton
              label="Back to Meetings Hub"
              variant="outline"
              onPress={() => setSummaryTargetId(null)}
            />
          </Card>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.rowGap}>
            <FilterChip label="Upcoming & Live" active={tab === 'UPCOMING'} onPress={() => setTab('UPCOMING')} />
            <FilterChip label="Previous & AI" active={tab === 'ENDED'} onPress={() => setTab('ENDED')} />
            <FilterChip label="+ Schedule" active={tab === 'SCHEDULE'} onPress={() => setTab('SCHEDULE')} />
          </View>

          {tab === 'SCHEDULE' ? (
            <Card>
              <FieldInput label="Meeting Title" value={title} onChangeText={setTitle} />
              <FieldInput label="Participant" value={participant} onChangeText={setParticipant} />
              <FieldInput label="Date & Start Time" value={whenText} onChangeText={setWhenText} />
              <PrimaryButton
                label="Schedule Video Meeting"
                onPress={() => {
                  scheduleMeeting({
                    title: title.trim() || 'Architecture Sync',
                    participantName: participant.trim() || 'Collaborator',
                    contractId: contracts[0]?.id || 1,
                    scheduledFor: whenText,
                    duration: '30 mins',
                  });
                  Alert.alert('Scheduled!', 'Video sync room ready.');
                  setTab('UPCOMING');
                }}
              />
            </Card>
          ) : (
            meetings
              .filter((m) =>
                tab === 'UPCOMING' ? m.status === 'LIVE' || m.status === 'UPCOMING' : m.status === 'ENDED'
              )
              .map((m) => (
                <Card key={m.id}>
                  <View style={styles.rowBetween}>
                    <Badge label={m.status} tone={m.status === 'LIVE' ? 'success' : 'primary'} />
                    <Text style={{ fontSize: 11, color: palette.textMuted }}>{m.duration}</Text>
                  </View>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{m.title}</Text>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>
                    With {m.participantName} · {m.scheduledFor} · Code: {m.roomCode}
                  </Text>
                  {m.status === 'ENDED' ? (
                    <PrimaryButton
                      label="View AI Meeting Summary ✦"
                      variant="secondary"
                      onPress={() => {
                        if (!m.aiSummary) generateMeetingSummary(m.id);
                        setSummaryTargetId(m.id);
                      }}
                    />
                  ) : (
                    <View style={styles.rowGap}>
                      <PrimaryButton label="Join Video Room" onPress={() => setActiveRoom(m)} style={{ flex: 1 }} />
                      <PrimaryButton
                        label="Cancel"
                        variant="outline"
                        onPress={() => updateMeetingStatus(m.id, 'CANCELLED')}
                      />
                    </View>
                  )}
                </Card>
              ))
          )}
        </ScrollView>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  pillBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  threadStrip: { borderBottomWidth: 1, paddingVertical: 8 },
  rowGap: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 12, flexWrap: 'wrap' },
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  search: { height: 40, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 13 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  replyBox: { padding: 8, borderRadius: 10, borderLeftWidth: 3 },
  emojiBtn: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 99 },
});
