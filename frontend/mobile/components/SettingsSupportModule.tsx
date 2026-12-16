import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useMobileApp } from '../context/MobileAppContext';
import { useMobileTranslation } from '../hooks/useMobileTranslation';
import {
  ScreenContainer,
  AppHeader,
  Card,
  Badge,
  PrimaryButton,
  FilterChip,
  FieldInput,
} from './ui';

type ModuleTab = 'SETTINGS' | 'HELP' | 'TICKETS' | 'CHAT';

const HELP_GUIDES = [
  { title: 'Getting Started', text: 'Complete Freelancer/Client onboarding, KYC verification, and role switching.' },
  { title: 'Account Management', text: 'Update contact details, enable 2FA, inspect sessions, and export personal data.' },
  { title: 'Project Management', text: 'Track Kanban tasks, submit deliverables, request revisions, and close contracts.' },
  { title: 'Payments & Escrow', text: 'Lock milestones upfront, download receipts, and request verified withdrawals.' },
  { title: 'AI Features', text: 'Run Resume ATS scans, Proposal Coach drafts, Project Scoper, and Risk Analyzer.' },
  { title: 'Security & Trust', text: 'Keep all payments inside SkillBridge Escrow and escalate suspicious behavior.' },
];

export const MobileSettingsSupportModule: React.FC<{
  initialTab?: ModuleTab;
}> = ({ initialTab = 'SETTINGS' }) => {
  const router = useRouter();
  const {
    palette,
    isDark,
    toggleTheme,
    currentUser,
    userSettings,
    updateUserSettingsMobile,
    deleteAccountMobile,
    supportTickets,
    createSupportTicketMobile,
    replySupportTicketMobile,
    supportChatMsgs,
    sendSupportChatMobile,
  } = useMobileApp();
  const { t } = useMobileTranslation();

  const [tab, setTab] = useState<ModuleTab>(initialTab);
  const [banner, setBanner] = useState<string | null>(null);

  // Settings form state
  const [phone, setPhone] = useState(userSettings.phone);
  const [location, setLocation] = useState(userSettings.location);
  const [deletePhrase, setDeletePhrase] = useState('');

  // Help / Ticket / Chat state
  const [helpQuery, setHelpQuery] = useState('');
  const [tktCategory, setTktCategory] = useState('PAYMENTS_ESCROW');
  const [tktSubject, setTktSubject] = useState('');
  const [tktDesc, setTktDesc] = useState('');
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [chatText, setChatText] = useState('');

  const filteredGuides = useMemo(() => {
    const q = helpQuery.trim().toLowerCase();
    return q
      ? HELP_GUIDES.filter(
          (g) => g.title.toLowerCase().includes(q) || g.text.toLowerCase().includes(q)
        )
      : HELP_GUIDES;
  }, [helpQuery]);

  const handleSaveSettings = () => {
    updateUserSettingsMobile({ phone: phone.trim(), location: location.trim() });
    setBanner('Account settings saved.');
  };

  const handleDeleteAccount = () => {
    if (deletePhrase.trim().toUpperCase() !== 'DELETE') {
      setBanner('Type DELETE to confirm account deletion.');
      return;
    }
    deleteAccountMobile();
    router.replace('/');
  };

  const handleCreateTicket = () => {
    if (!tktSubject.trim() || !tktDesc.trim()) {
      setBanner('Enter ticket subject and description.');
      return;
    }
    const id = createSupportTicketMobile(tktCategory, tktSubject, tktDesc);
    setTktSubject('');
    setTktDesc('');
    setBanner(`Created support ticket ${id}.`);
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={tab === 'SETTINGS' ? t('sidebar.settings') : t('sidebar.helpSupport')}
        subtitle={`${currentUser.name} · ${currentUser.role}`}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          <FilterChip label={t('sidebar.settings')} active={tab === 'SETTINGS'} onPress={() => setTab('SETTINGS')} />
          <FilterChip label={t('sidebar.helpSupport')} active={tab === 'HELP'} onPress={() => setTab('HELP')} />
          <FilterChip label={`Tickets (${supportTickets.length})`} active={tab === 'TICKETS'} onPress={() => setTab('TICKETS')} />
          <FilterChip label="Support Chat" active={tab === 'CHAT'} onPress={() => setTab('CHAT')} />
        </ScrollView>

        {banner ? (
          <Card style={{ backgroundColor: '#064E3B', borderColor: palette.success }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700', flex: 1 }}>
                {banner}
              </Text>
              <TouchableOpacity onPress={() => setBanner(null)}>
                <Text style={{ color: '#D1FAE5', fontWeight: '800', fontSize: 12 }}>OK</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ) : null}

        {tab === 'SETTINGS' ? (
          <>
            <Card>
              <Badge label="PERSONAL & CONTACT" tone="primary" />
              <FieldInput label="Phone Number" value={phone} onChangeText={setPhone} />
              <FieldInput label="Location" value={location} onChangeText={setLocation} />
              <PrimaryButton label="Save Contact Info" variant="primary" onPress={handleSaveSettings} />
            </Card>

            <Card>
              <Badge label="SECURITY, PRIVACY & APPEARANCE" tone="secondary" />
              <TouchableOpacity
                onPress={() =>
                  updateUserSettingsMobile({ twoFactorEnabled: !userSettings.twoFactorEnabled })
                }
                style={[styles.rowSwitch, { borderBottomColor: palette.border }]}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>Two-Factor Auth (2FA)</Text>
                <Badge
                  label={userSettings.twoFactorEnabled ? 'ENABLED' : 'OFF'}
                  tone={userSettings.twoFactorEnabled ? 'success' : 'neutral'}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => updateUserSettingsMobile({ publicProfile: !userSettings.publicProfile })}
                style={[styles.rowSwitch, { borderBottomColor: palette.border }]}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>Public Directory Profile</Text>
                <Badge
                  label={userSettings.publicProfile ? 'PUBLIC' : 'PRIVATE'}
                  tone={userSettings.publicProfile ? 'success' : 'warning'}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => updateUserSettingsMobile({ onlineStatus: !userSettings.onlineStatus })}
                style={[styles.rowSwitch, { borderBottomColor: palette.border }]}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>Show Online Status</Text>
                <Badge
                  label={userSettings.onlineStatus ? 'VISIBLE' : 'HIDDEN'}
                  tone={userSettings.onlineStatus ? 'success' : 'neutral'}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={toggleTheme}
                style={[styles.rowSwitch, { borderBottomColor: palette.border }]}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>Theme Appearance</Text>
                <Badge label={isDark ? 'DARK MODE' : 'LIGHT MODE'} tone="primary" />
              </TouchableOpacity>

              <Text style={[styles.subTitle, { color: palette.text }]}>{t('nav.language')}</Text>
              <View style={styles.chipsWrap}>
                {(['en', 'hi', 'es', 'fr', 'de'] as const).map((lang) => (
                  <FilterChip
                    key={lang}
                    label={lang.toUpperCase()}
                    active={userSettings.language === lang}
                    onPress={() => updateUserSettingsMobile({ language: lang })}
                  />
                ))}
              </View>
            </Card>

            <Card>
              <Badge label="CONNECTED INTEGRATIONS" tone="success" />
              {(
                [
                  ['githubConnected', 'GitHub Repositories'],
                  ['linkedinConnected', 'LinkedIn Identity'],
                  ['googleCalendarConnected', 'Google Calendar Sync'],
                ] as const
              ).map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => updateUserSettingsMobile({ [key]: !userSettings[key] })}
                  style={[styles.rowSwitch, { borderBottomColor: palette.border }]}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>{label}</Text>
                  <Badge
                    label={userSettings[key] ? 'CONNECTED' : 'LINK'}
                    tone={userSettings[key] ? 'success' : 'neutral'}
                  />
                </TouchableOpacity>
              ))}
            </Card>

            <Card style={{ borderColor: palette.danger }}>
              <Badge label="DANGER ZONE · DELETE ACCOUNT" tone="danger" />
              <Text style={{ fontSize: 12, color: palette.textMuted }}>
                Deleting permanently revokes workspace access after open escrow settles. Type DELETE to confirm.
              </Text>
              <FieldInput
                label="Confirmation"
                placeholder="Type DELETE"
                value={deletePhrase}
                onChangeText={setDeletePhrase}
              />
              <PrimaryButton label="Delete Account" variant="danger" onPress={handleDeleteAccount} />
            </Card>
          </>
        ) : null}

        {tab === 'HELP' ? (
          <>
            <FieldInput
              label="Search Help Center"
              placeholder="Search escrow, AI, 2FA, Kanban..."
              value={helpQuery}
              onChangeText={setHelpQuery}
            />
            {filteredGuides.map((g) => (
              <Card key={g.title}>
                <Badge label="HELP GUIDE" tone="primary" />
                <Text style={[styles.cardTitle, { color: palette.text }]}>{g.title}</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>{g.text}</Text>
              </Card>
            ))}
          </>
        ) : null}

        {tab === 'TICKETS' ? (
          <>
            <Card>
              <Badge label="CREATE SUPPORT TICKET" tone="primary" />
              <View style={styles.chipsWrap}>
                {['PAYMENTS_ESCROW', 'ACCOUNT', 'PROJECTS', 'AI_TOOLS', 'TECHNICAL'].map((c) => (
                  <FilterChip
                    key={c}
                    label={c.replace(/_/g, ' ')}
                    active={tktCategory === c}
                    onPress={() => setTktCategory(c)}
                  />
                ))}
              </View>
              <FieldInput
                label="Subject"
                placeholder="Short summary..."
                value={tktSubject}
                onChangeText={setTktSubject}
              />
              <FieldInput
                label="Description"
                placeholder="Include transaction or contract ID..."
                multiline
                numberOfLines={3}
                style={{ minHeight: 72, textAlignVertical: 'top' }}
                value={tktDesc}
                onChangeText={setTktDesc}
              />
              <PrimaryButton label="Submit Ticket" variant="primary" onPress={handleCreateTicket} />
            </Card>

            {supportTickets.map((t) => (
              <Card key={t.id}>
                <View style={styles.rowBetween}>
                  <Badge
                    label={`${t.id} · ${t.status}`}
                    tone={t.status === 'RESOLVED' ? 'success' : 'warning'}
                  />
                  <Text style={{ fontSize: 11, color: palette.textMuted }}>{t.createdAt}</Text>
                </View>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{t.subject}</Text>
                {t.messages.map((m) => (
                  <Text key={m.id} style={{ fontSize: 12, color: palette.textMuted }}>
                    • {m.senderName}: {m.text}
                  </Text>
                ))}
                <FieldInput
                  label="Reply"
                  placeholder="Write update..."
                  value={replyMap[t.id] || ''}
                  onChangeText={(txt) => setReplyMap((prev) => ({ ...prev, [t.id]: txt }))}
                />
                <PrimaryButton
                  label="Send Reply"
                  variant="outline"
                  onPress={() => {
                    replySupportTicketMobile(t.id, replyMap[t.id] || '');
                    setReplyMap((prev) => ({ ...prev, [t.id]: '' }));
                  }}
                />
              </Card>
            ))}
          </>
        ) : null}

        {tab === 'CHAT' ? (
          <>
            {supportChatMsgs.map((m) => (
              <Card
                key={m.id}
                style={{
                  backgroundColor: m.isMe ? palette.primary : palette.card,
                  borderColor: m.isMe ? palette.primary : palette.border,
                }}
              >
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: m.isMe ? '#E0E7FF' : palette.primary }}>
                    {m.senderName}
                  </Text>
                  <Text style={{ fontSize: 10, color: m.isMe ? '#E0E7FF' : palette.textMuted }}>
                    {m.time}
                  </Text>
                </View>
                <Text style={{ fontSize: 13, color: m.isMe ? '#FFFFFF' : palette.text }}>{m.text}</Text>
              </Card>
            ))}

            <Card>
              <FieldInput
                label="Message Live Support"
                placeholder="Ask SkillBridge Concierge..."
                value={chatText}
                onChangeText={setChatText}
              />
              <PrimaryButton
                label="Send Message"
                variant="primary"
                onPress={() => {
                  sendSupportChatMobile(chatText);
                  setChatText('');
                }}
              />
            </Card>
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
  rowSwitch: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  subTitle: { fontSize: 12, fontWeight: '800', marginTop: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', marginTop: 4 },
});
