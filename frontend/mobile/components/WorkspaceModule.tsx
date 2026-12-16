import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import {
  ScreenContainer,
  AppHeader,
  Card,
  Badge,
  FilterChip,
  PrimaryButton,
  FieldInput,
  StatTile,
} from './ui';
import { TaskColumnKey, useMobileApp } from '../context/MobileAppContext';

type SectionId =
  | 'overview'
  | 'contract'
  | 'milestones'
  | 'kanban'
  | 'deliverables'
  | 'revisions'
  | 'files'
  | 'activity'
  | 'completion';

const COLUMNS: TaskColumnKey[] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'];

export const WorkspaceModule: React.FC<{
  contractIdParam?: string;
  role: 'client' | 'freelancer';
}> = ({ contractIdParam, role }) => {
  const {
    palette,
    contracts,
    milestones,
    tasks,
    workspaceFiles,
    workspaceActivities,
    fundMilestone,
    startMilestone,
    addMilestone,
    submitMilestoneWork,
    requestMilestoneRevision,
    resubmitMilestoneWork,
    approveMilestone,
    moveTask,
    addTask,
    addTaskComment,
    deleteTask,
    uploadWorkspaceFile,
    deleteWorkspaceFile,
    completeContract,
  } = useMobileApp();

  const contract = contracts.find((c) => String(c.id) === contractIdParam) || contracts[0];
  const cid = contract.id;

  const ownedMilestones = milestones.filter((m) => m.contractId === cid);
  const effContractId = ownedMilestones.length > 0 ? cid : 1;
  const contractMilestones =
    ownedMilestones.length > 0 ? ownedMilestones : milestones.filter((m) => m.contractId === 1);

  const [section, setSection] = useState<SectionId>('overview');

  // Kanban states
  const [activeCol, setActiveCol] = useState<TaskColumnKey>('IN_PROGRESS');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [taskComment, setTaskComment] = useState('');

  // Add Milestone states (Client)
  const [msTitle, setMsTitle] = useState('');
  const [msAmount, setMsAmount] = useState('1200');
  const [msDate, setMsDate] = useState('Due Dec 20, 2026');

  // Submit Work states (Freelancer)
  const [submitTargetNum, setSubmitTargetNum] = useState<number>(
    contractMilestones.find((m) => m.status === 'IN_PROGRESS' || m.status === 'FUNDED')?.num ||
      contractMilestones[0]?.num ||
      1
  );
  const [submitDesc, setSubmitDesc] = useState('Completed full implementation and unit verification.');
  const [submitGithub, setSubmitGithub] = useState('https://github.com/gondchawarswaraj45/SkillBridge');
  const [submitDemo, setSubmitDemo] = useState('https://demo.skillbridge.dev');
  const [submitFile, setSubmitFile] = useState('Release_Build_Notes.pdf');

  // Revision states
  const [revNotes, setRevNotes] = useState('Include Swagger annotations and integration test logs.');
  const [revDeadline, setRevDeadline] = useState('Nov 18, 2026');
  const [resubmitNotes, setResubmitNotes] = useState('Updated APIs and added unit coverage per feedback.');

  // Completion Review states
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('Outstanding execution and clean milestone discipline.');

  // File upload state
  const [newFileName, setNewFileName] = useState('Sprint_Architecture_Notes.pdf');

  const contractTasks = tasks.filter((t) => t.contractId === effContractId);
  const contractFiles = workspaceFiles.filter((f) => f.contractId === cid);
  const contractActivities = workspaceActivities.filter((a) => a.contractId === cid);

  const sections: { id: SectionId; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'contract', label: 'Contract' },
    { id: 'milestones', label: 'Milestones' },
    { id: 'kanban', label: 'Kanban' },
    { id: 'deliverables', label: role === 'client' ? 'Review Work' : 'Submit Work' },
    { id: 'revisions', label: 'Revisions' },
    { id: 'files', label: 'Files' },
    { id: 'activity', label: 'Activity' },
    ...(role === 'client' ? [{ id: 'completion' as SectionId, label: 'Completion' }] : []),
  ];

  const completedCount = contractMilestones.filter((m) => m.status === 'COMPLETED').length;

  return (
    <ScreenContainer>
      <AppHeader title={contract.title} subtitle={`${role.toUpperCase()} WORKSPACE · #${contract.id}`} />

      <View style={[styles.tabWrap, { borderBottomColor: palette.border, backgroundColor: palette.card }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
          {sections.map((s) => (
            <FilterChip
              key={s.id}
              label={s.label}
              active={section === s.id}
              onPress={() => setSection(s.id)}
            />
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {section === 'overview' && (
          <View style={styles.stack}>
            <View style={styles.row}>
              <StatTile label="Budget" value={`$${contract.amount.toLocaleString()}`} accent={palette.primary} />
              <StatTile label="Escrow" value={`$${contract.escrowLocked.toLocaleString()}`} accent={palette.success} />
              <StatTile label="Milestones" value={`${completedCount}/${contractMilestones.length}`} accent={palette.secondary} />
            </View>
            <Card>
              <Badge label={`${contract.progress}% COMPLETE · ${contract.status}`} tone="primary" />
              <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{contract.title}</Text>
              <Text style={{ fontSize: 12, color: palette.textMuted }}>
                Client: {contract.clientName} · Specialist: {contract.freelancerName}
              </Text>
              <Text style={{ fontSize: 12, color: palette.text, lineHeight: 18 }}>
                {contract.scopeSummary}
              </Text>
            </Card>
          </View>
        )}

        {section === 'contract' && (
          <Card>
            <Badge label={`CONTRACT #${contract.id} · ${contract.status}`} tone="secondary" />
            <Text style={{ fontSize: 16, fontWeight: '800', color: palette.text }}>{contract.title}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              Started: {contract.startedAt} · Due: {contract.dueDate}
            </Text>
            <Text style={{ fontSize: 13, color: palette.text }}>{contract.scopeSummary}</Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>{contract.paymentTerms}</Text>
            {contractMilestones.map((m) => (
              <View key={m.id} style={[styles.inlineRow, { borderColor: palette.border }]}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: palette.text, flex: 1 }}>
                  #{m.num} {m.title}
                </Text>
                <Badge label={`$${m.amount} · ${m.status}`} tone="neutral" />
              </View>
            ))}
          </Card>
        )}

        {section === 'milestones' && (
          <View style={styles.stack}>
            {role === 'client' && (
              <Card>
                <Text style={{ fontSize: 14, fontWeight: '800', color: palette.text }}>Add Contract Milestone</Text>
                <FieldInput label="Title" value={msTitle} onChangeText={setMsTitle} placeholder="e.g., Security Audit" />
                <FieldInput label="Escrow Amount ($)" value={msAmount} onChangeText={setMsAmount} keyboardType="numeric" />
                <FieldInput label="Target Deadline" value={msDate} onChangeText={setMsDate} />
                <PrimaryButton
                  label="+ Add Milestone"
                  onPress={() => {
                    if (!msTitle.trim()) return;
                    addMilestone(effContractId, {
                      title: msTitle.trim(),
                      description: 'Added in mobile workspace.',
                      amount: Number(msAmount) || 1000,
                      date: msDate,
                    });
                    setMsTitle('');
                  }}
                />
              </Card>
            )}

            {contractMilestones.map((m) => (
              <Card key={m.id}>
                <View style={styles.rowBetween}>
                  <Badge
                    label={`#${m.num} · ${m.status}`}
                    tone={
                      m.status === 'COMPLETED'
                        ? 'success'
                        : m.status === 'REVISION_REQUESTED'
                        ? 'danger'
                        : m.status === 'UNDER_REVIEW' || m.status === 'RESUBMITTED'
                        ? 'warning'
                        : 'primary'
                    }
                  />
                  <Text style={{ fontWeight: '800', color: palette.text }}>${m.amount.toLocaleString()}</Text>
                </View>
                <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{m.title}</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>
                  {m.date} · {m.description}
                </Text>

                {role === 'client' && m.status === 'PENDING' && (
                  <PrimaryButton
                    label={`Fund Escrow ($${m.amount})`}
                    onPress={() => fundMilestone(effContractId, m.num)}
                  />
                )}
                {role === 'freelancer' && m.status === 'FUNDED' && (
                  <PrimaryButton
                    label="Start Milestone Work"
                    onPress={() => startMilestone(effContractId, m.num)}
                  />
                )}
                {role === 'freelancer' && m.status === 'IN_PROGRESS' && (
                  <PrimaryButton
                    label="Submit Deliverable →"
                    variant="secondary"
                    onPress={() => {
                      setSubmitTargetNum(m.num);
                      setSection('deliverables');
                    }}
                  />
                )}
                {role === 'client' && (m.status === 'UNDER_REVIEW' || m.status === 'RESUBMITTED') && (
                  <PrimaryButton
                    label={`Approve & Pay $${m.amount}`}
                    variant="success"
                    onPress={() => approveMilestone(effContractId, m.num)}
                  />
                )}
              </Card>
            ))}
          </View>
        )}

        {section === 'kanban' && (
          <View style={styles.stack}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
              {COLUMNS.map((col) => {
                const count = contractTasks.filter((t) => t.column === col).length;
                return (
                  <FilterChip
                    key={col}
                    label={`${col.replace('_', ' ')} (${count})`}
                    active={activeCol === col}
                    onPress={() => setActiveCol(col)}
                  />
                );
              })}
            </ScrollView>

            <Card>
              <FieldInput label="Quick Add Task to To Do" value={newTaskTitle} onChangeText={setNewTaskTitle} placeholder="Implement WebSocket notifications..." />
              <PrimaryButton
                label="+ Create Kanban Task"
                onPress={() => {
                  if (!newTaskTitle.trim()) return;
                  addTask({
                    contractId: effContractId,
                    title: newTaskTitle.trim(),
                    description: 'Added via mobile Kanban board.',
                    priority: 'MEDIUM',
                    milestone: `Milestone ${contractMilestones[0]?.num || 1}`,
                    dueDate: 'Nov 20',
                  });
                  setNewTaskTitle('');
                  setActiveCol('TODO');
                }}
              />
            </Card>

            {contractTasks
              .filter((t) => t.column === activeCol)
              .map((t) => {
                const idx = COLUMNS.indexOf(t.column);
                return (
                  <Card key={t.id}>
                    <View style={styles.rowBetween}>
                      <Badge label={`${t.id} · ${t.priority}`} tone={t.priority === 'CRITICAL' ? 'danger' : 'primary'} />
                      <Text style={{ fontSize: 11, color: palette.textMuted }}>Due {t.dueDate}</Text>
                    </View>
                    <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{t.title}</Text>
                    <Text style={{ fontSize: 12, color: palette.textMuted }}>{t.description}</Text>

                    {t.comments.map((c) => (
                      <Text key={c.id} style={{ fontSize: 11, color: palette.textMuted }}>
                        • {c.author}: {c.text}
                      </Text>
                    ))}

                    <View style={styles.row}>
                      <FieldInput
                        label=""
                        placeholder="Add comment..."
                        value={taskComment}
                        onChangeText={setTaskComment}
                        style={{ flex: 1, marginBottom: 0 }}
                      />
                      <PrimaryButton
                        label="Post"
                        variant="outline"
                        onPress={() => {
                          if (taskComment.trim()) {
                            addTaskComment(t.id, taskComment);
                            setTaskComment('');
                          }
                        }}
                      />
                    </View>

                    <View style={styles.row}>
                      {idx > 0 && (
                        <PrimaryButton
                          label="← Move Left"
                          variant="outline"
                          onPress={() => moveTask(t.id, COLUMNS[idx - 1])}
                          style={{ flex: 1 }}
                        />
                      )}
                      {idx < COLUMNS.length - 1 && (
                        <PrimaryButton
                          label="Advance →"
                          onPress={() => moveTask(t.id, COLUMNS[idx + 1])}
                          style={{ flex: 1 }}
                        />
                      )}
                      <PrimaryButton
                        label="Del"
                        variant="danger"
                        onPress={() => deleteTask(t.id)}
                      />
                    </View>
                  </Card>
                );
              })}
          </View>
        )}

        {section === 'deliverables' && role === 'freelancer' && (
          <Card>
            <Badge label={`SUBMIT DELIVERABLE · MILESTONE #${submitTargetNum}`} tone="primary" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
              {contractMilestones.filter((m) => m.status !== 'COMPLETED').map((m) => (
                <FilterChip
                  key={m.id}
                  label={`#${m.num} (${m.status})`}
                  active={submitTargetNum === m.num}
                  onPress={() => setSubmitTargetNum(m.num)}
                />
              ))}
            </ScrollView>
            <FieldInput
              label="Submission Description"
              value={submitDesc}
              onChangeText={setSubmitDesc}
              multiline
              numberOfLines={3}
              style={{ minHeight: 80, textAlignVertical: 'top' }}
            />
            <FieldInput label="GitHub Repository URL" value={submitGithub} onChangeText={setSubmitGithub} />
            <FieldInput label="Live Demo URL" value={submitDemo} onChangeText={setSubmitDemo} />
            <FieldInput label="Deliverable File Name" value={submitFile} onChangeText={setSubmitFile} />
            <PrimaryButton
              label="Submit Deliverable for Client Review"
              variant="success"
              onPress={() => {
                submitMilestoneWork(effContractId, submitTargetNum, {
                  description: submitDesc,
                  githubUrl: submitGithub,
                  liveDemoUrl: submitDemo,
                  files: submitFile.split(',').map((s) => s.trim()).filter(Boolean),
                });
                Alert.alert('Submitted!', `Milestone #${submitTargetNum} moved to UNDER REVIEW.`);
                setSection('milestones');
              }}
            />
          </Card>
        )}

        {section === 'deliverables' && role === 'client' && (
          <View style={styles.stack}>
            {contractMilestones
              .filter((m) => m.status === 'UNDER_REVIEW' || m.status === 'RESUBMITTED' || m.deliverableNotes)
              .map((m) => (
                <Card key={m.id}>
                  <Badge label={`Milestone #${m.num} · ${m.status}`} tone={m.status === 'COMPLETED' ? 'success' : 'warning'} />
                  <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{m.title}</Text>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>
                    {m.deliverableNotes || 'Deliverable uploaded.'}
                  </Text>
                  {m.githubUrl ? (
                    <Text style={{ fontSize: 11, color: palette.primary }}>{m.githubUrl}</Text>
                  ) : null}

                  {(m.status === 'UNDER_REVIEW' || m.status === 'RESUBMITTED') && (
                    <View style={styles.stack}>
                      <FieldInput label="Revision Feedback Notes" value={revNotes} onChangeText={setRevNotes} />
                      <FieldInput label="Revision Deadline" value={revDeadline} onChangeText={setRevDeadline} />
                      <View style={styles.row}>
                        <PrimaryButton
                          label="Request Revision"
                          variant="danger"
                          onPress={() => {
                            requestMilestoneRevision(effContractId, m.num, revNotes, revDeadline);
                            Alert.alert('Revision Sent', 'Freelancer notified.');
                          }}
                          style={{ flex: 1 }}
                        />
                        <PrimaryButton
                          label={`Approve ($${m.amount})`}
                          variant="success"
                          onPress={() => {
                            approveMilestone(effContractId, m.num);
                            Alert.alert('Approved!', `$${m.amount} released to freelancer.`);
                          }}
                          style={{ flex: 1 }}
                        />
                      </View>
                    </View>
                  )}
                </Card>
              ))}
          </View>
        )}

        {section === 'revisions' && (
          <View style={styles.stack}>
            {contractMilestones
              .filter((m) => m.status === 'REVISION_REQUESTED' || m.status === 'RESUBMITTED' || Boolean(m.revisionNotes))
              .map((m) => (
                <Card key={m.id}>
                  <Badge label={`Milestone #${m.num} · ${m.status}`} tone="danger" />
                  <Text style={{ fontSize: 15, fontWeight: '800', color: palette.text }}>{m.title}</Text>
                  {m.revisionNotes ? (
                    <Text style={{ fontSize: 12, color: palette.danger }}>
                      Required Changes ({m.revisionDeadline}): {m.revisionNotes}
                    </Text>
                  ) : null}
                  {role === 'freelancer' && m.status === 'REVISION_REQUESTED' && (
                    <View style={styles.stack}>
                      <FieldInput label="Revision Update Summary" value={resubmitNotes} onChangeText={setResubmitNotes} />
                      <PrimaryButton
                        label="Resubmit Revised Work"
                        variant="success"
                        onPress={() => {
                          resubmitMilestoneWork(effContractId, m.num, {
                            description: resubmitNotes,
                            githubUrl: submitGithub,
                            files: ['Revised_Package_v2.pdf'],
                          });
                          Alert.alert('Resubmitted', `Milestone #${m.num} resubmitted for client review.`);
                        }}
                      />
                    </View>
                  )}
                </Card>
              ))}
          </View>
        )}

        {section === 'files' && (
          <View style={styles.stack}>
            <Card>
              <FieldInput label="Upload Shared File Name" value={newFileName} onChangeText={setNewFileName} />
              <PrimaryButton
                label="+ Upload File to Vault"
                onPress={() => {
                  if (!newFileName.trim()) return;
                  uploadWorkspaceFile(cid, newFileName.trim(), '512 KB', 'Deliverable');
                  setNewFileName('');
                }}
              />
            </Card>
            {contractFiles.map((f) => (
              <Card key={f.id}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '800', color: palette.text }}>{f.name}</Text>
                    <Text style={{ fontSize: 11, color: palette.textMuted }}>
                      {f.category} · {f.size} · by {f.uploadedBy}
                    </Text>
                  </View>
                  <PrimaryButton
                    label="Delete"
                    variant="danger"
                    onPress={() => deleteWorkspaceFile(f.id)}
                    style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                  />
                </View>
              </Card>
            ))}
          </View>
        )}

        {section === 'activity' && (
          <View style={styles.stack}>
            {contractActivities.map((a) => (
              <Card key={a.id}>
                <View style={styles.rowBetween}>
                  <Badge label={a.type} tone="primary" />
                  <Text style={{ fontSize: 11, color: palette.textMuted }}>{a.timestamp}</Text>
                </View>
                <Text style={{ fontSize: 14, fontWeight: '800', color: palette.text }}>{a.title}</Text>
                <Text style={{ fontSize: 12, color: palette.textMuted }}>{a.description}</Text>
                <Text style={{ fontSize: 11, color: palette.secondary }}>
                  {a.actor} ({a.role})
                </Text>
              </Card>
            ))}
          </View>
        )}

        {section === 'completion' && role === 'client' && (
          <Card>
            <Badge label={`COMPLETION · ${contract.status}`} tone={contract.status === 'COMPLETED' ? 'success' : 'secondary'} />
            <Text style={{ fontSize: 17, fontWeight: '800', color: palette.text }}>
              Final Project Completion Sign-Off
            </Text>
            <Text style={{ fontSize: 12, color: palette.textMuted }}>
              Completed Milestones: {completedCount}/{contractMilestones.length} · Progress: {contract.progress}%
            </Text>

            <View style={styles.row}>
              {[1, 2, 3, 4, 5].map((s) => (
                <TouchableOpacity key={s} onPress={() => setRating(s)} style={{ padding: 4 }}>
                  <Text style={{ fontSize: 22, color: s <= rating ? palette.warning : palette.border }}>★</Text>
                </TouchableOpacity>
              ))}
            </View>

            <FieldInput
              label="Client Review Comment"
              value={reviewText}
              onChangeText={setReviewText}
              multiline
              numberOfLines={3}
              style={{ minHeight: 80, textAlignVertical: 'top' }}
            />
            <PrimaryButton
              label={contract.status === 'COMPLETED' ? 'Contract Completed ✓' : 'Confirm Project Completion & Submit Review'}
              variant="success"
              onPress={() => {
                completeContract(cid, rating, reviewText);
                Alert.alert('Completed!', 'Contract marked COMPLETED and review archived.');
              }}
            />
          </Card>
        )}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabWrap: { borderBottomWidth: 1, paddingVertical: 8 },
  tabBar: { paddingHorizontal: 14, gap: 8 },
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  stack: { gap: 12 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inlineRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTopWidth: 1, marginTop: 4 },
});
