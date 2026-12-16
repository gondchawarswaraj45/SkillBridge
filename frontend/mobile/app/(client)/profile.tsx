import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function ClientProfileScreen() {
  const router = useRouter();
  const { palette, currentUser, clientProfile, updateClientProfile, switchRole, logout } = useMobileApp();
  const [editing, setEditing] = useState(false);
  const [companyName, setCompanyName] = useState(clientProfile.companyName);
  const [industry, setIndustry] = useState(clientProfile.industry);

  const handleSave = () => {
    updateClientProfile({ companyName: companyName.trim(), industry: industry.trim() });
    setEditing(false);
    Alert.alert('Saved', 'Organization profile updated.');
  };

  return (
    <ScreenContainer>
      <AppHeader title="Company Profile" subtitle={currentUser.email} showBack={false} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.rowBetween}>
            <Badge label="Verified Enterprise" tone="success" />
            <Text style={{ fontWeight: '800', color: palette.primary }}>
              ${currentUser.balance.toLocaleString()}
            </Text>
          </View>
          <Text style={{ fontSize: 20, fontWeight: '800', color: palette.text }}>
            {clientProfile.companyName}
          </Text>
          <Text style={{ fontSize: 13, fontWeight: '600', color: palette.secondary }}>
            {clientProfile.industry} · {clientProfile.companySize}
          </Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{clientProfile.description}</Text>

          {editing ? (
            <View style={{ marginTop: 8 }}>
              <FieldInput label="Company Name" value={companyName} onChangeText={setCompanyName} />
              <FieldInput label="Industry" value={industry} onChangeText={setIndustry} />
              <PrimaryButton label="Save Company Profile" onPress={handleSave} />
            </View>
          ) : (
            <PrimaryButton label="Edit Company Profile" variant="outline" onPress={() => setEditing(true)} />
          )}
        </Card>

        <PrimaryButton
          label="Open Client AI Studio ✦"
          variant="secondary"
          onPress={() => router.push('/(client)/ai')}
        />
        <PrimaryButton
          label="Account Settings & Privacy"
          variant="outline"
          onPress={() => router.push('/(client)/settings')}
        />
        <PrimaryButton
          label="Help & Support Center"
          variant="outline"
          onPress={() => router.push('/(client)/support')}
        />
        <PrimaryButton
          label="Switch to Freelancer View"
          variant="outline"
          onPress={() => {
            switchRole('FREELANCER');
            router.replace('/(freelancer)');
          }}
        />
        <PrimaryButton
          label="Sign Out"
          variant="danger"
          onPress={() => {
            logout();
            router.replace('/');
          }}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
