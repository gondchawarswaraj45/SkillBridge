import { readStorage, writeStorage, removeStorage } from '@/services/storage';

export interface ProposedMilestoneDraft {
  id: string;
  title: string;
  amount: number;
  duration: string;
}

export interface ProposalDraft {
  jobId: number;
  coverLetter: string;
  proposedBudget: number;
  duration: string;
  relevantExperience: string;
  attachments: { id: string; name: string; size: string; type: string }[];
  milestonesPlan: ProposedMilestoneDraft[];
  qualityScore: number;
  savedAt?: string;
}

const KEY_PREFIX = 'skillbridge_proposal_draft_v3_';

export function loadProposalDraft(jobId: number, fallback: ProposalDraft): ProposalDraft {
  return readStorage<ProposalDraft>(`${KEY_PREFIX}${jobId}`, fallback);
}

export function saveProposalDraft(jobId: number, draft: ProposalDraft): void {
  writeStorage(`${KEY_PREFIX}${jobId}`, {
    ...draft,
    savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });
}

export function clearProposalDraft(jobId: number): void {
  removeStorage(`${KEY_PREFIX}${jobId}`);
}
