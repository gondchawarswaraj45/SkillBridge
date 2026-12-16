import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

const TOOLS = [
  'Resume Analyzer',
  'Proposal Coach',
  'Skill Gap Scan',
  'Career Roadmap',
  'Profile Optimizer',
];

export default function FreelancerAiScreen() {
  const router = useRouter();
  const { palette, myProfile, aiHistory, runAiToolAsync } = useMobileApp();
  const [selectedTool, setSelectedTool] = useState(TOOLS[0]);
  const [prompt, setPrompt] = useState(myProfile.skills.join(', '));
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const res = await runAiToolAsync(selectedTool, prompt);
      setResult(res.output);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader title="AI Career Center" subtitle="5 Career Optimization Tools" showBack={false} />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {TOOLS.map((tool) => (
            <FilterChip
              key={tool}
              label={tool}
              active={selectedTool === tool}
              onPress={() => {
                setSelectedTool(tool);
                setResult('');
              }}
            />
          ))}
        </ScrollView>

        <Card>
          <Badge label={`✦ ${selectedTool}`} tone="secondary" />
          <FieldInput
            label="Context / Target Role or Skills"
            value={prompt}
            onChangeText={setPrompt}
            multiline
            numberOfLines={3}
            style={{ minHeight: 80, textAlignVertical: 'top' }}
          />
          <PrimaryButton
            label={loading ? `Generating ${selectedTool}...` : `Generate ${selectedTool} Report`}
            loading={loading}
            onPress={() => void handleRun()}
          />
        </Card>

        <PrimaryButton
          label="🛡 Open AI Scam & Security Center"
          variant="outline"
          onPress={() => router.push('/(freelancer)/security')}
        />

        {result ? (
          <Card style={{ borderColor: palette.primary }}>
            <Badge label="Latest AI Analysis" tone="success" />
            <Text style={{ fontSize: 13, color: palette.text, lineHeight: 20 }}>{result}</Text>
          </Card>
        ) : null}

        <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text, marginTop: 4 }}>
          Recent AI History ({aiHistory.length})
        </Text>
        {aiHistory.map((item) => (
          <Card key={item.id}>
            <View style={styles.rowBetween}>
              <Badge label={item.tool} tone="primary" />
              <Text style={{ fontSize: 11, color: palette.textMuted }}>{item.timestamp}</Text>
            </View>
            <Text style={{ fontSize: 12, color: palette.textMuted }} numberOfLines={3}>
              {item.output}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  chips: { gap: 8, paddingVertical: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
