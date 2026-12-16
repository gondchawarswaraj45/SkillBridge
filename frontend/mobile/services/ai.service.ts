import type { MobileScamAnalysis } from '../types/mobileTypes';
import { mobileApiRequest, MobileHttpError, type MobileDataSource } from './api';

export interface MobileAiRunMeta<T> {
  data: T;
  source: MobileDataSource;
  latencyMs: number;
}

function buildLocalToolFallback(tool: string, prompt: string): string {
  const clean = prompt.trim() || 'Full-Stack Spring Boot & React Native Marketplace';
  const lowerTool = tool.toLowerCase();

  if (lowerTool.includes('resume')) {
    return `ATS Match Score: 92/100\nDetected Core Skills: Java, Spring Boot, React Native, TypeScript, MySQL\nRecommended Addition: Add measurable latency/throughput KPIs (+8% recruiter score).`;
  }
  if (lowerTool.includes('proposal')) {
    return `Tailored Pitch Draft for "${clean}":\nHello team, I can deliver "${clean}" in structured escrow milestones with automated unit/API tests, responsive web/mobile screens, and weekly live demos.`;
  }
  if (lowerTool.includes('budget')) {
    return `Recommended Budget Band for "${clean}":\n• $3,800 – $5,600 USD (Mid-Senior Fixed Escrow)\n• Phase 1: Architecture (30%) | Phase 2: Core Engineering (45%) | Phase 3: QA & Deployment (25%)`;
  }
  if (lowerTool.includes('timeline')) {
    return `Recommended Delivery Schedule for "${clean}":\n• Weeks 1-2: DB Schemas & Auth Security\n• Weeks 3-4: API Controllers & UI Screens\n• Week 5: Integration Testing & Release Sign-Off`;
  }
  if (lowerTool.includes('skill')) {
    return `Skill Gap Scan:\n• Covered: TypeScript, React, REST APIs\n• High-Impact Next Skills: Kubernetes Autoscaling, WebSocket STOMP Fan-out (+14% match rate).`;
  }
  return `AI Generated Brief for "${clean}":\nStructured 4-milestone execution blueprint with automated escrow protection, Kanban task roadmap, and QA acceptance gates.`;
}

function buildLocalScamRisk(
  description: string,
  requirements: string,
  budget: number,
  verifiedClient: boolean
): MobileScamAnalysis {
  const lower = `${description}\n${requirements}`.toLowerCase();
  const suspiciousKeywords = [
    'telegram',
    'whatsapp',
    'wire transfer',
    'crypto only',
    'free test work',
    'gift card',
    'outside platform',
  ];
  const suspiciousWording = suspiciousKeywords.filter((k) => lower.includes(k));
  const paymentFlags = suspiciousWording.map((k) => `Payment/off-platform trigger: "${k}"`);
  if (budget > 0 && budget < 100) {
    paymentFlags.push(`Budget ($${budget}) is unusually low for production work.`);
  }

  const redFlags = [...suspiciousWording.map((w) => `Detected keyword "${w}"`)];
  if (!verifiedClient) {
    redFlags.push('Client account is unverified / lacks escrow history.');
  }

  const riskScore = Math.min(
    99,
    12 +
      suspiciousWording.length * 24 +
      (!verifiedClient ? 18 : 0) +
      (budget > 0 && budget < 100 ? 14 : 0)
  );
  const severity: 'LOW' | 'MEDIUM' | 'HIGH' =
    riskScore >= 65 ? 'HIGH' : riskScore >= 35 ? 'MEDIUM' : 'LOW';

  return {
    riskScore,
    severity,
    suspiciousWording,
    paymentFlags: paymentFlags.length
      ? paymentFlags
      : ['No off-platform payment evasion triggers found.'],
    redFlags: redFlags.length ? redFlags : ['No major scam red flags detected.'],
    recommendations:
      severity === 'LOW'
        ? ['Standard milestone escrow protection is safe for starting work.']
        : [
            'Never share code before SkillBridge Milestone Escrow is marked FUNDED.',
            'Keep all messages and files inside SkillBridge Workspace.',
            'Escalate this listing via Report Suspicious Activity.',
          ],
  };
}

export const mobileAiService = {
  async executeTool(tool: string, prompt: string): Promise<MobileAiRunMeta<string>> {
    const start = Date.now();
    try {
      const result = await mobileApiRequest<{ output: string }>('/ai/assistant', {
        method: 'POST',
        body: { tool, prompt },
        timeoutMs: 18000,
      });
      return {
        data: result.output,
        source: 'LIVE_API',
        latencyMs: Math.max(1, Date.now() - start),
      };
    } catch (err) {
      if (err instanceof MobileHttpError && err.status === 429) {
        throw new Error('AI Gateway rate limit reached. Please wait a few seconds before retrying.');
      }
      return {
        data: buildLocalToolFallback(tool, prompt),
        source: 'LOCAL_FALLBACK',
        latencyMs: Math.max(1, Date.now() - start),
      };
    }
  },

  async analyzeScamRisk(
    description: string,
    requirements: string,
    budget: number,
    verifiedClient: boolean
  ): Promise<MobileAiRunMeta<MobileScamAnalysis>> {
    const start = Date.now();
    try {
      const result = await mobileApiRequest<MobileScamAnalysis>('/ai/scam-risk', {
        method: 'POST',
        body: { description, requirements, budget, verifiedClient },
        timeoutMs: 15000,
      });
      return {
        data: result,
        source: 'LIVE_API',
        latencyMs: Math.max(1, Date.now() - start),
      };
    } catch (err) {
      if (err instanceof MobileHttpError && err.status === 429) {
        throw new Error('Scam Guard rate limit reached. Retry in a few seconds.');
      }
      return {
        data: buildLocalScamRisk(description, requirements, budget, verifiedClient),
        source: 'LOCAL_FALLBACK',
        latencyMs: Math.max(1, Date.now() - start),
      };
    }
  },
};
