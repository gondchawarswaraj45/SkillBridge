import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  computeEvmMetrics,
  evaluateProjectHealth,
  type BugReportRecord,
  type BugStatus,
  type BudgetCategoryItem,
  type ChangeRequestRecord,
  type DeliverableVersionRecord,
  type EvmMetrics,
  type FeatureStatus,
  type IssueStatus,
  type MeetingActionDraft,
  type MonitoringActivityEntry,
  type MonitoringAlertConfig,
  type MonitoringFeature,
  type MonitoringTask,
  type MonitoringTaskStatus,
  type ProjectBaselineRecord,
  type ProjectExpenseItem,
  type ProjectHealthEvaluation,
  type ResourceAllocationItem,
  type RiskLevel,
  type RiskRegisterItem,
  type RiskStatus,
  type TestCaseRecord,
  type TestCaseStatus,
  type TimeLogEntry,
} from '@skillbridge/shared';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { readStorage, writeStorage } from '@/services/storage';

const MONITORING_STORAGE_KEY = 'skillbridge_project_monitoring_v1';

export interface ActiveTimerState {
  projectId: number;
  taskId: string;
  taskTitle: string;
  startedAtMs: number;
  accumulatedSeconds: number;
  isPaused: boolean;
}

export interface MonitoringStoreState {
  baselines: Record<number, ProjectBaselineRecord>;
  features: MonitoringFeature[];
  tasks: MonitoringTask[];
  timeLogs: TimeLogEntry[];
  budgetCategories: Record<number, BudgetCategoryItem[]>;
  expenses: ProjectExpenseItem[];
  changeRequests: ChangeRequestRecord[];
  testCases: TestCaseRecord[];
  bugs: BugReportRecord[];
  risks: RiskRegisterItem[];
  issues: Array<{
    id: string;
    projectId: number;
    title: string;
    description: string;
    reportedBy: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    assignedPerson: string;
    resolutionDeadline: string;
    resolutionNotes?: string;
    status: IssueStatus;
  }>;
  resources: ResourceAllocationItem[];
  deliverables: DeliverableVersionRecord[];
  meetingDrafts: MeetingActionDraft[];
  activities: MonitoringActivityEntry[];
  alertConfig: MonitoringAlertConfig;
}

function buildInitialMonitoringState(): MonitoringStoreState {
  const pid = 1;
  return {
    baselines: {
      [pid]: {
        id: 'BASE-1',
        projectId: pid,
        establishedAt: 'Nov 01, 2026 · 10:00 AM',
        contractModel: 'FIXED_PRICE',
        currency: 'INR',
        originalDescription:
          'Enterprise Multi-Module Web & Escrow Commerce Platform with Role-Based Auth, Payment Gateway, Admin Governance, and Automated QA Suite.',
        agreedScope:
          'Deliver User Auth, Catalog & Cart, Razorpay/Cashfree Escrow Integration, Notification Engine, and Admin Control Dashboard across agreed 5 milestones.',
        originalFeatures: [
          'User Registration & KYC',
          'Login & JWT Security',
          'Product Management Catalog',
          'Shopping Cart & Order Checkout',
          'Payment Gateway Escrow',
          'Admin Dashboard',
          'Notifications Engine',
        ],
        originalTaskCount: 10,
        originalContractAmount: 100000,
        revisedContractAmount: 105000,
        originalMilestones: [
          { title: 'Architecture & Auth Security', amount: 20000, deadline: 'Nov 08, 2026' },
          { title: 'Core Commerce & Catalog APIs', amount: 30000, deadline: 'Nov 18, 2026' },
          { title: 'Payment Gateway & Checkout', amount: 25000, deadline: 'Nov 28, 2026' },
          { title: 'QA Testing, Audit & Deployment', amount: 25000, deadline: 'Dec 10, 2026' },
        ],
        startDate: '2026-11-01',
        originalDeadline: '2026-12-10',
        revisedDeadline: '2026-12-10',
        agreedDeliverables: ['Source Code Repository', 'OpenAPI Docs', 'Production Build', 'QA Signoff Report'],
        qualityRequirements: 'Minimum 85% automated test pass rate and zero open Critical severity defects at release.',
        testingRequirements: 'Functional, UI, Integration, Security & UAT test sign-off per milestone.',
        paymentTerms: 'Milestone escrow funded upfront prior to sprint execution; release within 48h of acceptance.',
        contractTerms: 'All additional scope items require dual-approved Change Requests before baseline revision.',
        assignedTeam: [
          { name: 'Swaraj Gondchawar', role: 'Lead Full-Stack Architect' },
          { name: 'Mayur Shinde', role: 'Frontend & UI Engineer' },
          { name: 'Parth Waghire', role: 'QA & Backend Engineer' },
        ],
      },
    },
    features: [
      {
        id: 'FT-101',
        projectId: pid,
        title: 'User Registration',
        description: 'Multi-role onboarding with Zod validation and email OTP check.',
        category: 'Authentication',
        priority: 'HIGH',
        assignedTo: 'Swaraj Gondchawar',
        startDate: '2026-11-01',
        deadline: '2026-11-05',
        expectedCompletion: '2026-11-05',
        actualCompletion: '2026-11-05',
        progressPercent: 100,
        status: 'APPROVED',
        relatedTaskIds: ['MT-1'],
        dependencies: [],
        attachments: ['auth_spec_v1.pdf'],
        commentsCount: 4,
        testingStatus: 'PASSED',
        approvedByClient: true,
      },
      {
        id: 'FT-102',
        projectId: pid,
        title: 'Login System & JWT Refresh',
        description: 'Role-isolated login with queued 401 token refresh interceptor.',
        category: 'Security',
        priority: 'CRITICAL',
        assignedTo: 'Swaraj Bidkar',
        startDate: '2026-11-04',
        deadline: '2026-11-08',
        expectedCompletion: '2026-11-08',
        actualCompletion: '2026-11-10',
        progressPercent: 100,
        status: 'APPROVED',
        relatedTaskIds: ['MT-2'],
        dependencies: ['FT-101'],
        attachments: ['jwt_sequence.png'],
        commentsCount: 6,
        testingStatus: 'PASSED',
        approvedByClient: true,
      },
      {
        id: 'FT-103',
        projectId: pid,
        title: 'Product Management',
        description: 'Catalog CRUD, category indexing, and media previews.',
        category: 'Core Domain',
        priority: 'HIGH',
        assignedTo: 'Mayur Shinde',
        startDate: '2026-11-09',
        deadline: '2026-11-16',
        expectedCompletion: '2026-11-16',
        actualCompletion: '2026-11-16',
        progressPercent: 100,
        status: 'APPROVED',
        relatedTaskIds: ['MT-3'],
        dependencies: ['FT-102'],
        attachments: ['catalog_ui.fig'],
        commentsCount: 3,
        testingStatus: 'PASSED',
        approvedByClient: true,
      },
      {
        id: 'FT-104',
        projectId: pid,
        title: 'Shopping Cart',
        description: 'Persistent cart state, promo calculation, and subtotal sync.',
        category: 'Core Domain',
        priority: 'HIGH',
        assignedTo: 'Mayur Shinde',
        startDate: '2026-11-16',
        deadline: '2026-11-22',
        expectedCompletion: '2026-11-22',
        progressPercent: 65,
        status: 'IN_PROGRESS',
        relatedTaskIds: ['MT-4'],
        dependencies: ['FT-103'],
        attachments: [],
        commentsCount: 2,
        testingStatus: 'IN_TESTING',
        approvedByClient: false,
      },
      {
        id: 'FT-105',
        projectId: pid,
        title: 'Payment Gateway Integration',
        description: 'Escrow order initialization, webhook signature verification & receipt export.',
        category: 'Payments',
        priority: 'CRITICAL',
        assignedTo: 'Swaraj Gondchawar',
        startDate: '2026-11-20',
        deadline: '2026-11-28',
        expectedCompletion: '2026-11-28',
        progressPercent: 40,
        status: 'IN_PROGRESS',
        relatedTaskIds: ['MT-5', 'MT-6'],
        dependencies: ['FT-104'],
        attachments: ['cashfree_sandbox_checklist.pdf'],
        commentsCount: 5,
        testingStatus: 'IN_TESTING',
        approvedByClient: false,
      },
      {
        id: 'FT-106',
        projectId: pid,
        title: 'Admin Dashboard & Notifications',
        description: 'Moderation alerts, revenue charts, and live toast triggers.',
        category: 'Governance',
        priority: 'MEDIUM',
        assignedTo: 'Parth Waghire',
        startDate: '2026-11-26',
        deadline: '2026-12-06',
        expectedCompletion: '2026-12-06',
        progressPercent: 10,
        status: 'NOT_STARTED',
        relatedTaskIds: ['MT-7'],
        dependencies: ['FT-105'],
        attachments: [],
        commentsCount: 1,
        testingStatus: 'PENDING',
        approvedByClient: false,
      },
    ],
    tasks: [
      {
        id: 'MT-1',
        projectId: pid,
        featureId: 'FT-101',
        title: 'Authentication & Zod Schema Setup',
        description: 'Implement login, role signup blocking, and 6-digit OTP verification.',
        assignedPerson: 'Swaraj Gondchawar',
        priority: 'HIGH',
        assignedDate: '2026-11-01',
        expectedStartDate: '2026-11-01',
        expectedEndDate: '2026-11-04',
        actualStartDate: '2026-11-01',
        actualEndDate: '2026-11-06',
        expectedDurationDays: 3,
        actualDurationDays: 5,
        estimatedHours: 18,
        actualHours: 24,
        progressPercent: 100,
        status: 'COMPLETED',
        dependencyTaskIds: [],
        subtasks: [
          { id: 'st-1', title: 'Login Zod schema', done: true },
          { id: 'st-2', title: 'JWT Refresh interceptor', done: true },
        ],
        attachments: ['auth_tests.log'],
        commentsCount: 3,
        createdAt: '2026-11-01',
        updatedAt: '2026-11-06',
      },
      {
        id: 'MT-3',
        projectId: pid,
        featureId: 'FT-103',
        title: 'Dashboard UI & Catalog Components',
        description: 'Build responsive dashboard cards, filters, and Dark/Light parity.',
        assignedPerson: 'Mayur Shinde',
        priority: 'HIGH',
        assignedDate: '2026-11-07',
        expectedStartDate: '2026-11-07',
        expectedEndDate: '2026-11-11',
        actualStartDate: '2026-11-07',
        actualEndDate: '2026-11-11',
        expectedDurationDays: 4,
        actualDurationDays: 4,
        estimatedHours: 24,
        actualHours: 24,
        progressPercent: 100,
        status: 'COMPLETED',
        dependencyTaskIds: ['MT-1'],
        subtasks: [{ id: 'st-3', title: 'Dark theme tokens', done: true }],
        attachments: [],
        commentsCount: 2,
        createdAt: '2026-11-07',
        updatedAt: '2026-11-11',
      },
      {
        id: 'MT-4',
        projectId: pid,
        featureId: 'FT-104',
        title: 'Shopping Cart Development',
        description: 'Cart state persistence, quantity modifiers & GST pricing formula.',
        assignedPerson: 'Mayur Shinde',
        priority: 'HIGH',
        assignedDate: '2026-11-15',
        expectedStartDate: '2026-11-15',
        expectedEndDate: '2026-11-21',
        actualStartDate: '2026-11-15',
        expectedDurationDays: 6,
        actualDurationDays: 7,
        estimatedHours: 30,
        actualHours: 28,
        progressPercent: 75,
        status: 'IN_REVIEW',
        dependencyTaskIds: ['MT-3'],
        subtasks: [
          { id: 'st-4', title: 'Cart reducer & persistence', done: true },
          { id: 'st-5', title: 'Promo validation rule', done: false },
        ],
        attachments: [],
        commentsCount: 4,
        createdAt: '2026-11-15',
        updatedAt: '2026-11-21',
      },
      {
        id: 'MT-5',
        projectId: pid,
        featureId: 'FT-105',
        title: 'Payment Integration & Webhook Security',
        description: 'Integrate Cashfree/Razorpay checkout with HMAC verification.',
        assignedPerson: 'Swaraj Gondchawar',
        priority: 'CRITICAL',
        assignedDate: '2026-11-20',
        expectedStartDate: '2026-11-22',
        expectedEndDate: '2026-11-27',
        actualStartDate: '2026-11-22',
        expectedDurationDays: 5,
        actualDurationDays: 3,
        estimatedHours: 28,
        actualHours: 18,
        progressPercent: 45,
        status: 'IN_PROGRESS',
        dependencyTaskIds: ['MT-4'],
        subtasks: [{ id: 'st-6', title: 'Sandbox order signature verification', done: false }],
        attachments: [],
        commentsCount: 2,
        createdAt: '2026-11-20',
        updatedAt: '2026-11-25',
      },
      {
        id: 'MT-6',
        projectId: pid,
        featureId: 'FT-105',
        title: 'Order Management API Sync',
        description: 'Depends on Shopping Cart & Payment Gateway verification.',
        assignedPerson: 'Parth Waghire',
        priority: 'HIGH',
        assignedDate: '2026-11-24',
        expectedStartDate: '2026-11-27',
        expectedEndDate: '2026-12-03',
        expectedDurationDays: 6,
        actualDurationDays: 0,
        estimatedHours: 24,
        actualHours: 0,
        progressPercent: 0,
        status: 'BLOCKED',
        dependencyTaskIds: ['MT-5'],
        subtasks: [],
        attachments: [],
        commentsCount: 1,
        createdAt: '2026-11-24',
        updatedAt: '2026-11-25',
      },
      {
        id: 'MT-7',
        projectId: pid,
        featureId: 'FT-106',
        title: 'Regression & UAT Readiness Suite',
        description: 'End-to-end test execution prior to final milestone acceptance.',
        assignedPerson: 'Parth Waghire',
        priority: 'MEDIUM',
        assignedDate: '2026-11-26',
        expectedStartDate: '2026-12-02',
        expectedEndDate: '2026-12-08',
        expectedDurationDays: 6,
        actualDurationDays: 0,
        estimatedHours: 20,
        actualHours: 0,
        progressPercent: 0,
        status: 'TODO',
        dependencyTaskIds: ['MT-6'],
        subtasks: [],
        attachments: [],
        commentsCount: 0,
        createdAt: '2026-11-26',
        updatedAt: '2026-11-26',
      },
    ],
    timeLogs: [
      {
        id: 'TL-1',
        projectId: pid,
        taskId: 'MT-1',
        taskTitle: 'Authentication & Zod Schema Setup',
        freelancerName: 'Swaraj Gondchawar',
        date: '2026-11-05',
        startTime: '09:30',
        endTime: '14:00',
        durationMinutes: 270,
        description: 'Built JWT refresh queue and login Zod schema hooks.',
        billable: true,
        approvalStatus: 'APPROVED',
      },
      {
        id: 'TL-2',
        projectId: pid,
        taskId: 'MT-5',
        taskTitle: 'Payment Integration & Webhook Security',
        freelancerName: 'Swaraj Gondchawar',
        date: '2026-11-24',
        startTime: '10:00',
        endTime: '13:30',
        durationMinutes: 210,
        description: 'Implemented webhook signature validation endpoint.',
        billable: true,
        approvalStatus: 'PENDING',
      },
    ],
    budgetCategories: {
      [pid]: [
        { id: 'BC-1', category: 'UI Development', phase: 'Phase 1', plannedCost: 20000, actualCost: 18000 },
        { id: 'BC-2', category: 'Backend', phase: 'Phase 2', plannedCost: 30000, actualCost: 35000 },
        { id: 'BC-3', category: 'Testing', phase: 'Phase 3', plannedCost: 15000, actualCost: 10000 },
        { id: 'BC-4', category: 'Deployment', phase: 'Phase 4', plannedCost: 10000, actualCost: 12000 },
      ],
    },
    expenses: [
      {
        id: 'EXP-1',
        projectId: pid,
        title: 'Cloud Staging Redis + Webhook Tunnel',
        category: 'Infrastructure',
        amount: 5000,
        requestedBy: 'Swaraj Gondchawar',
        approved: true,
        date: '2026-11-20',
      },
    ],
    changeRequests: [
      {
        id: 'CR-101',
        projectId: pid,
        title: 'Add Multi-Currency GST Tax Invoice PDF Engine',
        category: 'ADDITIONAL_FEATURE',
        description: 'Client requested automated downloadable PDF tax invoices with HSN/GST metadata.',
        reason: 'Compliance requirement for quarterly enterprise audits.',
        originalRequirement: 'Text summary receipts per milestone payment.',
        proposedChange: 'Formatted multi-currency PDF invoice templates + invoice numbering.',
        addedFeatures: ['Automated PDF Tax Invoice Generator'],
        removedFeatures: [],
        additionalCost: 5000,
        additionalDays: 3,
        milestoneImpact: 'Appends ₹5,000 to Milestone #4 budget & +3 days buffer.',
        attachments: ['gst_invoice_sample.pdf'],
        requestedBy: 'CLIENT',
        requestedByName: 'Marcus Vance',
        clientApproved: true,
        freelancerApproved: true,
        clientApprovedAt: '2026-11-18',
        freelancerApprovedAt: '2026-11-18',
        status: 'APPROVED',
        createdAt: '2026-11-17',
      },
      {
        id: 'CR-102',
        projectId: pid,
        title: 'Export Compliance Audit Logs as Signed CSV',
        category: 'SCOPE_MODIFICATION',
        description: 'Allow one-click CSV dump of Admin & Workspace audit records.',
        reason: 'Requested for internal SOC-2 audit verification.',
        originalRequirement: 'In-app audit log table viewer only.',
        proposedChange: 'Signed CSV generator for filtered date windows.',
        addedFeatures: ['Signed Audit CSV Export'],
        removedFeatures: [],
        additionalCost: 3500,
        additionalDays: 2,
        milestoneImpact: 'Extends Milestone #4 by 2 days.',
        attachments: [],
        requestedBy: 'CLIENT',
        requestedByName: 'Marcus Vance',
        clientApproved: true,
        freelancerApproved: false,
        clientApprovedAt: '2026-11-24',
        status: 'CLIENT_APPROVED',
        createdAt: '2026-11-24',
      },
    ],
    testCases: [
      {
        id: 'TC-M1',
        projectId: pid,
        testCaseCode: 'TC-AUTH-01',
        title: 'JWT Refresh Queue Under Concurrent 401 Responses',
        testType: 'SECURITY',
        description: 'Verify apiClient serializes token refresh without dropping queued API calls.',
        preconditions: 'Access token expired; valid refreshToken present.',
        steps: '1. Dispatch 3 parallel GET requests.\n2. Return 401.\n3. Verify single /auth/refresh call.',
        expectedResult: 'All 3 requests succeed after automatic token renewal.',
        actualResult: 'All 3 requests replayed cleanly with 200 OK.',
        status: 'PASSED',
        tester: 'Parth Waghire',
        relatedFeature: 'Login System & JWT Refresh',
        executedAt: '2026-11-12',
      },
      {
        id: 'TC-M2',
        projectId: pid,
        testCaseCode: 'TC-PAY-02',
        title: 'Webhook Duplicate Payment Idempotency Check',
        testType: 'INTEGRATION',
        description: 'Ensure duplicate Cashfree webhook delivery never double-credits escrow.',
        preconditions: 'Milestone #2 transaction reference already processed.',
        steps: '1. Replay identical webhook payload.\n2. Inspect escrow ledger balance.',
        expectedResult: 'Duplicate event ignored cleanly with HTTP 200 idempotent ack.',
        actualResult: 'Awaiting live sandbox webhook secret configuration.',
        status: 'RETEST_REQUIRED',
        tester: 'Parth Waghire',
        relatedFeature: 'Payment Gateway Integration',
        executedAt: '2026-11-24',
      },
      {
        id: 'TC-M3',
        projectId: pid,
        testCaseCode: 'TC-UI-03',
        title: 'Responsive Mobile Sidebar & Dark Mode Contrast',
        testType: 'UI',
        description: 'Verify zero horizontal overflow at 375px viewport width.',
        preconditions: 'Dark theme enabled.',
        steps: '1. Open Monitoring Dashboard on 375px width.\n2. Toggle sidebar drawer.',
        expectedResult: 'All KPI cards stack cleanly with readable WCAG contrast.',
        actualResult: 'Verified passing across Chrome DevTools mobile breakpoints.',
        status: 'PASSED',
        tester: 'Mayur Shinde',
        relatedFeature: 'Product Management',
        executedAt: '2026-11-18',
      },
    ],
    bugs: [
      {
        id: 'BUG-1',
        projectId: pid,
        title: 'Payment Webhook Timeout Retry Drops Metadata Tag',
        description: 'When sandbox gateway retries after 8s timeout, custom invoice note defaults empty.',
        severity: 'CRITICAL',
        priority: 'CRITICAL',
        screenshotName: 'webhook_payload_diff.png',
        relatedFeature: 'Payment Gateway Integration',
        assignedPerson: 'Swaraj Gondchawar',
        reportedBy: 'Parth Waghire',
        reportedDate: '2026-11-24',
        resolutionDeadline: '2026-11-27',
        status: 'IN_PROGRESS',
      },
      {
        id: 'BUG-2',
        projectId: pid,
        title: 'Cart Subtotal Rounding Drift on Multi-Item Promo',
        description: '2-decimal rounding differs by ₹1 on fractional percentage discounts.',
        severity: 'MEDIUM',
        priority: 'MEDIUM',
        relatedFeature: 'Shopping Cart',
        assignedPerson: 'Mayur Shinde',
        reportedBy: 'Marcus Vance',
        reportedDate: '2026-11-22',
        resolutionDeadline: '2026-11-26',
        resolutionNotes: 'Fixed using Math.round(paise) integer cents math.',
        status: 'FIXED',
      },
    ],
    risks: [
      {
        id: 'RSK-1',
        projectId: pid,
        title: 'Payment Integration Sandbox Credential Delay',
        description: 'Merchant webhook secret provisioning could block final end-to-end checkout QA.',
        category: 'SCHEDULE',
        probability: 'HIGH',
        impact: 'HIGH',
        riskScore: 85,
        responsiblePerson: 'Swaraj Gondchawar',
        mitigationPlan: 'Run deterministic sandbox verifier while awaiting live Cashfree PROD keys.',
        status: 'OPEN',
        createdAt: '2026-11-20',
        updatedAt: '2026-11-25',
      },
      {
        id: 'RSK-2',
        projectId: pid,
        title: 'Freelancer Availability Dip During University Exams',
        description: 'Frontend contributor scheduled partial hours for 4 days next week.',
        category: 'RESOURCE',
        probability: 'MEDIUM',
        impact: 'HIGH',
        riskScore: 62,
        responsiblePerson: 'Mayur Shinde',
        mitigationPlan: 'Pre-deliver UI primitives before exam window.',
        status: 'MONITORING',
        createdAt: '2026-11-18',
        updatedAt: '2026-11-24',
      },
      {
        id: 'RSK-3',
        projectId: pid,
        title: 'Third-Party SMTP Rate Throttling on Batch OTPs',
        description: 'High concurrency verification bursts may trigger Gmail SMTP temporary blocks.',
        category: 'TECHNICAL',
        probability: 'LOW',
        impact: 'MEDIUM',
        riskScore: 34,
        responsiblePerson: 'Parth Waghire',
        mitigationPlan: 'Queue OTP sends cleanly with exponential backoff.',
        status: 'RESOLVED',
        createdAt: '2026-11-10',
        updatedAt: '2026-11-19',
      },
    ],
    issues: [
      {
        id: 'ISS-1',
        projectId: pid,
        title: 'Dependent Order Sync Blocked Until Payment Webhook Clears',
        description: 'Order Management API integration (MT-6) cannot verify paid status until MT-5 completes.',
        reportedBy: 'Parth Waghire',
        priority: 'HIGH',
        assignedPerson: 'Swaraj Gondchawar',
        resolutionDeadline: '2026-11-28',
        status: 'OPEN',
      },
    ],
    resources: [
      {
        id: 'RES-1',
        projectId: pid,
        name: 'Swaraj Gondchawar',
        role: 'Backend & Escrow Lead',
        availabilityPercent: 95,
        weeklyCapacityHours: 40,
        loggedHours: 34,
        assignedTasksCount: 15,
        completedTasksCount: 12,
        pendingTasksCount: 3,
      },
      {
        id: 'RES-2',
        projectId: pid,
        name: 'Mayur Shinde',
        role: 'Frontend & UI Engineer',
        availabilityPercent: 80,
        weeklyCapacityHours: 35,
        loggedHours: 28,
        assignedTasksCount: 12,
        completedTasksCount: 8,
        pendingTasksCount: 4,
      },
      {
        id: 'RES-3',
        projectId: pid,
        name: 'Parth Waghire',
        role: 'QA & DevOps Engineer',
        availabilityPercent: 90,
        weeklyCapacityHours: 30,
        loggedHours: 22,
        assignedTasksCount: 8,
        completedTasksCount: 7,
        pendingTasksCount: 1,
      },
    ],
    deliverables: [
      {
        id: 'DLV-1',
        projectId: pid,
        moduleName: 'Auth & Security Gateway',
        category: 'SOURCE_CODE',
        version: 'v1.0',
        fileName: 'auth-jwt-module-v1.0.zip',
        fileSize: '4.2 MB',
        uploadedBy: 'Swaraj Gondchawar',
        uploadedAt: '2026-11-06',
        changeDescription: 'Initial JWT Auth + Zod validation delivery.',
        approvalStatus: 'APPROVED',
        approvedTimestamp: '2026-11-07 · 04:15 PM',
      },
      {
        id: 'DLV-2',
        projectId: pid,
        moduleName: 'Payment Module',
        category: 'SOURCE_CODE',
        version: 'v1.0',
        fileName: 'payment-gateway-v1.0.zip',
        fileSize: '3.1 MB',
        uploadedBy: 'Swaraj Gondchawar',
        uploadedAt: '2026-11-21',
        changeDescription: 'Sandbox order initiation endpoint.',
        approvalStatus: 'REVISION_REQUESTED',
      },
      {
        id: 'DLV-3',
        projectId: pid,
        moduleName: 'Payment Module',
        category: 'SOURCE_CODE',
        version: 'v1.1',
        fileName: 'payment-gateway-v1.1.zip',
        fileSize: '3.5 MB',
        uploadedBy: 'Swaraj Gondchawar',
        uploadedAt: '2026-11-24',
        changeDescription: 'Added webhook HMAC validation and idempotency key support.',
        approvalStatus: 'PENDING',
      },
    ],
    meetingDrafts: [
      {
        id: 'MTG-D1',
        projectId: pid,
        meetingTitle: 'Sprint 2 Payment & Escrow Sync',
        meetingDate: '2026-11-24',
        summary: 'Aligned on completing Payment Gateway Integration prior to Order Management API handoff and confirmed sandbox test credentials.',
        decisions: [
          'Payment Gateway Integration must be completed before Order Management begins.',
          'Keep original ₹1,00,000 baseline separate from CR-101 invoice PDF add-on.',
        ],
        unresolvedQuestions: ['Final Cashfree PROD webhook secret ETA from finance team.'],
        actionItems: [
          { id: 'MAI-1', title: 'Complete payment webhook retry metadata fix', assignee: 'Swaraj Gondchawar', deadline: '2026-11-27', convertedToTask: false },
          { id: 'MAI-2', title: 'Provide production payment gateway merchant ID', assignee: 'Marcus Vance', deadline: '2026-11-26', convertedToTask: false },
          { id: 'MAI-3', title: 'Prepare idempotency regression test run', assignee: 'Parth Waghire', deadline: '2026-11-28', convertedToTask: false },
        ],
      },
    ],
    activities: [
      {
        id: 'ACT-1',
        projectId: pid,
        kind: 'BASELINE',
        actor: 'System Governance',
        actorRole: 'ADMIN',
        summary: 'Project Baseline established automatically (₹1,00,000 original contract · 40 days).',
        timestamp: 'Nov 01 · 10:00 AM',
      },
      {
        id: 'ACT-2',
        projectId: pid,
        kind: 'REVISION',
        actor: 'Marcus Vance',
        actorRole: 'CLIENT',
        summary: 'Approved CR-101 (+₹5,000 PDF Tax Invoice scope addition) with dual Freelancer signoff.',
        timestamp: 'Nov 18 · 02:40 PM',
      },
      {
        id: 'ACT-3',
        projectId: pid,
        kind: 'QUALITY',
        actor: 'Parth Waghire',
        actorRole: 'FREELANCER',
        summary: 'Logged Critical Bug BUG-1 on Payment Webhook Timeout Metadata.',
        timestamp: 'Nov 24 · 11:20 AM',
      },
    ],
    alertConfig: {
      alert50Percent: true,
      alert75Percent: true,
      alert90Percent: true,
      deadlineWarningDays: 3,
    },
  };
}

export interface ComputedProjectSnapshot {
  projectId: number;
  title: string;
  clientName: string;
  freelancerName: string;
  baseline: ProjectBaselineRecord;
  overallProgress: number;
  timeElapsedPercent: number;
  daysTotal: number;
  daysElapsed: number;
  daysRemaining: number;
  delayedDays: number;
  budgetUtilizedPercent: number;
  originalContract: number;
  revisedContract: number;
  fundedAmount: number;
  releasedAmount: number;
  pendingAmount: number;
  unfundedRemaining: number;
  approvedAdditionalCost: number;
  completedTasks: number;
  totalTasks: number;
  overdueTasksCount: number;
  blockedTasksCount: number;
  completedFeatures: number;
  totalFeatures: number;
  completedMilestones: number;
  totalMilestones: number;
  passedTests: number;
  totalTests: number;
  testPassRate: number;
  openBugs: number;
  criticalBugs: number;
  qualityScore: number;
  highRisksCount: number;
  evm: EvmMetrics;
  health: ProjectHealthEvaluation;
}

interface MonitoringContextType {
  state: MonitoringStoreState;
  activeTimer: ActiveTimerState | null;
  getProjectSnapshot: (projectId: number) => ComputedProjectSnapshot;
  startTimer: (projectId: number, taskId: string, taskTitle: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimerAndSaveLog: (description: string) => void;
  addManualTimeLog: (entry: Omit<TimeLogEntry, 'id' | 'approvalStatus'>) => void;
  approveTimeLog: (logId: string, decision: 'APPROVED' | 'REJECTED') => void;
  addFeature: (payload: Omit<MonitoringFeature, 'id' | 'relatedTaskIds' | 'attachments' | 'commentsCount' | 'approvedByClient'>) => void;
  updateFeatureStatus: (featureId: string, nextStatus: FeatureStatus, progressPercent?: number, notes?: string) => void;
  createChangeRequest: (payload: Omit<ChangeRequestRecord, 'id' | 'status' | 'createdAt' | 'clientApproved' | 'freelancerApproved'>) => void;
  respondChangeRequest: (crId: string, role: 'CLIENT' | 'FREELANCER', approve: boolean) => void;
  addMonitoringTask: (payload: Omit<MonitoringTask, 'id' | 'createdAt' | 'updatedAt' | 'subtasks' | 'attachments' | 'commentsCount'>) => void;
  updateMonitoringTaskStatus: (taskId: string, status: MonitoringTaskStatus) => { ok: boolean; reason?: string };
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addTestCase: (tc: Omit<TestCaseRecord, 'id' | 'executedAt'>) => void;
  updateTestStatus: (tcId: string, status: TestCaseStatus, actualResult?: string) => void;
  reportBug: (bug: Omit<BugReportRecord, 'id' | 'reportedDate' | 'status'>) => void;
  updateBugStatus: (bugId: string, status: BugStatus, notes?: string) => void;
  addRisk: (risk: Omit<RiskRegisterItem, 'id' | 'riskScore' | 'createdAt' | 'updatedAt'>) => void;
  updateRiskStatus: (riskId: string, status: RiskStatus) => void;
  addIssue: (issue: Omit<MonitoringStoreState['issues'][number], 'id' | 'status'>) => void;
  resolveIssue: (issueId: string, notes: string) => void;
  uploadDeliverableVersion: (payload: Omit<DeliverableVersionRecord, 'id' | 'uploadedAt' | 'approvalStatus'>) => void;
  reviewDeliverableVersion: (id: string, decision: 'APPROVED' | 'REVISION_REQUESTED') => void;
  requestExpense: (payload: Omit<ProjectExpenseItem, 'id' | 'approved' | 'date'>) => void;
  approveExpense: (expenseId: string) => void;
  updateAlertConfig: (patch: Partial<MonitoringAlertConfig>) => void;
  convertMeetingActionToTask: (draftId: string, actionId: string) => void;
}

const MonitoringContext = createContext<MonitoringContextType | undefined>(undefined);

export const MonitoringProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { contracts, milestones, currentUser } = useApp();
  const toast = useToast();

  const [state, setState] = useState<MonitoringStoreState>(() =>
    readStorage<MonitoringStoreState>(MONITORING_STORAGE_KEY, buildInitialMonitoringState())
  );
  const [activeTimer, setActiveTimer] = useState<ActiveTimerState | null>(null);

  useEffect(() => {
    writeStorage(MONITORING_STORAGE_KEY, state);
  }, [state]);

  // Live timer ticker
  useEffect(() => {
    if (!activeTimer || activeTimer.isPaused) return;
    const iv = window.setInterval(() => {
      setActiveTimer((prev) =>
        prev && !prev.isPaused
          ? { ...prev, accumulatedSeconds: prev.accumulatedSeconds + 1 }
          : prev
      );
    }, 1000);
    return () => window.clearInterval(iv);
  }, [activeTimer?.isPaused, activeTimer?.taskId]);

  const appendActivity = (
    projectId: number,
    kind: MonitoringActivityEntry['kind'],
    summary: string
  ) => {
    const entry: MonitoringActivityEntry = {
      id: `ACT-${Date.now()}`,
      projectId,
      kind,
      actor: currentUser.name,
      actorRole: currentUser.role,
      summary,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setState((prev) => ({ ...prev, activities: [entry, ...prev.activities] }));
  };

  const getOrCreateBaseline = (projectId: number): ProjectBaselineRecord => {
    if (state.baselines[projectId]) return state.baselines[projectId];
    const c = contracts.find((item) => item.id === projectId) || contracts[0];
    return {
      id: `BASE-${projectId}`,
      projectId,
      establishedAt: c?.startedAt || 'Nov 01, 2026',
      contractModel: 'FIXED_PRICE',
      currency: 'INR',
      originalDescription: c?.scopeSummary || c?.title || 'Contracted Engineering Delivery',
      agreedScope: 'Milestone-protected delivery across agreed deliverables and testing checks.',
      originalFeatures: ['Core Architecture', 'Primary Modules', 'QA Verification'],
      originalTaskCount: 6,
      originalContractAmount: c?.amount || 100000,
      revisedContractAmount: c?.amount || 100000,
      originalMilestones: [
        { title: 'Phase 1 Delivery', amount: Math.round((c?.amount || 100000) * 0.4), deadline: 'Week 2' },
        { title: 'Phase 2 Launch', amount: Math.round((c?.amount || 100000) * 0.6), deadline: 'Week 4' },
      ],
      startDate: '2026-11-01',
      originalDeadline: '2026-12-10',
      revisedDeadline: '2026-12-10',
      agreedDeliverables: ['Source Code', 'Test Report'],
      qualityRequirements: 'Passed functional & UI verification.',
      testingRequirements: 'Functional & UAT test sign-off.',
      paymentTerms: c?.paymentTerms || 'Milestone escrow protection',
      contractTerms: 'Requires mutual CR confirmation for scope adjustments.',
      assignedTeam: [{ name: c?.freelancerName || 'Assigned Freelancer', role: c?.freelancerRole || 'Engineer' }],
    };
  };

  const getProjectSnapshot = useMemo(
    () =>
      (projectId: number): ComputedProjectSnapshot => {
        const contract = contracts.find((c) => c.id === projectId) || contracts[0];
        const baseline = getOrCreateBaseline(projectId);
        const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;

        const projTasks = state.tasks.filter((t) => t.projectId === effId);
        const projFeatures = state.features.filter((f) => f.projectId === effId);
        const projMs = milestones.filter((m) => (m.contractId ?? 1) === (milestones.some((x) => x.contractId === projectId) ? projectId : 1));
        const projTests = state.testCases.filter((tc) => tc.projectId === effId);
        const projBugs = state.bugs.filter((b) => b.projectId === effId);
        const projRisks = state.risks.filter((r) => r.projectId === effId);
        const projCats = state.budgetCategories[effId] || state.budgetCategories[1] || [];
        const approvedExp = state.expenses
          .filter((e) => e.projectId === effId && e.approved)
          .reduce((s, e) => s + e.amount, 0);

        const completedTasks = projTasks.filter((t) => t.status === 'COMPLETED').length;
        const totalTasks = projTasks.length;
        const overdueTasksCount = projTasks.filter(
          (t) => t.status !== 'COMPLETED' && t.actualDurationDays > t.expectedDurationDays
        ).length;
        const blockedTasksCount = projTasks.filter((t) => t.status === 'BLOCKED').length;

        const completedFeatures = projFeatures.filter((f) => f.status === 'APPROVED').length;
        const totalFeatures = projFeatures.length;
        const featureAvg =
          totalFeatures > 0
            ? Math.round(projFeatures.reduce((s, f) => s + f.progressPercent, 0) / totalFeatures)
            : 0;

        const completedMilestones = projMs.filter(
          (m) => m.status === 'COMPLETED' || m.status === 'APPROVED' || m.status === 'PAYMENT_RELEASED'
        ).length;
        const totalMilestones = projMs.length;

        const taskRatio = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        const msRatio = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
        const overallProgress = Math.round(taskRatio * 0.4 + featureAvg * 0.35 + msRatio * 0.25);

        const daysTotal = 40;
        const daysElapsed = 24;
        const timeElapsedPercent = Math.min(100, Math.round((daysElapsed / daysTotal) * 100));
        const delayedDays = overdueTasksCount > 0 ? overdueTasksCount * 2 : 0;
        const daysRemaining = Math.max(0, daysTotal - daysElapsed);

        const originalContract = baseline.originalContractAmount;
        const revisedContract = baseline.revisedContractAmount;
        const fundedAmount = 50000;
        const releasedAmount = 30000;
        const pendingAmount = Math.max(0, fundedAmount - releasedAmount);
        const unfundedRemaining = Math.max(0, originalContract - fundedAmount);

        const actualCategorySpend = projCats.reduce((s, c) => s + c.actualCost, 0);
        const actualCost = actualCategorySpend > 0 ? Math.round(actualCategorySpend * 0.67) : fundedAmount;
        const budgetUtilizedPercent = Math.min(
          100,
          Math.round((fundedAmount / Math.max(1, originalContract)) * 100)
        );

        const passedTests = projTests.filter((t) => t.status === 'PASSED').length;
        const totalTests = projTests.length;
        const testPassRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 100;
        const openBugs = projBugs.filter((b) => b.status !== 'CLOSED' && b.status !== 'FIXED').length;
        const criticalBugs = projBugs.filter(
          (b) => b.severity === 'CRITICAL' && b.status !== 'CLOSED' && b.status !== 'FIXED'
        ).length;
        const qualityScore = Math.max(40, Math.min(100, Math.round(testPassRate * 0.65 + (100 - openBugs * 12) * 0.35)));
        const highRisksCount = projRisks.filter(
          (r) => r.status !== 'RESOLVED' && (r.probability === 'HIGH' || r.impact === 'HIGH')
        ).length;

        const plannedValue = Math.round(originalContract * (timeElapsedPercent / 100));
        const earnedValue = Math.round(originalContract * (overallProgress / 100));
        const evm = computeEvmMetrics(plannedValue, earnedValue, actualCost);
        const health = evaluateProjectHealth({
          overallProgress,
          timeElapsedPercent,
          budgetUtilizedPercent,
          overdueTasksCount,
          criticalBugsCount: criticalBugs,
          highRisksCount,
          blockedTasksCount,
          spi: evm.spi,
          cpi: evm.cpi,
        });

        return {
          projectId,
          title: contract?.title || 'Enterprise Platform Delivery',
          clientName: contract?.clientName || 'Apex Financial Labs',
          freelancerName: contract?.freelancerName || 'Swaraj Gondchawar',
          baseline,
          overallProgress,
          timeElapsedPercent,
          daysTotal,
          daysElapsed,
          daysRemaining,
          delayedDays,
          budgetUtilizedPercent,
          originalContract,
          revisedContract,
          fundedAmount,
          releasedAmount,
          pendingAmount,
          unfundedRemaining,
          approvedAdditionalCost: approvedExp,
          completedTasks,
          totalTasks,
          overdueTasksCount,
          blockedTasksCount,
          completedFeatures,
          totalFeatures,
          completedMilestones,
          totalMilestones,
          passedTests,
          totalTests,
          testPassRate,
          openBugs,
          criticalBugs,
          qualityScore,
          highRisksCount,
          evm,
          health,
        };
      },
    [state, contracts, milestones]
  );

  const startTimer = (projectId: number, taskId: string, taskTitle: string) => {
    setActiveTimer({
      projectId,
      taskId,
      taskTitle,
      startedAtMs: Date.now(),
      accumulatedSeconds: 0,
      isPaused: false,
    });
    toast.info('Timer Started', `Tracking active session on "${taskTitle}".`);
  };

  const pauseTimer = () => {
    setActiveTimer((prev) => (prev ? { ...prev, isPaused: true } : null));
  };

  const resumeTimer = () => {
    setActiveTimer((prev) => (prev ? { ...prev, isPaused: false } : null));
  };

  const stopTimerAndSaveLog = (description: string) => {
    if (!activeTimer) return;
    const mins = Math.max(1, Math.round(activeTimer.accumulatedSeconds / 60));
    const now = new Date();
    const log: TimeLogEntry = {
      id: `TL-${Date.now().toString().slice(-5)}`,
      projectId: activeTimer.projectId,
      taskId: activeTimer.taskId,
      taskTitle: activeTimer.taskTitle,
      freelancerName: currentUser.name,
      date: now.toISOString().split('T')[0],
      startTime: new Date(activeTimer.startedAtMs).toTimeString().slice(0, 5),
      endTime: now.toTimeString().slice(0, 5),
      durationMinutes: mins,
      description: description.trim() || `Logged timed sprint session on ${activeTimer.taskTitle}`,
      billable: true,
      approvalStatus: 'PENDING',
    };
    setState((prev) => ({
      ...prev,
      timeLogs: [log, ...prev.timeLogs],
      tasks: prev.tasks.map((t) =>
        t.id === activeTimer.taskId
          ? { ...t, actualHours: Number((t.actualHours + mins / 60).toFixed(2)) }
          : t
      ),
    }));
    appendActivity(activeTimer.projectId, 'TASK', `Logged ${mins}m work session on ${activeTimer.taskTitle}.`);
    setActiveTimer(null);
    toast.success('Time Log Saved', `Recorded ${mins} minute(s) against task effort.`);
  };

  const addManualTimeLog = (entry: Omit<TimeLogEntry, 'id' | 'approvalStatus'>) => {
    const newEntry: TimeLogEntry = {
      ...entry,
      id: `TL-${Date.now().toString().slice(-5)}`,
      approvalStatus: currentUser.role === 'CLIENT' ? 'APPROVED' : 'PENDING',
    };
    setState((prev) => ({
      ...prev,
      timeLogs: [newEntry, ...prev.timeLogs],
      tasks: prev.tasks.map((t) =>
        t.id === entry.taskId
          ? { ...t, actualHours: Number((t.actualHours + entry.durationMinutes / 60).toFixed(2)) }
          : t
      ),
    }));
    appendActivity(entry.projectId, 'TASK', `Added ${entry.durationMinutes}m manual time log on "${entry.taskTitle}".`);
    toast.success('Manual Log Recorded', `${entry.durationMinutes}m logged on ${entry.date}.`);
  };

  const approveTimeLog = (logId: string, decision: 'APPROVED' | 'REJECTED') => {
    if (currentUser.role !== 'CLIENT') {
      toast.error('Permission Denied', 'Only Clients can approve hourly billing logs.');
      return;
    }
    setState((prev) => ({
      ...prev,
      timeLogs: prev.timeLogs.map((l) => (l.id === logId ? { ...l, approvalStatus: decision } : l)),
    }));
    toast.success('Time Log Updated', `Time entry marked ${decision}.`);
  };

  const addFeature = (
    payload: Omit<MonitoringFeature, 'id' | 'relatedTaskIds' | 'attachments' | 'commentsCount' | 'approvedByClient'>
  ) => {
    const item: MonitoringFeature = {
      ...payload,
      id: `FT-${Math.floor(200 + Math.random() * 799)}`,
      relatedTaskIds: [],
      attachments: [],
      commentsCount: 0,
      approvedByClient: false,
    };
    setState((prev) => ({ ...prev, features: [item, ...prev.features] }));
    appendActivity(payload.projectId, 'FEATURE', `Added feature "${payload.title}" to tracking scope.`);
    toast.success('Feature Added', `"${payload.title}" added cleanly.`);
  };

  const updateFeatureStatus = (
    featureId: string,
    nextStatus: FeatureStatus,
    progressPercent?: number,
    notes?: string
  ) => {
    if (nextStatus === 'APPROVED' && currentUser.role !== 'CLIENT') {
      toast.error('Client Approval Required', 'Freelancers submit features; only Clients mark APPROVED.');
      return;
    }
    setState((prev) => ({
      ...prev,
      features: prev.features.map((f) =>
        f.id === featureId
          ? {
              ...f,
              status: nextStatus,
              progressPercent:
                progressPercent ??
                (nextStatus === 'APPROVED'
                  ? 100
                  : nextStatus === 'UNDER_REVIEW' || nextStatus === 'RESUBMITTED'
                  ? 95
                  : f.progressPercent),
              approvedByClient: nextStatus === 'APPROVED' ? true : f.approvedByClient,
              revisionNotes: notes ?? f.revisionNotes,
              actualCompletion: nextStatus === 'APPROVED' ? new Date().toISOString().split('T')[0] : f.actualCompletion,
            }
          : f
      ),
    }));
    toast.info('Feature Status Updated', `Feature transitioned to ${nextStatus.replace(/_/g, ' ')}.`);
  };

  const createChangeRequest = (
    payload: Omit<ChangeRequestRecord, 'id' | 'status' | 'createdAt' | 'clientApproved' | 'freelancerApproved'>
  ) => {
    const cr: ChangeRequestRecord = {
      ...payload,
      id: `CR-${Math.floor(200 + Math.random() * 799)}`,
      clientApproved: payload.requestedBy === 'CLIENT',
      freelancerApproved: payload.requestedBy === 'FREELANCER',
      status: payload.requestedBy === 'CLIENT' ? 'CLIENT_APPROVED' : 'FREELANCER_APPROVED',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, changeRequests: [cr, ...prev.changeRequests] }));
    appendActivity(payload.projectId, 'BASELINE', `Created Change Request ${cr.id}: "${cr.title}" (+₹${cr.additionalCost}).`);
    toast.success('Change Request Created', 'Counterparty approval required before revising baseline.');
  };

  const respondChangeRequest = (crId: string, role: 'CLIENT' | 'FREELANCER', approve: boolean) => {
    setState((prev) => {
      const target = prev.changeRequests.find((c) => c.id === crId);
      if (!target) return prev;
      const now = new Date().toISOString().split('T')[0];

      if (!approve) {
        return {
          ...prev,
          changeRequests: prev.changeRequests.map((c) =>
            c.id === crId ? { ...c, status: 'REJECTED' } : c
          ),
        };
      }

      const clientApproved = role === 'CLIENT' ? true : target.clientApproved;
      const freelancerApproved = role === 'FREELANCER' ? true : target.freelancerApproved;
      const bothApproved = clientApproved && freelancerApproved;
      const nextStatus: ChangeRequestRecord['status'] = bothApproved
        ? 'APPROVED'
        : clientApproved
        ? 'CLIENT_APPROVED'
        : 'FREELANCER_APPROVED';

      let nextBaselines = prev.baselines;
      if (bothApproved) {
        const base = prev.baselines[target.projectId] || getOrCreateBaseline(target.projectId);
        const deadlineDate = new Date(base.revisedDeadline);
        deadlineDate.setDate(deadlineDate.getDate() + (target.additionalDays || 0));
        nextBaselines = {
          ...prev.baselines,
          [target.projectId]: {
            ...base,
            revisedContractAmount: base.revisedContractAmount + target.additionalCost,
            revisedDeadline: deadlineDate.toISOString().split('T')[0],
          },
        };
      }

      return {
        ...prev,
        baselines: nextBaselines,
        changeRequests: prev.changeRequests.map((c) =>
          c.id === crId
            ? {
                ...c,
                clientApproved,
                freelancerApproved,
                clientApprovedAt: role === 'CLIENT' ? now : c.clientApprovedAt,
                freelancerApprovedAt: role === 'FREELANCER' ? now : c.freelancerApprovedAt,
                status: nextStatus,
              }
            : c
        ),
      };
    });
    toast.success(
      approve ? 'Approval Recorded' : 'Change Request Rejected',
      approve
        ? 'When both Client and Freelancer approve, Revised Baseline updates while Original Baseline stays preserved.'
        : 'Scope change request declined cleanly.'
    );
  };

  const addMonitoringTask = (
    payload: Omit<MonitoringTask, 'id' | 'createdAt' | 'updatedAt' | 'subtasks' | 'attachments' | 'commentsCount'>
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const task: MonitoringTask = {
      ...payload,
      id: `MT-${Math.floor(100 + Math.random() * 899)}`,
      subtasks: [],
      attachments: [],
      commentsCount: 0,
      createdAt: today,
      updatedAt: today,
    };
    setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    appendActivity(payload.projectId, 'TASK', `Created task "${payload.title}" (${payload.priority}).`);
    toast.success('Task Created', task.title);
  };

  const updateMonitoringTaskStatus = (
    taskId: string,
    status: MonitoringTaskStatus
  ): { ok: boolean; reason?: string } => {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, reason: 'Task not found' };

    if (
      (status === 'IN_PROGRESS' || status === 'IN_REVIEW' || status === 'COMPLETED') &&
      task.dependencyTaskIds.length > 0
    ) {
      const incompleteDeps = task.dependencyTaskIds
        .map((depId) => state.tasks.find((t) => t.id === depId))
        .filter((d) => d && d.status !== 'COMPLETED');
      if (incompleteDeps.length > 0) {
        const names = incompleteDeps.map((d) => d!.title).join(', ');
        toast.error(
          'Prerequisite Dependency Blocked',
          `Complete "${names}" before advancing "${task.title}".`
        );
        return { ok: false, reason: `Blocked by ${names}` };
      }
    }

    const today = new Date().toISOString().split('T')[0];
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status,
              progressPercent: status === 'COMPLETED' ? 100 : status === 'IN_REVIEW' ? 90 : status === 'IN_PROGRESS' ? Math.max(25, t.progressPercent) : t.progressPercent,
              actualStartDate: status === 'IN_PROGRESS' && !t.actualStartDate ? today : t.actualStartDate,
              actualEndDate: status === 'COMPLETED' ? today : t.actualEndDate,
              actualDurationDays: status === 'COMPLETED' && t.actualDurationDays === 0 ? t.expectedDurationDays : t.actualDurationDays,
              updatedAt: today,
            }
          : t
      ),
    }));
    appendActivity(task.projectId, 'TASK', `Moved task "${task.title}" to ${status}.`);
    toast.info('Task Updated', `${task.title} -> ${status}`);
    return { ok: true };
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)),
            }
          : t
      ),
    }));
  };

  const addTestCase = (tc: Omit<TestCaseRecord, 'id' | 'executedAt'>) => {
    const entry: TestCaseRecord = {
      ...tc,
      id: `TC-${Math.floor(20 + Math.random() * 79)}`,
      executedAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, testCases: [entry, ...prev.testCases] }));
    appendActivity(tc.projectId, 'QUALITY', `Added test case ${tc.testCaseCode}: ${tc.title}.`);
    toast.success('Test Case Added', entry.testCaseCode);
  };

  const updateTestStatus = (tcId: string, status: TestCaseStatus, actualResult?: string) => {
    setState((prev) => ({
      ...prev,
      testCases: prev.testCases.map((tc) =>
        tc.id === tcId
          ? {
              ...tc,
              status,
              actualResult: actualResult ?? tc.actualResult,
              executedAt: new Date().toISOString().split('T')[0],
            }
          : tc
      ),
    }));
    toast.info('Test Case Executed', `Marked as ${status.replace(/_/g, ' ')}.`);
  };

  const reportBug = (bug: Omit<BugReportRecord, 'id' | 'reportedDate' | 'status'>) => {
    const entry: BugReportRecord = {
      ...bug,
      id: `BUG-${Math.floor(10 + Math.random() * 89)}`,
      reportedDate: new Date().toISOString().split('T')[0],
      status: 'OPEN',
    };
    setState((prev) => ({ ...prev, bugs: [entry, ...prev.bugs] }));
    appendActivity(bug.projectId, 'QUALITY', `Reported ${bug.severity} bug: ${bug.title}.`);
    toast.error('Bug Logged', `${entry.id} (${bug.severity}) opened.`);
  };

  const updateBugStatus = (bugId: string, status: BugStatus, notes?: string) => {
    setState((prev) => ({
      ...prev,
      bugs: prev.bugs.map((b) =>
        b.id === bugId ? { ...b, status, resolutionNotes: notes ?? b.resolutionNotes } : b
      ),
    }));
    toast.success('Bug Status Updated', `${bugId} -> ${status}`);
  };

  const addRisk = (risk: Omit<RiskRegisterItem, 'id' | 'riskScore' | 'createdAt' | 'updatedAt'>) => {
    const scoreMap: Record<RiskLevel, number> = { LOW: 1, MEDIUM: 2, HIGH: 3 };
    const riskScore = Math.min(99, scoreMap[risk.probability] * scoreMap[risk.impact] * 11);
    const today = new Date().toISOString().split('T')[0];
    const item: RiskRegisterItem = {
      ...risk,
      id: `RSK-${Math.floor(20 + Math.random() * 79)}`,
      riskScore,
      createdAt: today,
      updatedAt: today,
    };
    setState((prev) => ({ ...prev, risks: [item, ...prev.risks] }));
    appendActivity(risk.projectId, 'BASELINE', `Logged ${risk.category} risk: ${risk.title} (Score ${riskScore}).`);
    toast.info('Risk Registered', `${item.title} (Score ${riskScore}/99)`);
  };

  const updateRiskStatus = (riskId: string, status: RiskStatus) => {
    setState((prev) => ({
      ...prev,
      risks: prev.risks.map((r) =>
        r.id === riskId ? { ...r, status, updatedAt: new Date().toISOString().split('T')[0] } : r
      ),
    }));
  };

  const addIssue = (issue: Omit<MonitoringStoreState['issues'][number], 'id' | 'status'>) => {
    const item = {
      ...issue,
      id: `ISS-${Math.floor(20 + Math.random() * 79)}`,
      status: 'OPEN' as IssueStatus,
    };
    setState((prev) => ({ ...prev, issues: [item, ...prev.issues] }));
    toast.info('Issue Logged', item.title);
  };

  const resolveIssue = (issueId: string, notes: string) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((i) =>
        i.id === issueId ? { ...i, status: 'RESOLVED', resolutionNotes: notes } : i
      ),
    }));
    toast.success('Issue Resolved', issueId);
  };

  const uploadDeliverableVersion = (
    payload: Omit<DeliverableVersionRecord, 'id' | 'uploadedAt' | 'approvalStatus'>
  ) => {
    const item: DeliverableVersionRecord = {
      ...payload,
      id: `DLV-${Date.now().toString().slice(-4)}`,
      uploadedAt: new Date().toISOString().split('T')[0],
      approvalStatus: 'PENDING',
    };
    setState((prev) => ({ ...prev, deliverables: [item, ...prev.deliverables] }));
    appendActivity(payload.projectId, 'FILE', `Uploaded ${payload.moduleName} ${payload.version} (${payload.fileName}).`);
    toast.success('Deliverable Version Uploaded', `${payload.moduleName} ${payload.version} preserved in history.`);
  };

  const reviewDeliverableVersion = (id: string, decision: 'APPROVED' | 'REVISION_REQUESTED') => {
    if (currentUser.role !== 'CLIENT') {
      toast.error('Client Authorization Required', 'Only Clients approve or request deliverable modifications.');
      return;
    }
    setState((prev) => ({
      ...prev,
      deliverables: prev.deliverables.map((d) =>
        d.id === id
          ? {
              ...d,
              approvalStatus: decision,
              approvedTimestamp:
                decision === 'APPROVED' ? new Date().toLocaleString() : d.approvedTimestamp,
            }
          : d
      ),
    }));
    toast.success('Deliverable Reviewed', `Marked as ${decision.replace(/_/g, ' ')}.`);
  };

  const requestExpense = (payload: Omit<ProjectExpenseItem, 'id' | 'approved' | 'date'>) => {
    const item: ProjectExpenseItem = {
      ...payload,
      id: `EXP-${Date.now().toString().slice(-4)}`,
      approved: currentUser.role === 'CLIENT',
      date: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, expenses: [item, ...prev.expenses] }));
    appendActivity(payload.projectId, 'PAYMENT', `Requested expense "${payload.title}" (₹${payload.amount.toLocaleString()}).`);
    toast.info('Expense Recorded', `${payload.title} queued for approval.`);
  };

  const approveExpense = (expenseId: string) => {
    if (currentUser.role !== 'CLIENT') {
      toast.error('Client Approval Required', 'Only Clients approve additional project expenses.');
      return;
    }
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === expenseId ? { ...e, approved: true } : e)),
    }));
    toast.success('Expense Approved', 'Additional expense included in project budget tracking.');
  };

  const updateAlertConfig = (patch: Partial<MonitoringAlertConfig>) => {
    setState((prev) => ({ ...prev, alertConfig: { ...prev.alertConfig, ...patch } }));
    toast.success('Alert Thresholds Saved', 'Budget and deadline alert rules updated.');
  };

  const convertMeetingActionToTask = (draftId: string, actionId: string) => {
    const draft = state.meetingDrafts.find((d) => d.id === draftId);
    const act = draft?.actionItems.find((a) => a.id === actionId);
    if (!draft || !act || act.convertedToTask) return;

    addMonitoringTask({
      projectId: draft.projectId,
      title: act.title,
      description: `Converted from AI Meeting Action Item (${draft.meetingTitle}).`,
      assignedPerson: act.assignee,
      priority: 'HIGH',
      assignedDate: new Date().toISOString().split('T')[0],
      expectedStartDate: new Date().toISOString().split('T')[0],
      expectedEndDate: act.deadline,
      expectedDurationDays: 3,
      actualDurationDays: 0,
      estimatedHours: 8,
      actualHours: 0,
      progressPercent: 0,
      status: 'TODO',
      dependencyTaskIds: [],
    });

    setState((prev) => ({
      ...prev,
      meetingDrafts: prev.meetingDrafts.map((d) =>
        d.id === draftId
          ? {
              ...d,
              actionItems: d.actionItems.map((ai) =>
                ai.id === actionId ? { ...ai, convertedToTask: true } : ai
              ),
            }
          : d
      ),
    }));
  };

  return (
    <MonitoringContext.Provider
      value={{
        state,
        activeTimer,
        getProjectSnapshot,
        startTimer,
        pauseTimer,
        resumeTimer,
        stopTimerAndSaveLog,
        addManualTimeLog,
        approveTimeLog,
        addFeature,
        updateFeatureStatus,
        createChangeRequest,
        respondChangeRequest,
        addMonitoringTask,
        updateMonitoringTaskStatus,
        toggleSubtask,
        addTestCase,
        updateTestStatus,
        reportBug,
        updateBugStatus,
        addRisk,
        updateRiskStatus,
        addIssue,
        resolveIssue,
        uploadDeliverableVersion,
        reviewDeliverableVersion,
        requestExpense,
        approveExpense,
        updateAlertConfig,
        convertMeetingActionToTask,
      }}
    >
      {children}
    </MonitoringContext.Provider>
  );
};

export const useMonitoring = () => {
  const ctx = useContext(MonitoringContext);
  if (!ctx) throw new Error('useMonitoring must be used within MonitoringProvider');
  return ctx;
};
