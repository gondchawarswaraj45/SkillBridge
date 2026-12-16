import { useMutation, useQuery } from '@tanstack/react-query';
import { checkBackendHealth } from '@/services/api';
import { marketplaceService } from '@/services/marketplace.service';
import { aiService, type AiExecutionMeta } from '@/services/ai.service';
import type { FreelancerDirectoryItem, Job } from '@/types/appTypes';

export const QUERY_KEYS = {
  health: ['backend', 'health'] as const,
  projects: ['marketplace', 'projects'] as const,
  freelancers: ['marketplace', 'freelancers'] as const,
};

export function useBackendHealthQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.health,
    queryFn: () => checkBackendHealth(),
    staleTime: 60_000,
    retry: 0,
  });
}

export function useProjectsQuery(fallbackJobs: () => Job[]) {
  return useQuery({
    queryKey: QUERY_KEYS.projects,
    queryFn: () => marketplaceService.getProjects(fallbackJobs),
    staleTime: 30_000,
    retry: 0,
  });
}

export function useFreelancersQuery(fallbackFreelancers: () => FreelancerDirectoryItem[]) {
  return useQuery({
    queryKey: QUERY_KEYS.freelancers,
    queryFn: () => marketplaceService.getFreelancers(fallbackFreelancers),
    staleTime: 30_000,
    retry: 0,
  });
}

export function useAiResumeMutation() {
  return useMutation<
    AiExecutionMeta<Awaited<ReturnType<typeof aiService.analyzeResume>>['data']>,
    Error,
    { inputText: string; targetRole?: string }
  >({
    mutationFn: ({ inputText, targetRole }) => aiService.analyzeResume(inputText, targetRole),
  });
}

export function useAiScopeMutation() {
  return useMutation<
    AiExecutionMeta<string>,
    Error,
    { title: string; category?: string; skills?: string[] }
  >({
    mutationFn: ({ title, category, skills }) =>
      aiService.generateProjectScope(title, category, skills),
  });
}

export function useAiProposalMutation() {
  return useMutation<
    AiExecutionMeta<string>,
    Error,
    { projectTitle: string; draft: string; skills: string[] }
  >({
    mutationFn: ({ projectTitle, draft, skills }) =>
      aiService.improveProposal(projectTitle, draft, skills),
  });
}

export function useAiBudgetMutation() {
  return useMutation<
    AiExecutionMeta<Awaited<ReturnType<typeof aiService.estimateBudgetAndTimeline>>['data']>,
    Error,
    { category: string; complexity: 'LOW' | 'MEDIUM' | 'HIGH'; featureCount: number }
  >({
    mutationFn: ({ category, complexity, featureCount }) =>
      aiService.estimateBudgetAndTimeline(category, complexity, featureCount),
  });
}

export function useAiScamRiskMutation() {
  return useMutation<
    AiExecutionMeta<Awaited<ReturnType<typeof aiService.analyzeProjectScamRisk>>['data']>,
    Error,
    { description: string; budget: number }
  >({
    mutationFn: ({ description, budget }) => aiService.analyzeProjectScamRisk(description, budget),
  });
}
