import { useState, useEffect } from 'react';
import { readStorage, writeStorage, STORAGE_KEYS } from '@/services/storage';
import { useApp } from '@/context/AppContext';
import type { AvailabilityStatus } from '@skillbridge/shared';
import type { AiResumeAnalysisResult } from '@/services/ai.service';

export interface EmploymentRecord {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate: string;
}

export interface EducationRecord {
  id: string;
  university: string;
  degree: string;
  certification: string;
}

export interface PortfolioDraftItem {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  imageUrl?: string;
  githubUrl: string;
  liveUrl: string;
  contribution: string;
}

export interface FreelancerOnboardingDraft {
  avatarUrl: string;
  fullName: string;
  location: string;
  dob: string;
  professionalTitle: string;
  bio: string;
  contactPhone: string;
  contactEmail: string;
  primarySkills: string[];
  secondarySkills: string[];
  technicalSkills: string[];
  skillProficiency: 'Intermediate' | 'Advanced' | 'Expert';
  experienceYears: number;
  employments: EmploymentRecord[];
  educations: EducationRecord[];
  resumeFileName: string;
  resumeSize: string;
  resumeSkipped: boolean;
  resumeAnalysis: AiResumeAnalysisResult | null;
  portfolioItems: PortfolioDraftItem[];
  githubConnected: boolean;
  githubHandle: string;
  linkedinConnected: boolean;
  linkedinUrl: string;
  hourlyRate: number;
  preferredBudget: string;
  availability: AvailabilityStatus;
  workingHours: string;
  preferredCategories: string[];
  workMode: 'Remote' | 'Hybrid' | 'On-Site';
}

export interface ClientOnboardingDraft {
  fullName: string;
  avatarUrl: string;
  contactPhone: string;
  contactEmail: string;
  personalLocation: string;
  companyName: string;
  website: string;
  industry: string;
  companySize: string;
  companyDescription: string;
  companyLogoName: string;
  businessLocation: string;
  preferredSkills: string[];
  projectCategories: string[];
  typicalBudget: string;
  preferredExperience: 'Entry' | 'Intermediate' | 'Expert';
  hiringRequirements: string;
}

interface OnboardingDraftBundle {
  freelancer: FreelancerOnboardingDraft;
  client: ClientOnboardingDraft;
}

export function useOnboardingDrafts() {
  const { freelancerProfile, clientProfile, currentUser } = useApp();

  const [bundle, setBundle] = useState<OnboardingDraftBundle>(() => {
    const defaultBundle: OnboardingDraftBundle = {
      freelancer: {
        avatarUrl: '',
        fullName: freelancerProfile.fullName || currentUser.name,
        location: freelancerProfile.location || 'Bengaluru, India',
        dob: '',
        professionalTitle: freelancerProfile.professionalTitle || 'Full Stack Software Engineer',
        bio: freelancerProfile.description || '',
        contactPhone: '+91 98230 00000',
        contactEmail: freelancerProfile.email || currentUser.email,
        primarySkills: freelancerProfile.skills.slice(0, 3),
        secondarySkills: ['Tailwind CSS', 'REST API'],
        technicalSkills: freelancerProfile.skills,
        skillProficiency: 'Expert',
        experienceYears: freelancerProfile.experienceYears || 5,
        employments: [
          {
            id: 'emp-1',
            company: 'CloudScale Technologies',
            title: 'Senior Full Stack Engineer',
            startDate: '2022-04',
            endDate: 'Present',
          },
        ],
        educations: [
          {
            id: 'edu-1',
            university: 'Pune Institute of Engineering',
            degree: 'B.E. Computer Engineering',
            certification: 'AWS Certified Developer',
          },
        ],
        resumeFileName: freelancerProfile.resumeFileName || '',
        resumeSize: '412 KB',
        resumeSkipped: false,
        resumeAnalysis: null,
        portfolioItems: freelancerProfile.portfolio.map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          technologies: ['React', 'TypeScript', 'Spring Boot'],
          githubUrl: p.url,
          liveUrl: p.url,
          contribution: 'Lead architecture, REST API development & UI components',
        })),
        githubConnected: Boolean(freelancerProfile.githubUrl),
        githubHandle: 'swaraj-dev',
        linkedinConnected: Boolean(freelancerProfile.linkedinUrl),
        linkedinUrl: freelancerProfile.linkedinUrl || 'https://linkedin.com/in/swaraj',
        hourlyRate: freelancerProfile.hourlyRate || 85,
        preferredBudget: '$3,000 – $8,000',
        availability: freelancerProfile.availability || 'AVAILABLE',
        workingHours: '30-40 hrs/week',
        preferredCategories: ['Web Development', 'AI & Machine Learning'],
        workMode: 'Remote',
      },
      client: {
        fullName: clientProfile.contactName || currentUser.name,
        avatarUrl: '',
        contactPhone: '+1 415 555 0199',
        contactEmail: clientProfile.email || currentUser.email,
        personalLocation: clientProfile.location || 'San Francisco, USA',
        companyName: clientProfile.companyName || 'Apex Financial Labs',
        website: clientProfile.website || 'https://apexlabs.example',
        industry: clientProfile.industry || 'Software & FinTech',
        companySize: clientProfile.companySize || '11-50 Employees',
        companyDescription: clientProfile.companyDescription || '',
        companyLogoName: 'apex-logo.png',
        businessLocation: clientProfile.location || 'San Francisco, USA',
        preferredSkills: ['React', 'TypeScript', 'Java', 'Spring Boot'],
        projectCategories: ['Web Development', 'Cloud Computing'],
        typicalBudget: '$5,000 – $15,000',
        preferredExperience: 'Expert',
        hiringRequirements: 'Weekly milestone demos, clean TypeScript/Java code, and escrow milestone deliverables.',
      },
    };

    return readStorage<OnboardingDraftBundle>(STORAGE_KEYS.ONBOARDING_DRAFTS, defaultBundle);
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ONBOARDING_DRAFTS, bundle);
  }, [bundle]);

  const updateFreelancerDraft = (patch: Partial<FreelancerOnboardingDraft>) => {
    setBundle((prev) => ({
      ...prev,
      freelancer: { ...prev.freelancer, ...patch },
    }));
  };

  const updateClientDraft = (patch: Partial<ClientOnboardingDraft>) => {
    setBundle((prev) => ({
      ...prev,
      client: { ...prev.client, ...patch },
    }));
  };

  return {
    freelancerDraft: bundle.freelancer,
    clientDraft: bundle.client,
    updateFreelancerDraft,
    updateClientDraft,
  };
}
