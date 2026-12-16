import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

export default function FreelancerProfileScreen() {
  const router = useRouter();
  const {
    palette,
    currentUser,
    myProfile,
    updateMyProfile,
    addPortfolioItem,
    deletePortfolioItem,
    switchRole,
    logout,
  } = useMobileApp();

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(myProfile.title);
  const [rate, setRate] = useState(String(myProfile.hourlyRate));
  const [pfTitle, setPfTitle] = useState('');
  const [pfSummary, setPfSummary] = useState('');

  const handleSaveProfile = () => {
    updateMyProfile({ title: title.trim(), hourlyRate: Number(rate) || myProfile.hourlyRate });
    setEditing(false);
    Alert.alert('Saved', 'Freelancer profile updated.');
  };

  const handleAddPortfolio = () => {
    if (!pfTitle.trim()) return;
    addPortfolioItem(pfTitle.trim(), pfSummary.trim() || 'Production project delivery.', 'https://github.com');
    setPfTitle('');
    setPfSummary('');
  };

  return (
    <ScreenContainer>
      <AppHeader title="My Profile" subtitle={currentUser.email} showBack={false} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.rowBetween}>
            <Badge label={myProfile.availability} tone="success" />
            <Text style={{ fontWeight: '800', color: palette.primary }}>${myProfile.hourlyRate}/hr</Text>
          </View>
          <Text style={{ fontSize: 19, fontWeight: '800', color: palette.text }}>{myProfile.fullName}</Text>
          <Text style={{ fontSize: 13, fontWeight: '600', color: palette.secondary }}>{myProfile.title}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{myProfile.bio}</Text>

          {editing ? (
            <View style={{ marginTop: 8 }}>
              <FieldInput label="Headline" value={title} onChangeText={setTitle} />
              <FieldInput label="Hourly Rate ($)" value={rate} onChangeText={setRate} keyboardType="numeric" />
              <PrimaryButton label="Save Profile" onPress={handleSaveProfile} />
            </View>
          ) : (
            <PrimaryButton label="Edit Profile Details" variant="outline" onPress={() => setEditing(true)} />
          )}
        </Card>

        <Card>
          <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>
            Portfolio Case Studies ({myProfile.portfolio.length})
          </Text>
          {myProfile.portfolio.map((item) => (
            <View key={item.id} style={[styles.pfItem, { borderColor: palette.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '800', color: palette.text }}>{item.title}</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>{item.summary}</Text>
              </View>
              <PrimaryButton
                label="Delete"
                variant="danger"
                onPress={() => deletePortfolioItem(item.id)}
                style={{ paddingVertical: 6, paddingHorizontal: 10 }}
              />
            </View>
          ))}
          <FieldInput label="New Project Title" value={pfTitle} onChangeText={setPfTitle} placeholder="AI Escrow Engine" />
          <FieldInput label="Summary" value={pfSummary} onChangeText={setPfSummary} placeholder="Built with React Native + Spring Boot" />
          <PrimaryButton label="+ Add Portfolio Item" variant="secondary" onPress={handleAddPortfolio} />
        </Card>

        <Card>
          <Text style={{ fontSize: 14, fontWeight: '800', color: palette.text }}>Resume Vault</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{myProfile.resumeFileName} · ATS Verified ✓</Text>
        </Card>

        <PrimaryButton
          label="Account Settings & Privacy"
          variant="outline"
          onPress={() => router.push('/(freelancer)/settings')}
        />
        <PrimaryButton
          label="Help & Support Center"
          variant="outline"
          onPress={() => router.push('/(freelancer)/support')}
        />
        <PrimaryButton
          label="Switch to Client View"
          variant="outline"
          onPress={() => {
            switchRole('CLIENT');
            router.replace('/(client)');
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
  pfItem: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 12, padding: 10 },
});
