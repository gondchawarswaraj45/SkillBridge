import React from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, Card, Badge, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function AccountSuspendedScreen() {
  const router = useRouter();
  const { palette, logout } = useMobileApp();

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.center}>
            <Badge label="Account Restricted" tone="danger" />
            <Text style={[styles.title, { color: palette.text }]}>Account Suspended</Text>
            <Text style={[styles.body, { color: palette.textMuted }]}>
              Your SkillBridge account has been temporarily suspended pending Trust &amp; Safety review.
              Active escrow milestones remain protected while Governance reviews the case.
            </Text>
          </View>
          <PrimaryButton
            label="Submit Governance Appeal"
            variant="secondary"
            onPress={() =>
              Alert.alert(
                'Appeal Logged',
                'Your review appeal has been queued for Trust & Safety (SLA: 24-48 hours).'
              )
            }
          />
          <PrimaryButton
            label="Sign Out & Return to Login"
            variant="outline"
            onPress={() => {
              logout();
              router.replace('/(auth)/login');
            }}
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  center: { alignItems: 'center', gap: 10, paddingVertical: 10 },
  title: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 13, lineHeight: 20, textAlign: 'center' },
});
