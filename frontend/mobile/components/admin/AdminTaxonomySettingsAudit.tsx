import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useMobileApp } from '../../context/MobileAppContext';
import { Card, Badge, PrimaryButton, StatTile, FieldInput } from '../ui';

export const AdminTaxonomySection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const {
    palette,
    categoriesList,
    addCategoryMobile,
    toggleCategoryMobile,
    deleteCategoryMobile,
    skillsList,
    addSkillMobile,
    deleteSkillMobile,
    mergeSkillsMobile,
  } = useMobileApp();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newSkillName, setNewSkillName] = useState('');

  return (
    <>
      <Card>
        <Badge label="CATEGORIES MANAGEMENT" tone="primary" />
        <FieldInput
          label="New Category Name"
          placeholder="e.g. Blockchain & Web3"
          value={newCategoryName}
          onChangeText={setNewCategoryName}
        />
        <PrimaryButton
          label="Add Category"
          variant="primary"
          onPress={() => {
            if (!newCategoryName.trim()) return;
            addCategoryMobile(newCategoryName);
            onNotify(`Added category "${newCategoryName.trim()}".`);
            setNewCategoryName('');
          }}
        />
      </Card>

      {categoriesList.map((cat) => (
        <Card key={cat.id}>
          <View style={styles.rowBetween}>
            <Badge label={cat.active ? 'ACTIVE' : 'HIDDEN'} tone={cat.active ? 'success' : 'neutral'} />
            <Text style={{ fontSize: 11, color: palette.textMuted }}>{cat.projectsCount} projects</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{cat.name}</Text>
          <View style={styles.rowGap}>
            <PrimaryButton
              label={cat.active ? 'Disable' : 'Activate'}
              variant="outline"
              onPress={() => toggleCategoryMobile(cat.id)}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="Delete"
              variant="danger"
              onPress={() => deleteCategoryMobile(cat.id)}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ))}

      <Card>
        <Badge label="SKILLS DIRECTORY" tone="secondary" />
        <FieldInput
          label="New Skill Tag"
          placeholder="e.g. Kubernetes"
          value={newSkillName}
          onChangeText={setNewSkillName}
        />
        <PrimaryButton
          label="Add Skill"
          variant="secondary"
          onPress={() => {
            if (!newSkillName.trim()) return;
            addSkillMobile(newSkillName, categoriesList[0]?.name || 'Web Development');
            onNotify(`Added skill "${newSkillName.trim()}".`);
            setNewSkillName('');
          }}
        />
        {skillsList.length >= 2 ? (
          <PrimaryButton
            label={`Merge "${skillsList[1].name}" → "${skillsList[0].name}"`}
            variant="outline"
            onPress={() => {
              mergeSkillsMobile(skillsList[1].id, skillsList[0].id);
              onNotify('Merged duplicate skill tags.');
            }}
          />
        ) : null}
      </Card>

      {skillsList.map((sk) => (
        <Card key={sk.id}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>{sk.name}</Text>
            <Badge label={`${sk.usageCount} uses`} tone="primary" />
          </View>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>{sk.category}</Text>
          <PrimaryButton label="Remove Skill" variant="outline" onPress={() => deleteSkillMobile(sk.id)} />
        </Card>
      ))}
    </>
  );
};

export const AdminSettingsSection: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const { palette, aiConfig, updateAiConfigMobile, platformSettings, updatePlatformSettingsMobile, aiHistory } =
    useMobileApp();
  const [feeFreelancerInput, setFeeFreelancerInput] = useState(String(platformSettings.freelancerFeePercent));
  const [feeClientInput, setFeeClientInput] = useState(String(platformSettings.clientFeePercent));

  return (
    <>
      <View style={styles.statsRow}>
        <StatTile label="AI Runs" value={16240 + aiHistory.length} accent={palette.primary} />
        <StatTile label="Avg Latency" value="412ms" accent={palette.success} />
        <StatTile
          label="Model Tier"
          value={aiConfig.modelTier.includes('flash') ? 'Flash' : 'Pro'}
          accent={palette.secondary}
        />
      </View>

      <Card>
        <Badge label="AI ENGINE CONTROLS (NO SECRETS EXPOSED)" tone="primary" />
        {(
          [
            ['enableMatching', 'AI Talent Matching'],
            ['enableScamDetection', 'AI Scam Guard'],
            ['enableResumeAnalyzer', 'AI Resume Analyzer'],
            ['enableProposalAssistant', 'AI Proposal Assistant'],
            ['enableMeetingSummaries', 'AI Meeting Summaries'],
          ] as const
        ).map(([key, lbl]) => {
          const enabled = Boolean(aiConfig[key]);
          return (
            <TouchableOpacity
              key={key}
              onPress={() => updateAiConfigMobile({ [key]: !enabled })}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: palette.border,
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '700', color: palette.text }}>{lbl}</Text>
              <Badge label={enabled ? 'ENABLED' : 'OFF'} tone={enabled ? 'success' : 'neutral'} />
            </TouchableOpacity>
          );
        })}
        <PrimaryButton
          label={`Switch Model Tier (Current: ${aiConfig.modelTier})`}
          variant="outline"
          onPress={() =>
            updateAiConfigMobile({
              modelTier: aiConfig.modelTier === 'gemini-2.5-flash' ? 'gemini-2.5-pro' : 'gemini-2.5-flash',
            })
          }
        />
      </Card>

      <Card>
        <Badge label="PLATFORM FEES & MAINTENANCE POLICY" tone="warning" />
        <View style={styles.rowGap}>
          <View style={{ flex: 1 }}>
            <FieldInput
              label="Freelancer Fee (%)"
              keyboardType="numeric"
              value={feeFreelancerInput}
              onChangeText={setFeeFreelancerInput}
            />
          </View>
          <View style={{ flex: 1 }}>
            <FieldInput
              label="Client Fee (%)"
              keyboardType="numeric"
              value={feeClientInput}
              onChangeText={setFeeClientInput}
            />
          </View>
        </View>
        <PrimaryButton
          label="Apply Fee Schedule"
          variant="primary"
          onPress={() => {
            updatePlatformSettingsMobile({
              freelancerFeePercent: Number(feeFreelancerInput) || 10,
              clientFeePercent: Number(feeClientInput) || 3,
            });
            onNotify('Updated marketplace fee schedule.');
          }}
        />
        <PrimaryButton
          label={`Maintenance Mode: ${platformSettings.maintenanceMode ? 'ON' : 'OFF'}`}
          variant={platformSettings.maintenanceMode ? 'danger' : 'outline'}
          onPress={() => updatePlatformSettingsMobile({ maintenanceMode: !platformSettings.maintenanceMode })}
        />
      </Card>
    </>
  );
};

export const AdminAuditSection: React.FC = () => {
  const { palette, auditLogs } = useMobileApp();

  return (
    <>
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Live Administrative Audit Logs ({auditLogs.length})
      </Text>
      {auditLogs.map((log) => (
        <Card key={log.id}>
          <View style={styles.rowBetween}>
            <Badge label={log.action} tone="primary" />
            <Text style={{ fontSize: 11, color: palette.textMuted }}>{log.timestamp}</Text>
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{log.target}</Text>
          <Text style={{ fontSize: 12, color: palette.textMuted }}>
            {log.actor}: {log.details}
          </Text>
        </Card>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowGap: { flexDirection: 'row', gap: 8, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', marginTop: 4 },
});
