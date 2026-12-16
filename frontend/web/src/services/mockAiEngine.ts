export interface AiResumeAnalysisResult {
  score: number;
  atsCompatibility: number;
  detectedSkills: string[];
  experienceSummary: string;
  educationSummary: string;
  keywords: string[];
  missingKeywords: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

export interface AiScamAnalysisResult {
  riskScore: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  redFlags: string[];
  suspiciousWording: string[];
  recommendations: string[];
}

export interface AiBudgetEstimateResult {
  minBudget: number;
  maxBudget: number;
  recommendedBudget: number;
  estimatedDuration: string;
  breakdown: Array<{ phase: string; percentage: number; amount: number }>;
}

export const mockAiEngine = {
  analyzeResume(inputText: string, targetRole = 'Full-Stack Software Engineer'): AiResumeAnalysisResult {
    const lower = inputText.toLowerCase();
    const candidateSkills = ['React', 'TypeScript', 'Java', 'Spring Boot', 'MySQL', 'Docker', 'Python', 'Tailwind CSS', 'AWS', 'REST API'];
    const detected = candidateSkills.filter((s) => lower.includes(s.toLowerCase()));
    const finalSkills = detected.length > 0 ? detected : ['React', 'TypeScript', 'Java', 'Spring Boot', 'REST API'];
    const missing = candidateSkills.filter((s) => !finalSkills.includes(s)).slice(0, 4);
    const score = Math.min(96, 74 + finalSkills.length * 3);

    return {
      score,
      atsCompatibility: Math.min(98, score + 4),
      detectedSkills: finalSkills,
      experienceSummary: `Aligned strongly with ${targetRole} delivery patterns.`,
      educationSummary: 'Technical degree / engineering coursework detected.',
      keywords: [...finalSkills, 'Architecture', 'Agile', 'Microservices'],
      missingKeywords: missing,
      strengths: [
        `Strong alignment with ${finalSkills.slice(0, 3).join(', ')} production ecosystems.`,
        'Clear project ownership and deliverable-focused phrasing.',
      ],
      weaknesses: [
        'Add quantifiable performance metrics (e.g., latency reduction, uptime SLA).',
        'Include links to live deployments or verifiable GitHub repositories.',
      ],
      suggestions: [
        `Incorporate ${missing.slice(0, 2).join(' and ')} to unlock 18% more high-budget matches.`,
        'Structure bullet points using Action + Context + Measurable Impact.',
      ],
    };
  },

  generateProjectScope(title: string, category = 'Web Development', skills: string[] = ['React', 'Spring Boot', 'MySQL']): string {
    return (
      `We are seeking an experienced specialist to deliver "${title}" in the ${category} domain.\n\n` +
      `Objectives & Scope:\n` +
      `• Design clean architecture, responsive UI/UX, and reliable API contracts.\n` +
      `• Implement role-based access control, automated validation, and milestone tracking.\n` +
      `• Deliver comprehensive testing and production deployment documentation.\n\n` +
      `Required Technical Stack:\n• ${skills.join(', ')}\n\n` +
      `Expected Outcomes:\n` +
      `• Production-ready build verified across desktop and mobile viewports with milestone sign-offs.`
    );
  },

  improveProposal(projectTitle: string, draft: string, skills: string[]): string {
    const base = draft.trim()
      ? draft.trim()
      : `I would love to collaborate on "${projectTitle}" using ${skills.slice(0, 3).join(', ')}.`;
    return (
      `Hello Team,\n\n` +
      `${base}\n\n` +
      `Proposed Execution Plan:\n` +
      `1. Architecture Alignment & Schema Setup (Week 1)\n` +
      `2. Core Feature Implementation & Automated Verification (Weeks 2–3)\n` +
      `3. Final Polish, Documentation & Milestone Handoff (Week 4)\n\n` +
      `I communicate daily via SkillBridge Chat and provide transparent Kanban milestone updates.`
    );
  },

  estimateBudgetAndTimeline(category: string, complexity: 'LOW' | 'MEDIUM' | 'HIGH', featureCount: number): AiBudgetEstimateResult {
    const base = complexity === 'HIGH' ? 4200 : complexity === 'MEDIUM' ? 2400 : 1100;
    const extra = Math.max(1, featureCount) * 320 + (category.includes('AI') ? 700 : 0);
    const minBudget = Math.round((base + extra) * 0.85);
    const maxBudget = Math.round((base + extra) * 1.25);
    const recommendedBudget = Math.round((minBudget + maxBudget) / 2);
    const weeks = complexity === 'HIGH' ? '6–8 weeks' : complexity === 'MEDIUM' ? '3–5 weeks' : '1–2 weeks';

    return {
      minBudget,
      maxBudget,
      recommendedBudget,
      estimatedDuration: weeks,
      breakdown: [
        { phase: 'Architecture & Design Blueprint', percentage: 20, amount: Math.round(recommendedBudget * 0.2) },
        { phase: 'Core Engineering & Integrations', percentage: 45, amount: Math.round(recommendedBudget * 0.45) },
        { phase: 'Testing, Review & Hardening', percentage: 20, amount: Math.round(recommendedBudget * 0.2) },
        { phase: 'Deployment & Documentation', percentage: 15, amount: Math.round(recommendedBudget * 0.15) },
      ],
    };
  },

  analyzeProjectScamRisk(description: string, budget: number): AiScamAnalysisResult {
    const lower = description.toLowerCase();
    const suspiciousKeywords = ['telegram', 'whatsapp', 'wire transfer', 'crypto only', 'free test work', 'gift card', 'outside platform'];
    const hits = suspiciousKeywords.filter((k) => lower.includes(k));
    if (budget > 0 && budget < 50) hits.push('Unusually low budget threshold');

    const riskScore = Math.min(98, 12 + hits.length * 26);
    const severity: 'LOW' | 'MEDIUM' | 'HIGH' = riskScore >= 65 ? 'HIGH' : riskScore >= 35 ? 'MEDIUM' : 'LOW';

    return {
      riskScore,
      severity,
      redFlags: hits.length > 0 ? hits : ['No major off-platform solicitation indicators detected.'],
      suspiciousWording: hits,
      recommendations:
        severity === 'LOW'
          ? ['Standard milestone escrow protection is sufficient for kickoff.']
          : [
              'Keep all messaging and payments strictly inside SkillBridge Escrow.',
              'Do not deliver un-funded production assets prior to milestone funding.',
              'Flag listing to Admin Moderation if off-platform payment is requested.',
            ],
    };
  },
};
