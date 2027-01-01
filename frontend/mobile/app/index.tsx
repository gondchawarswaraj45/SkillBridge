import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ScreenContainer,
  Card,
  Badge,
  PrimaryButton,
} from '../components/ui';
import { useMobileApp } from '../context/MobileAppContext';
import { useMobileTranslation } from '../hooks/useMobileTranslation';
import { AnimatedCountText, FadeSlideIn, FloatView, PressableScale, PulseDot } from '../components/Motion';
import type { SupportedLanguage } from '@skillbridge/shared';

export default function WelcomeScreen() {
  const router = useRouter();
  const { palette, isDark, toggleTheme, jobs, freelancers, isAuthenticated, currentUser } = useMobileApp();
  const { language, setLanguage, t } = useMobileTranslation();
  const [searchQuery, setSearchQuery] = React.useState('');

  const cycleLanguage = () => {
    const order: SupportedLanguage[] = ['en', 'hi', 'es', 'fr', 'de'];
    const next = order[(order.indexOf(language) + 1) % order.length];
    setLanguage(next);
  };

  return (
    <ScreenContainer>
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.background }}
        contentContainerStyle={styles.content}
      >
        {/* Clean Mobile Public Navbar */}
        <View style={[styles.topNav, { borderBottomColor: palette.border }]}>
          <View style={styles.brandRow}>
            <Image
              source={require('../assets/skillbridge-mark.png')}
              style={styles.logoImage}
              resizeMode="cover"
            />
            <Text style={[styles.brandName, { color: palette.text }]}>
              Skill<Text style={{ color: palette.primary }}>Bridge</Text>
            </Text>
          </View>

          <View style={styles.navActions}>
            <TouchableOpacity
              onPress={cycleLanguage}
              style={[styles.iconPill, { backgroundColor: palette.cardAlt, borderColor: palette.border }]}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: palette.text }}>{language.toUpperCase()}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={toggleTheme}
              style={[styles.iconPill, { backgroundColor: palette.cardAlt, borderColor: palette.border }]}
            >
              <Text style={{ fontSize: 12 }}>{isDark ? '☀️' : '🌙'}</Text>
            </TouchableOpacity>
            {isAuthenticated ? (
              <TouchableOpacity
                onPress={() =>
                  router.push(
                    currentUser.role === 'CLIENT'
                      ? '/(client)'
                      : currentUser.role === 'ADMIN'
                      ? '/(admin)'
                      : '/(freelancer)'
                  )
                }
                style={[styles.navBtnPrimary, { backgroundColor: palette.primary }]}
              >
                <Text style={styles.navBtnPrimaryText}>{t('nav.dashboard')} →</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/login')}
                  style={[styles.navBtnOutline, { borderColor: palette.border, backgroundColor: palette.card }]}
                >
                  <Text style={[styles.navBtnOutlineText, { color: palette.text }]}>{t('nav.login')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/register')}
                  style={[styles.navBtnPrimary, { backgroundColor: palette.primary }]}
                >
                  <Text style={styles.navBtnPrimaryText}>{t('nav.signUp')}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Hero Section */}
        <FadeSlideIn delay={40} distance={18}>
          <FloatView offset={4} duration={3200}>
            <Card style={{ backgroundColor: palette.primary, borderColor: palette.primary, padding: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <PulseDot color="#34D399" size={8} />
                <Badge label={t('hero.badge')} tone="secondary" />
              </View>
              <Text style={styles.heroTitle}>
                {t('hero.titleStart')} {t('hero.titleHighlight')}
              </Text>
              <Text style={styles.heroSub}>{t('hero.subtitle')}</Text>
              <View style={styles.heroBtnRow}>
                <PressableScale
                  onPress={() => router.push('/(public)/projects')}
                  style={styles.heroWhiteBtn}
                >
                  <Text style={{ color: palette.primary, fontWeight: '800', fontSize: 13 }}>
                    {t('hero.findWork')}
                  </Text>
                </PressableScale>
                <PressableScale
                  onPress={() => router.push('/(public)/freelancers')}
                  style={styles.heroGlassBtn}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                    {t('hero.hireTalent')}
                  </Text>
                </PressableScale>
              </View>
            </Card>
          </FloatView>
        </FadeSlideIn>

        {/* Marketplace Quick Search */}
        <Card animated delay={120}>
          <Text style={[styles.cardHeading, { color: palette.text }]}>Search Marketplace</Text>
          <View style={styles.searchRow}>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="React Native, Spring Boot, AI..."
              placeholderTextColor={palette.textMuted}
              style={[
                styles.searchInput,
                { backgroundColor: palette.cardAlt, borderColor: palette.border, color: palette.text },
              ]}
            />
            <PrimaryButton
              label="Explore"
              onPress={() =>
                router.push({
                  pathname: '/(public)/projects',
                  params: searchQuery ? { q: searchQuery } : undefined,
                })
              }
              style={{ paddingVertical: 10, paddingHorizontal: 14 }}
            />
          </View>
        </Card>

        {/* Live Platform Metrics */}
        <View style={styles.row}>
          <FadeSlideIn delay={180} style={{ flex: 1 }}>
            <View style={[styles.navTile, { backgroundColor: palette.card, borderColor: palette.border, padding: 12 }]}>
              <AnimatedCountText
                value={1487}
                suffix="+"
                style={{ fontSize: 16, fontWeight: '800', color: palette.primary }}
              />
              <Text style={{ fontSize: 11, color: palette.textMuted, marginTop: 2 }}>Freelancers</Text>
            </View>
          </FadeSlideIn>
          <FadeSlideIn delay={240} style={{ flex: 1 }}>
            <View style={[styles.navTile, { backgroundColor: palette.card, borderColor: palette.border, padding: 12 }]}>
              <AnimatedCountText
                value={314}
                suffix="+"
                style={{ fontSize: 16, fontWeight: '800', color: palette.success }}
              />
              <Text style={{ fontSize: 11, color: palette.textMuted, marginTop: 2 }}>Projects</Text>
            </View>
          </FadeSlideIn>
          <FadeSlideIn delay={300} style={{ flex: 1 }}>
            <View style={[styles.navTile, { backgroundColor: palette.card, borderColor: palette.border, padding: 12 }]}>
              <AnimatedCountText
                value={840}
                suffix="+"
                style={{ fontSize: 16, fontWeight: '800', color: palette.secondary }}
              />
              <Text style={{ fontSize: 11, color: palette.textMuted, marginTop: 2 }}>Completed</Text>
            </View>
          </FadeSlideIn>
        </View>

        {/* Quick Navigation Directory */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Explore Ecosystem</Text>
        </View>
        <View style={styles.gridTwo}>
          <PressableScale
            onPress={() => router.push('/(public)/projects')}
            scaleTo={0.96}
            style={{ width: '48%' }}
          >
            <View style={[styles.navTile, { width: '100%', backgroundColor: palette.card, borderColor: palette.border }]}>
              <Badge label="Marketplace" tone="primary" />
              <Text style={[styles.tileTitle, { color: palette.text }]}>Browse Open Projects</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>{jobs.length} live roles available</Text>
            </View>
          </PressableScale>

          <PressableScale
            onPress={() => router.push('/(public)/freelancers')}
            scaleTo={0.96}
            style={{ width: '48%' }}
          >
            <View style={[styles.navTile, { width: '100%', backgroundColor: palette.card, borderColor: palette.border }]}>
              <Badge label="Talent" tone="secondary" />
              <Text style={[styles.tileTitle, { color: palette.text }]}>Find Specialists</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>{freelancers.length} verified profiles</Text>
            </View>
          </PressableScale>

          <PressableScale
            onPress={() => router.push('/(public)/info?tab=how')}
            scaleTo={0.96}
            style={{ width: '48%' }}
          >
            <View style={[styles.navTile, { width: '100%', backgroundColor: palette.card, borderColor: palette.border }]}>
              <Badge label="Workflow" tone="success" />
              <Text style={[styles.tileTitle, { color: palette.text }]}>How It Works</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>Escrow & AI matching guide</Text>
            </View>
          </PressableScale>

          <PressableScale
            onPress={() => router.push('/(public)/info?tab=faq')}
            scaleTo={0.96}
            style={{ width: '48%' }}
          >
            <View style={[styles.navTile, { width: '100%', backgroundColor: palette.card, borderColor: palette.border }]}>
              <Badge label="Support" tone="warning" />
              <Text style={[styles.tileTitle, { color: palette.text }]}>About &amp; FAQ</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>Team, security &amp; answers</Text>
            </View>
          </PressableScale>
        </View>

        {/* Role Portal Shortcuts */}
        <Card>
          <Text style={[styles.cardHeading, { color: palette.text }]}>Role Portals</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted, marginBottom: 8 }}>
            Sign in or register as Freelancer or Client to enter the full role-specific mobile workspace.
          </Text>
          <View style={styles.row}>
            <PrimaryButton
              label="Login"
              variant="outline"
              onPress={() => router.push('/(auth)/login')}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="Create Account"
              onPress={() => router.push('/(auth)/register')}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoImage: {
    width: 32,
    height: 32,
    borderRadius: 9,
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  brandName: { fontSize: 18, fontWeight: '800' },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconPill: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnOutline: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navBtnOutlineText: { fontSize: 12, fontWeight: '700' },
  navBtnPrimary: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navBtnPrimaryText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', marginTop: 10 },
  heroSub: { fontSize: 13, color: '#E0E7FF', lineHeight: 19, marginTop: 6 },
  heroBtnRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  heroWhiteBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  heroGlassBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  cardHeading: { fontSize: 15, fontWeight: '800' },
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  searchInput: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  row: { flexDirection: 'row', gap: 10 },
  sectionHeader: { marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  gridTwo: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  navTile: {
    width: '48%',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  tileTitle: { fontSize: 14, fontWeight: '800' },
});
