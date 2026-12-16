import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, Badge, FilterChip, FieldInput, PrimaryButton } from '../../components/ui';
import { useMobileApp } from '../../context/MobileAppContext';

const CLIENT_AI_TOOLS = [
  'Project Scope Generator',
  'Budget Estimator',
  'Timeline Estimator',
  'Talent Matcher',
];

export default function ClientAiScreen() {
  const router = useRouter();
  const { palette, runAiToolAsync, aiHistory } = useMobileApp();
  const [tool, setTool] = useState(CLIENT_AI_TOOLS[0]);
  const [prompt, setPrompt] = useState('Build multi-role Spring Boot & React Native SaaS platform');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRunAi = async () => {
    setLoading(true);
    try {
      const res = await runAiToolAsync(tool, prompt);
      setOutput(res.output);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader title="Client AI Studio" subtitle="Scope, Budget, Timeline & Matching" />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CLIENT_AI_TOOLS.map((t) => (
            <FilterChip
              key={t}
              label={t}
              active={tool === t}
              onPress={() => {
                setTool(t);
                setOutput('');
              }}
            />
          ))}
        </ScrollView>

        <Card>
          <Badge label={`✦ ${tool}`} tone="secondary" />
          <FieldInput
            label="Project Concept / Requirements"
            value={prompt}
            onChangeText={setPrompt}
            multiline
            numberOfLines={3}
            style={{ minHeight: 80, textAlignVertical: 'top' }}
          />
          <PrimaryButton
            label={loading ? `Running ${tool}...` : `Run ${tool}`}
            variant="secondary"
            loading={loading}
            onPress={() => void handleRunAi()}
          />
        </Card>

        <PrimaryButton
          label="🛡 Open AI Scam & Security Center"
          variant="outline"
          onPress={() => router.push('/(client)/security')}
        />

        {output ? (
          <Card style={{ borderColor: palette.secondary }}>
            <Badge label="AI Recommendation" tone="success" />
            <Text style={{ fontSize: 13, color: palette.text, lineHeight: 20 }}>{output}</Text>
          </Card>
        ) : null}

        <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>
          Run History ({aiHistory.length})
        </Text>
        {aiHistory.map((h) => (
          <Card key={h.id}>
            <View style={styles.rowBetween}>
              <Badge label={h.tool} tone="primary" />
              <Text style={{ fontSize: 11, color: palette.textMuted }}>{h.timestamp}</Text>
            </View>
            <Text numberOfLines={3} style={{ fontSize: 12, color: palette.textMuted }}>
              {h.output}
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
