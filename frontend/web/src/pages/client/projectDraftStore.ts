import { readStorage, writeStorage, removeStorage } from '@/services/storage';

export interface ProjectWizardDraft {
  editingJobId?: number;
  title: string;
  category: string;
  projectType: 'Fixed Price (Escrow)' | 'Hourly';
  overview: string;
  objectives: string;
  detailedRequirements: string;
  expectedOutcomes: string;
  primarySkills: string[];
  secondarySkills: string[];
  experienceLevel: 'Entry' | 'Intermediate' | 'Expert';
  budgetMin: number;
  budgetMax: number;
  startDate: string;
  deadline: string;
  estimatedDuration: string;
  attachments: { id: string; name: string; size: string; type: string }[];
}

const WIZARD_DRAFT_KEY = 'skillbridge_client_project_wizard_v3';

export const DEFAULT_PROJECT_DRAFT: ProjectWizardDraft = {
  title: '',
  category: 'Web Development',
  projectType: 'Fixed Price (Escrow)',
  overview: '',
  objectives: '',
  detailedRequirements: '',
  expectedOutcomes: '',
  primarySkills: ['React', 'TypeScript'],
  secondarySkills: ['Docker'],
  experienceLevel: 'Expert',
  budgetMin: 3500,
  budgetMax: 5500,
  startDate: '2026-12-20',
  deadline: '2027-02-01',
  estimatedDuration: '1-3 months',
  attachments: [],
};

export function loadProjectWizardDraft(): ProjectWizardDraft {
  return readStorage<ProjectWizardDraft>(WIZARD_DRAFT_KEY, DEFAULT_PROJECT_DRAFT);
}

export function saveProjectWizardDraft(draft: ProjectWizardDraft): void {
  writeStorage(WIZARD_DRAFT_KEY, draft);
}

export function clearProjectWizardDraft(): void {
  removeStorage(WIZARD_DRAFT_KEY);
}
