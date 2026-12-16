import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useMobileApp } from '../context/MobileAppContext';
import { ScreenContainer, Card, PrimaryButton, FilterChip } from './ui';
import {
  AdminDashboardSection,
  AdminUsersSection,
  AdminProjectsSection,
} from './admin/AdminOverviewUsersProjects';
import {
  AdminFinanceSection,
  AdminDisputesSection,
  AdminReportsSection,
} from './admin/AdminFinanceDisputesReports';
import {
  AdminTaxonomySection,
  AdminSettingsSection,
  AdminAuditSection,
} from './admin/AdminTaxonomySettingsAudit';

type AdminSection =
  | 'DASHBOARD'
  | 'USERS'
  | 'PROJECTS'
  | 'FINANCE'
  | 'DISPUTES'
  | 'REPORTS'
  | 'TAXONOMY'
  | 'SETTINGS'
  | 'AUDIT';

const ADMIN_SECTIONS: { key: AdminSection; label: string; icon: string }[] = [
  { key: 'DASHBOARD', label: 'Dashboard & KPIs', icon: '◈' },
  { key: 'USERS', label: 'Users & Suspended', icon: '◎' },
  { key: 'PROJECTS', label: 'Projects & Contracts', icon: '▤' },
  { key: 'FINANCE', label: 'Payments, Payouts & Refunds', icon: '$' },
  { key: 'DISPUTES', label: 'Dispute Arbitration', icon: '⚖' },
  { key: 'REPORTS', label: 'Reports, Reviews & Fraud', icon: '⚑' },
  { key: 'TAXONOMY', label: 'Categories & Skills', icon: '#' },
  { key: 'SETTINGS', label: 'AI Ops & Settings', icon: '⚙' },
  { key: 'AUDIT', label: 'Audit Logs', icon: '☰' },
];

export const MobileAdminGovernanceModule: React.FC = () => {
  const router = useRouter();
  const { palette, isDark, toggleTheme, logout } = useMobileApp();
  const [section, setSection] = useState<AdminSection>('DASHBOARD');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  return (
    <ScreenContainer>
      <View style={[styles.topBar, { backgroundColor: '#0F172A', borderBottomColor: '#1E293B' }]}>
        <View style={styles.topLeft}>
          <TouchableOpacity
            onPress={() => setDrawerOpen(true)}
            style={styles.menuBtn}
            accessibilityLabel="Open admin drawer"
          >
            <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '800' }}>☰</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.brandTitle}>SkillBridge Admin</Text>
            <Text style={styles.brandSub}>{ADMIN_SECTIONS.find((s) => s.key === section)?.label}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={toggleTheme} style={styles.themeBtn}>
          <Text style={{ fontSize: 13 }}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerPanel}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerBrand}>ADMIN CONSOLE</Text>
              <TouchableOpacity onPress={() => setDrawerOpen(false)}>
                <Text style={{ color: '#94A3B8', fontSize: 18, fontWeight: '800' }}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 6, flex: 1 }}>
              {ADMIN_SECTIONS.map((item) => {
                const active = section === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    onPress={() => {
                      setSection(item.key);
                      setDrawerOpen(false);
                    }}
                    style={[styles.drawerItem, active && { backgroundColor: '#4F46E5' }]}
                  >
                    <Text style={{ color: '#FFFFFF', fontSize: 15, width: 22 }}>{item.icon}</Text>
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <PrimaryButton
              label="Sign Out Admin Session"
              variant="danger"
              onPress={() => {
                setDrawerOpen(false);
                logout();
                router.replace('/(admin)/login');
              }}
            />
          </View>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {ADMIN_SECTIONS.map((item) => (
            <FilterChip
              key={item.key}
              label={item.label.split(' ')[0]}
              active={section === item.key}
              onPress={() => setSection(item.key)}
            />
          ))}
        </ScrollView>

        {banner ? (
          <Card style={{ backgroundColor: '#064E3B', borderColor: palette.success }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700', flex: 1 }}>{banner}</Text>
              <TouchableOpacity onPress={() => setBanner(null)}>
                <Text style={{ color: '#D1FAE5', fontWeight: '800', fontSize: 12 }}>OK</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ) : null}

        {section === 'DASHBOARD' && <AdminDashboardSection />}
        {section === 'USERS' && <AdminUsersSection onNotify={setBanner} />}
        {section === 'PROJECTS' && <AdminProjectsSection onNotify={setBanner} />}
        {section === 'FINANCE' && <AdminFinanceSection onNotify={setBanner} />}
        {section === 'DISPUTES' && <AdminDisputesSection onNotify={setBanner} />}
        {section === 'REPORTS' && <AdminReportsSection onNotify={setBanner} />}
        {section === 'TAXONOMY' && <AdminTaxonomySection onNotify={setBanner} />}
        {section === 'SETTINGS' && <AdminSettingsSection onNotify={setBanner} />}
        {section === 'AUDIT' && <AdminAuditSection />}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  brandSub: { color: '#F59E0B', fontSize: 11, fontWeight: '700' },
  themeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerOverlay: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(2, 6, 23, 0.7)' },
  drawerPanel: {
    width: 270,
    backgroundColor: '#0F172A',
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  drawerBrand: { color: '#F59E0B', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 10,
  },
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  chipsRow: { gap: 8, paddingBottom: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
