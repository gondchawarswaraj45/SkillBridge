import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import {
  useMobileApp,
  MobileCalendarEventCategory,
  MobileNotificationCategory,
} from '../context/MobileAppContext';
import {
  ScreenContainer,
  AppHeader,
  Card,
  Badge,
  PrimaryButton,
  FilterChip,
  StatTile,
  FieldInput,
} from './ui';

export type EngagementTab = 'CALENDAR' | 'NOTIFICATIONS' | 'SETTINGS' | 'REVIEWS';

export const MobileScheduleReviewsModule: React.FC<{
  role: 'CLIENT' | 'FREELANCER';
  initialTab?: EngagementTab;
}> = ({ role, initialTab = 'CALENDAR' }) => {
  const {
    palette,
    contracts,
    calendarEvents,
    addCalendarEvent,
    deleteCalendarEvent,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    notificationPrefs,
    updateNotificationPrefs,
    reviewsList,
    submitReview,
  } = useMobileApp();

  const [tab, setTab] = useState<EngagementTab>(initialTab);
  const [banner, setBanner] = useState<string | null>(null);

  // Calendar state
  const [calCategory, setCalCategory] = useState<'ALL' | MobileCalendarEventCategory>('ALL');
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2026-12-21');
  const [newTime, setNewTime] = useState('04:00 PM');
  const [newCat, setNewCat] = useState<MobileCalendarEventCategory>('MILESTONE_DEADLINE');

  // Notifications state
  const [notifCategory, setNotifCategory] = useState<'ALL' | MobileNotificationCategory>('ALL');

  // Reviews state
  const [revOverall, setRevOverall] = useState(5);
  const [revComm, setRevComm] = useState(5);
  const [revQuality, setRevQuality] = useState(5);
  const [revTimeliness, setRevTimeliness] = useState(5);
  const [revProf, setRevProf] = useState(5);
  const [revFeedback, setRevFeedback] = useState('');

  const filteredEvents = useMemo(
    () =>
      calendarEvents.filter((e) => calCategory === 'ALL' || e.category === calCategory),
    [calendarEvents, calCategory]
  );

  const filteredNotifs = useMemo(
    () =>
      notifications.filter((n) => notifCategory === 'ALL' || n.category === notifCategory),
    [notifications, notifCategory]
  );

  const receivedReviews = useMemo(
    () => reviewsList.filter((r) => r.targetRole === role),
    [reviewsList, role]
  );

  const avgRating = useMemo(() => {
    if (!receivedReviews.length) return '5.00';
    const sum = receivedReviews.reduce((a, b) => a + b.overallRating, 0);
    return (sum / receivedReviews.length).toFixed(2);
  }, [receivedReviews]);

  const handleAddEvent = () => {
    if (!newTitle.trim()) {
      setBanner('Enter a calendar event title first.');
      return;
    }
    addCalendarEvent({
      title: newTitle.trim(),
      category: newCat,
      date: newDate.trim() || '2026-12-21',
      time: newTime.trim() || '04:00 PM',
      contractId: contracts[0]?.id ?? 1,
      projectTitle: contracts[0]?.title ?? 'SkillBridge Project',
      description: 'Added via SkillBridge Mobile Calendar.',
    });
    setNewTitle('');
    setBanner('Event added to calendar schedule.');
  };

  const handleSubmitReview = () => {
    if (revFeedback.trim().length < 8) {
      setBanner('Enter written feedback (at least 8 characters).');
      return;
    }
    const c = contracts[0];
    submitReview({
      contractId: c?.id ?? 1,
      projectTitle: c?.title ?? 'SkillBridge Contract',
      targetRole: role === 'CLIENT' ? 'FREELANCER' : 'CLIENT',
      recipientName:
        role === 'CLIENT'
          ? c?.freelancerName || 'Swaraj Gondchawar'
          : c?.clientName || 'Apex Financial Labs',
      overallRating: revOverall,
      communicationRating: revComm,
      workQualityRating: revQuality,
      timelinessRating: revTimeliness,
      professionalismRating: revProf,
      feedback: revFeedback.trim(),
    });
    setRevFeedback('');
    setBanner('Multi-criteria review submitted!');
  };

  const cycleRating = (cur: number, setter: (v: number) => void) => {
    setter(cur >= 5 ? 1 : cur + 1);
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Schedule, Alerts & Reviews"
        subtitle={`${unreadNotificationsCount} unread · ★ ${avgRating} avg`}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          <FilterChip label={`Calendar (${calendarEvents.length})`} active={tab === 'CALENDAR'} onPress={() => setTab('CALENDAR')} />
          <FilterChip label={`Notifications (${unreadNotificationsCount})`} active={tab === 'NOTIFICATIONS'} onPress={() => setTab('NOTIFICATIONS')} />
          <FilterChip label="Alert Prefs" active={tab === 'SETTINGS'} onPress={() => setTab('SETTINGS')} />
          <FilterChip label={`Reviews (${reviewsList.length})`} active={tab === 'REVIEWS'} onPress={() => setTab('REVIEWS')} />
        </ScrollView>

        {banner ? (
          <Card style={{ backgroundColor: '#064E3B', borderColor: palette.success }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12, flex: 1 }}>
                {banner}
              </Text>
              <TouchableOpacity onPress={() => setBanner(null)}>
                <Text style={{ color: '#D1FAE5', fontWeight: '800', fontSize: 12 }}>OK</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ) : null}

        {tab === 'CALENDAR' ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
              {(
                ['ALL', 'MEETING', 'MILESTONE_DEADLINE', 'TASK_DEADLINE', 'PAYMENT_DATE', 'PROJECT_DEADLINE'] as const
              ).map((cat) => (
                <FilterChip
                  key={cat}
                  label={cat === 'ALL' ? 'All Events' : cat.replace(/_/g, ' ')}
                  active={calCategory === cat}
                  onPress={() => setCalCategory(cat)}
                />
              ))}
            </ScrollView>

            {filteredEvents.map((ev) => (
              <Card key={ev.id}>
                <View style={styles.rowBetween}>
                  <Badge label={ev.category.replace(/_/g, ' ')} tone="primary" />
                  <Text style={{ fontSize: 12, fontWeight: '800', color: palette.textMuted }}>
                    {ev.date} · {ev.time}
                  </Text>
                </View>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{ev.title}</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>{ev.description}</Text>
                <PrimaryButton
                  label="Remove Event"
                  variant="outline"
                  onPress={() => deleteCalendarEvent(ev.id)}
                />
              </Card>
            ))}

            <Card>
              <Text style={[styles.sectionTitle, { color: palette.text }]}>Add Calendar Event</Text>
              <View style={styles.chipsWrap}>
                {(['MILESTONE_DEADLINE', 'MEETING', 'PAYMENT_DATE', 'TASK_DEADLINE'] as const).map(
                  (c) => (
                    <FilterChip
                      key={c}
                      label={c.replace(/_/g, ' ')}
                      active={newCat === c}
                      onPress={() => setNewCat(c)}
                    />
                  )
                )}
              </View>
              <FieldInput
                label="Event Title"
                placeholder="e.g. Milestone #3 Review Sync"
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <View style={styles.rowGap}>
                <View style={{ flex: 1 }}>
                  <FieldInput label="Date" value={newDate} onChangeText={setNewDate} />
                </View>
                <View style={{ flex: 1 }}>
                  <FieldInput label="Time" value={newTime} onChangeText={setNewTime} />
                </View>
              </View>
              <PrimaryButton label="Save Event" variant="primary" onPress={handleAddEvent} />
            </Card>
          </>
        ) : null}

        {tab === 'NOTIFICATIONS' ? (
          <>
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionTitle, { color: palette.text }]}>
                Notifications ({unreadNotificationsCount} unread)
              </Text>
              {unreadNotificationsCount > 0 ? (
                <TouchableOpacity onPress={markAllNotificationsRead}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: palette.primary }}>
                    Mark All Read
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
              {(['ALL', 'PROJECTS', 'PROPOSALS', 'MESSAGES', 'PAYMENTS', 'MEETINGS', 'SYSTEM'] as const).map(
                (cat) => (
                  <FilterChip
                    key={cat}
                    label={cat}
                    active={notifCategory === cat}
                    onPress={() => setNotifCategory(cat)}
                  />
                )
              )}
            </ScrollView>

            {filteredNotifs.map((n) => (
              <Card key={n.id} style={!n.read ? { borderColor: palette.primary } : undefined}>
                <View style={styles.rowBetween}>
                  <Badge label={n.category} tone={n.read ? 'neutral' : 'primary'} />
                  <Text style={{ fontSize: 11, color: palette.textMuted }}>{n.timestamp}</Text>
                </View>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{n.title}</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>{n.description}</Text>
                <View style={styles.rowGap}>
                  {!n.read ? (
                    <PrimaryButton
                      label="Mark Read"
                      variant="outline"
                      onPress={() => markNotificationRead(n.id)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  <PrimaryButton
                    label="Delete"
                    variant="danger"
                    onPress={() => deleteNotification(n.id)}
                    style={{ flex: 1 }}
                  />
                </View>
              </Card>
            ))}
          </>
        ) : null}

        {tab === 'SETTINGS' ? (
          <Card>
            <Badge label="ALERT CHANNELS" tone="primary" />
            {(
              [
                ['emailNotifications', 'Email Notifications'],
                ['inAppNotifications', 'In-App Notifications'],
                ['projectUpdates', 'Project Updates'],
                ['paymentUpdates', 'Payment Updates'],
                ['messageAlerts', 'Message Alerts'],
                ['meetingReminders', 'Meeting Reminders'],
                ['marketingNotifications', 'Marketing Notifications'],
              ] as const
            ).map(([key, label]) => {
              const active = notificationPrefs[key];
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => updateNotificationPrefs({ [key]: !active })}
                  style={[styles.toggleRow, { borderBottomColor: palette.border }]}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>{label}</Text>
                  <Badge label={active ? 'ON' : 'OFF'} tone={active ? 'success' : 'neutral'} />
                </TouchableOpacity>
              );
            })}
          </Card>
        ) : null}

        {tab === 'REVIEWS' ? (
          <>
            <View style={styles.rowGap}>
              <StatTile label="Avg Rating" value={`★ ${avgRating}`} accent={palette.warning} />
              <StatTile label="Received" value={receivedReviews.length} accent={palette.success} />
              <StatTile label="Total" value={reviewsList.length} accent={palette.primary} />
            </View>

            <Card>
              <Badge label="SUBMIT MULTI-CRITERIA REVIEW" tone="warning" />
              {(
                [
                  ['Overall', revOverall, setRevOverall],
                  ['Communication', revComm, setRevComm],
                  ['Work Quality', revQuality, setRevQuality],
                  ['Timeliness', revTimeliness, setRevTimeliness],
                  ['Professionalism', revProf, setRevProf],
                ] as Array<[string, number, (v: number) => void]>
              ).map(([lbl, val, setter]) => (
                <TouchableOpacity
                  key={lbl}
                  onPress={() => cycleRating(val, setter)}
                  style={[styles.toggleRow, { borderBottomColor: palette.border }]}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>{lbl}</Text>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: palette.warning }}>
                    {'★'.repeat(val)} ({val}/5)
                  </Text>
                </TouchableOpacity>
              ))}
              <FieldInput
                label="Written Feedback"
                placeholder="Share performance feedback..."
                multiline
                numberOfLines={3}
                style={{ minHeight: 76, textAlignVertical: 'top' }}
                value={revFeedback}
                onChangeText={setRevFeedback}
              />
              <PrimaryButton label="Submit Review" variant="primary" onPress={handleSubmitReview} />
            </Card>

            {reviewsList.map((r) => (
              <Card key={r.id}>
                <View style={styles.rowBetween}>
                  <Badge label={`★ ${r.overallRating.toFixed(1)} · ${r.recipientName}`} tone="warning" />
                  <Text style={{ fontSize: 11, color: palette.textMuted }}>{r.createdAt}</Text>
                </View>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{r.projectTitle}</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>
                  “{r.feedback}” — {r.reviewerName}
                </Text>
              </Card>
            ))}
          </>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  tabsRow: { gap: 8, paddingBottom: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowGap: { flexDirection: 'row', gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
});
