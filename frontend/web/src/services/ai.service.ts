import axios from 'axios';
import type { ApiResponse } from '@skillbridge/shared';
import {
  apiClient,
  unwrapApiResponse,
  type DataSourceMode,
} from '@/services/api';
import {
  mockAiEngine,
  type AiBudgetEstimateResult,
  type AiResumeAnalysisResult,
  type AiScamAnalysisResult,
} from '@/services/mockAiEngine';

export type {
  AiBudgetEstimateResult,
  AiResumeAnalysisResult,
  AiScamAnalysisResult,
};

export interface AiExecutionMeta<T> {
  data: T;
  source: DataSourceMode;
  latencyMs: number;
  model: string;
  rateLimitRemaining?: number;
  fallbackReason?: string;
}

export class AiRateLimitError extends Error {
  retryAfterSeconds: number;

  constructor(message: string, retryAfterSeconds = 30) {
    super(message);
    this.name = 'AiRateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

async function callAiProxy<T>(
  endpoint: string,
  payload: Record<string, unknown>,
  fallbackFactory: () => T
): Promise<AiExecutionMeta<T>> {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    const response = await apiClient.post<ApiResponse<T>>(endpoint, payload, {
      skipGlobalErrorRedirect: true,
      timeout: 20000,
    });
    const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const headerModel = response.headers?.['x-ai-model'] as string | undefined;
    const rateHeader = response.headers?.['x-ratelimit-remaining'] as string | undefined;

    return {
      data: unwrapApiResponse(response.data),
      source: 'LIVE_API',
      latencyMs: Math.max(1, Math.round(endedAt - startedAt)),
      model: headerModel || 'skillbridge-ai-gateway',
      rateLimitRemaining: rateHeader ? Number(rateHeader) : undefined,
    };
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 429) {
      const retryHeader = err.response.headers?.['retry-after'];
      const retryAfter = retryHeader ? Number(retryHeader) || 30 : 30;
      throw new AiRateLimitError(
        `AI gateway rate limit reached. Please retry in ${retryAfter}s.`,
        retryAfter
      );
    }

    const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      data: fallbackFactory(),
      source: 'LOCAL_FALLBACK',
      latencyMs: Math.max(1, Math.round(endedAt - startedAt)),
      model: 'skillbridge-deterministic-fallback-v1',
      fallbackReason:
        err instanceof Error ? err.message : 'Backend AI gateway unavailable',
    };
  }
}

export interface CareerCoachResult {
  adviceMarkdown: string;
  actionChecklist: string[];
  projectedRateBoostPercent: number;
}

export interface ProfileOptimizeResult {
  improvedHeadline: string;
  improvedBio: string;
  visibilityScoreBefore: number;
  visibilityScoreAfter: number;
  recommendedTags: string[];
}

export interface TalentMatchCandidate {
  freelancerId: number;
  matchScore: number;
  matchedSkills: string[];
  rationale: string;
}

export const aiService = {
  async analyzeResume(
    inputText: string,
    targetRole = 'Full-Stack Software Engineer'
  ): Promise<AiExecutionMeta<AiResumeAnalysisResult>> {
    return callAiProxy(
      '/ai/resume-analysis',
      { inputText, targetRole },
      () => mockAiEngine.analyzeResume(inputText, targetRole)
    );
  },

  async generateProjectScope(
    title: string,
    category = 'Web Development',
    skills: string[] = ['React', 'Spring Boot', 'MySQL']
  ): Promise<AiExecutionMeta<string>> {
    return callAiProxy(
      '/ai/project-scope',
      { title, category, skills },
      () => mockAiEngine.generateProjectScope(title, category, skills)
    );
  },

  async improveProposal(
    projectTitle: string,
    draft: string,
    skills: string[]
  ): Promise<AiExecutionMeta<string>> {
    return callAiProxy(
      '/ai/proposal-improve',
      { projectTitle, draft, skills },
      () => mockAiEngine.improveProposal(projectTitle, draft, skills)
    );
  },

  async estimateBudgetAndTimeline(
    category: string,
    complexity: 'LOW' | 'MEDIUM' | 'HIGH',
    featureCount: number
  ): Promise<AiExecutionMeta<AiBudgetEstimateResult>> {
    return callAiProxy(
      '/ai/budget-estimate',
      { category, complexity, featureCount },
      () => mockAiEngine.estimateBudgetAndTimeline(category, complexity, featureCount)
    );
  },

  async analyzeProjectScamRisk(
    description: string,
    budget: number
  ): Promise<AiExecutionMeta<AiScamAnalysisResult>> {
    return callAiProxy(
      '/ai/scam-risk',
      { description, budget },
      () => mockAiEngine.analyzeProjectScamRisk(description, budget)
    );
  },

  async runCareerCoach(
    roleTitle: string,
    skills: string[],
    goalPrompt: string
  ): Promise<AiExecutionMeta<CareerCoachResult>> {
    return callAiProxy(
      '/ai/career-coach',
      { roleTitle, skills, goalPrompt },
      () => ({
        adviceMarkdown: `For a **${roleTitle}** focused on *${goalPrompt || 'higher-value contracts'}*, anchor proposals on measurable SLA outcomes rather than hourly billing. Highlight ${skills.slice(0, 3).join(', ') || 'full-stack delivery'} paired with CI/CD automated verification.`,
        actionChecklist: [
          'Publish 2 architecture case studies with latency/revenue metrics',
          'Add milestone acceptance checklists directly inside proposals',
          'Target multi-sprint retainers in Fintech and SaaS categories',
        ],
        projectedRateBoostPercent: 22,
      })
    );
  },

  async optimizeProfile(
    headline: string,
    bio: string,
    skills: string[]
  ): Promise<AiExecutionMeta<ProfileOptimizeResult>> {
    return callAiProxy(
      '/ai/profile-optimize',
      { headline, bio, skills },
      () => ({
        improvedHeadline: headline
          ? `${headline} | Production Architecture & Milestone Delivery`
          : 'Senior Full-Stack Engineer | React, Spring Boot & Cloud Escrow Systems',
        improvedBio: `${bio.trim() || 'Experienced engineer delivering scalable platforms.'} Proven record across ${skills.slice(0, 4).join(', ') || 'TypeScript, Java, SQL'}, automated test coverage, and zero-downtime releases.`,
        visibilityScoreBefore: 71,
        visibilityScoreAfter: 93,
        recommendedTags: Array.from(new Set([...skills.slice(0, 4), 'CI/CD', 'System Design'])),
      })
    );
  },

  async matchTalentForProject(
    projectTitle: string,
    requiredSkills: string[]
  ): Promise<AiExecutionMeta<TalentMatchCandidate[]>> {
    return callAiProxy(
      '/ai/talent-match',
      { projectTitle, requiredSkills },
      () => [
        {
          freelancerId: 101,
          matchScore: 95,
          matchedSkills: requiredSkills.slice(0, 3),
          rationale: `Strong domain overlap with ${projectTitle} and 99% on-time milestone release record.`,
        },
        {
          freelancerId: 102,
          matchScore: 89,
          matchedSkills: requiredSkills.slice(0, 2),
          rationale: 'Verified enterprise portfolio and active availability.',
        },
      ]
    );
  },
};
