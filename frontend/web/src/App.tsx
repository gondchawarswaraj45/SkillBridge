import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { PlatformProvider } from '@/context/PlatformContext';
import { AppProvider } from '@/context/AppContext';
import { MonitoringProvider } from '@/context/MonitoringContext';
import { MonitoringDashboardPage } from '@/pages/monitoring/MonitoringDashboardPage';
import { TimeMonitoringPage } from '@/pages/monitoring/TimeMonitoringPage';
import { BudgetMonitoringPage } from '@/pages/monitoring/BudgetMonitoringPage';
import { FeatureMonitoringPage, ChangeRequestsPage } from '@/pages/monitoring/FeatureAndChangePages';
import { TaskMonitoringPage, MilestoneMonitoringPage } from '@/pages/monitoring/TaskAndMilestonePages';
import { QualityMonitoringPage, ResourceMonitoringPage, RiskMonitoringPage } from '@/pages/monitoring/QualityResourceRiskPages';
import { DeliverablesMonitoringPage, ActivityMonitoringPage, PerformanceMonitoringPage } from '@/pages/monitoring/DeliverablesActivityPerfPages';
import { AiMonitoringAssistantPage } from '@/pages/monitoring/AiMonitoringAssistantPage';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { NetworkStatusMonitor } from '@/components/common/NetworkStatusMonitor';
import { RoleGuard } from '@/components/common/RoleGuard';
import { HomePage } from '@/pages/public/HomePage';
import { AboutPage } from '@/pages/public/AboutPage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { FeaturesPage } from '@/pages/public/FeaturesPage';
import { AiFeaturesHubPage } from '@/pages/public/AiFeaturesHubPage';
import { FindFreelancersPage } from '@/pages/public/FindFreelancersPage';
import { PublicFreelancerProfile } from '@/pages/public/PublicFreelancerProfile';
import { FindProjectsPage } from '@/pages/public/FindProjectsPage';
import { PublicProjectDetails } from '@/pages/public/PublicProjectDetails';
import { CategoriesPage } from '@/pages/public/CategoriesPage';
import { PricingPage } from '@/pages/public/PricingPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { FaqPage } from '@/pages/public/FaqPage';
import { TestimonialsPage } from '@/pages/public/TestimonialsPage';
import { BlogResourcesPage } from '@/pages/public/BlogResourcesPage';
import {
  TermsPage,
  PrivacyPage,
  CookiePolicyPage,
  RefundPolicyPage,
  PaymentPolicyPage,
  CommunityGuidelinesPage,
  SecurityPage,
} from '@/pages/public/LegalPages';
import { AiToolPage } from '@/pages/ai/AiToolPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { AdminLoginPage } from '@/pages/auth/AdminLoginPage';
import { RegisterChoicePage } from '@/pages/auth/RegisterChoicePage';
import { ClientRegisterPage } from '@/pages/auth/ClientRegisterPage';
import { FreelancerRegisterPage } from '@/pages/auth/FreelancerRegisterPage';
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { AuthSuccessPage } from '@/pages/auth/AuthSuccessPage';
import { AccountSuspendedPage } from '@/pages/auth/AccountSuspendedPage';
import { AccountPendingPage } from '@/pages/auth/AccountPendingPage';
import { WelcomeStep } from '@/pages/onboarding/freelancer/WelcomeStep';
import { PersonalInfoStep } from '@/pages/onboarding/freelancer/PersonalInfoStep';
import { SkillsStep } from '@/pages/onboarding/freelancer/SkillsStep';
import { ExperienceEducationStep } from '@/pages/onboarding/freelancer/ExperienceEducationStep';
import { ResumeUploadStep } from '@/pages/onboarding/freelancer/ResumeUploadStep';
import { AiResumeAnalysisStep } from '@/pages/onboarding/freelancer/AiResumeAnalysisStep';
import { PortfolioSetupStep } from '@/pages/onboarding/freelancer/PortfolioSetupStep';
import { SocialIntegrationsStep } from '@/pages/onboarding/freelancer/SocialIntegrationsStep';
import { PreferencesStep } from '@/pages/onboarding/freelancer/PreferencesStep';
import { ProfilePreviewStep } from '@/pages/onboarding/freelancer/ProfilePreviewStep';
import { ClientWelcomeStep } from '@/pages/onboarding/client/ClientWelcomeStep';
import { ClientPersonalStep } from '@/pages/onboarding/client/ClientPersonalStep';
import { ClientCompanyStep } from '@/pages/onboarding/client/ClientCompanyStep';
import { ClientPreferencesStep } from '@/pages/onboarding/client/ClientPreferencesStep';
import { ClientPreviewStep } from '@/pages/onboarding/client/ClientPreviewStep';
import { FreelancerDashboard } from '@/pages/freelancer/FreelancerDashboard';
import { BrowseProjectsPage } from '@/pages/freelancer/BrowseProjectsPage';
import { FreelancerJobDetailPage } from '@/pages/freelancer/FreelancerJobDetailPage';
import { SubmitProposalPage } from '@/pages/freelancer/SubmitProposalPage';
import { ProposalPreviewPage } from '@/pages/freelancer/ProposalPreviewPage';
import { MyProposalsPage } from '@/pages/freelancer/MyProposalsPage';
import { ProposalDetailsPage } from '@/pages/freelancer/ProposalDetailsPage';
import { SavedProjectsPage } from '@/pages/freelancer/SavedProjectsPage';
import { AiRecommendationsPage } from '@/pages/freelancer/AiRecommendationsPage';
import { FreelancerProfilePage } from '@/pages/freelancer/FreelancerProfilePage';
import { EditFreelancerProfile } from '@/pages/freelancer/EditFreelancerProfile';
import { PortfolioManagementPage } from '@/pages/freelancer/PortfolioManagementPage';
import { AddPortfolioProjectPage } from '@/pages/freelancer/AddPortfolioProjectPage';
import { PortfolioDetailsPage } from '@/pages/freelancer/PortfolioDetailsPage';
import { ResumeManagementPage } from '@/pages/freelancer/ResumeManagementPage';
import { AiCareerCenterPage } from '@/pages/freelancer/ai/AiCareerCenterPage';
import { AiResumeAnalyzerPage } from '@/pages/freelancer/ai/AiResumeAnalyzerPage';
import { AiPortfolioAnalyzer } from '@/pages/freelancer/ai/AiPortfolioAnalyzer';
import { AiProposalAssistPage } from '@/pages/freelancer/ai/AiProposalAssistPage';
import { AiCareerCoachPage } from '@/pages/freelancer/ai/AiCareerCoachPage';
import { AiSkillGapPage } from '@/pages/freelancer/ai/AiSkillGapPage';
import { AiProfileOptimizerPage } from '@/pages/freelancer/ai/AiProfileOptimizerPage';
import { AiHistoryPage } from '@/pages/freelancer/ai/AiHistoryPage';
import { FreelancerContractsPage } from '@/pages/freelancer/FreelancerContractsPage';
import { FreelancerMyProjectsPage } from '@/pages/freelancer/FreelancerMyProjectsPage';
import { ProjectOverviewView } from '@/pages/workspace/ProjectOverviewView';
import { ContractDetailsView } from '@/pages/workspace/ContractDetailsView';
import { MilestoneManagementView } from '@/pages/workspace/MilestoneManagementView';
import { MilestoneDetailsView } from '@/pages/workspace/MilestoneDetailsView';
import { KanbanBoardView } from '@/pages/workspace/KanbanBoardView';
import { TaskDetailsView } from '@/pages/workspace/TaskDetailsView';
import { SubmitDeliverableView } from '@/pages/workspace/SubmitDeliverableView';
import { WorkRevisionView } from '@/pages/workspace/WorkRevisionView';
import { DeliverableReviewView } from '@/pages/workspace/DeliverableReviewView';
import { ProjectFilesView } from '@/pages/workspace/ProjectFilesView';
import { ProjectActivityView } from '@/pages/workspace/ProjectActivityView';
import { ProjectCompletionView } from '@/pages/workspace/ProjectCompletionView';
import { ClientDashboard } from '@/pages/client/ClientDashboard';
import { ClientProfilePage } from '@/pages/client/ClientProfilePage';
import { ClientFindFreelancersPage } from '@/pages/client/ClientFindFreelancersPage';
import { ClientFreelancerDetailPage } from '@/pages/client/ClientFreelancerDetailPage';
import { AiTalentMatchingPage } from '@/pages/client/AiTalentMatchingPage';
import { CompareFreelancersPage } from '@/pages/client/CompareFreelancersPage';
import { SavedFreelancersPage } from '@/pages/client/SavedFreelancersPage';
import { ClientMyProjectsPage } from '@/pages/client/ClientMyProjectsPage';
import { PostProjectWizardPage } from '@/pages/client/PostProjectWizardPage';
import { ProjectPreviewPage } from '@/pages/client/ProjectPreviewPage';
import { ClientProjectDetailsPage } from '@/pages/client/ClientProjectDetailsPage';
import {
  ClientAiHubPage,
  ClientAiProjectGeneratorPage,
  ClientAiBudgetEstimatorPage,
  ClientAiTimelineEstimatorPage,
} from '@/pages/client/ai/ClientAiToolsPages';
import { ClientAllProposalsPage } from '@/pages/client/ClientAllProposalsPage';
import { ProjectProposalsPage } from '@/pages/client/ProjectProposalsPage';
import { ClientProposalDetailPage } from '@/pages/client/ClientProposalDetailPage';
import { HireFreelancerPage } from '@/pages/client/HireFreelancerPage';
import { CreateContractPage } from '@/pages/client/CreateContractPage';
import { ContractConfirmationPage } from '@/pages/client/ContractConfirmationPage';
import { HiredFreelancersPage } from '@/pages/client/HiredFreelancersPage';
import { ClientContractsPage } from '@/pages/client/ClientContractsPage';
import { PaymentDashboardPage } from '@/pages/payments/PaymentDashboardPage';
import { PaymentDetailsPage } from '@/pages/payments/PaymentDetailsPage';
import { FundMilestonePage } from '@/pages/payments/FundMilestonePage';
import { PaymentSuccessPage, PaymentFailurePage } from '@/pages/payments/PaymentResultPages';
import { TransactionHistoryPage } from '@/pages/payments/TransactionHistoryPage';
import { FreelancerWalletPage } from '@/pages/payments/FreelancerWalletPage';
import { WithdrawalRequestPage } from '@/pages/payments/WithdrawalRequestPage';
import { WithdrawalHistoryPage } from '@/pages/payments/WithdrawalHistoryPage';
import { PaymentMethodsPage } from '@/pages/payments/PaymentMethodsPage';
import { InvoicesReceiptsPage } from '@/pages/payments/InvoicesReceiptsPage';
import { AiScamSecurityCenterPage } from '@/pages/ai/AiScamSecurityCenterPage';
import { AiAnalyzeProjectRiskPage } from '@/pages/ai/AiAnalyzeProjectRiskPage';
import { ReportSuspiciousActivityPage } from '@/pages/ai/ReportSuspiciousActivityPage';
import { MyReportsPage } from '@/pages/ai/MyReportsPage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminUserDetailPage } from '@/pages/admin/AdminUserDetailPage';
import { AdminVerificationsPage } from '@/pages/admin/AdminVerificationsPage';
import { AdminSuspendedUsersPage } from '@/pages/admin/AdminSuspendedUsersPage';
import { AdminProjectsPage } from '@/pages/admin/AdminProjectsPage';
import { AdminProjectDetailPage } from '@/pages/admin/AdminProjectDetailPage';
import { AdminProposalsPage } from '@/pages/admin/AdminProposalsPage';
import { AdminContractsPage } from '@/pages/admin/AdminContractsPage';
import { AdminContractDetailPage } from '@/pages/admin/AdminContractDetailPage';
import {
  AdminPaymentsPage,
  AdminPaymentDetailPage,
  AdminWithdrawalsPage,
  AdminRefundsPage,
  AdminRevenuePage,
} from '@/pages/admin/AdminFinancePages';
import {
  AdminDisputesListPage,
  AdminDisputeDetailPage,
  AdminDisputeResolvePage,
} from '@/pages/admin/AdminDisputesPage';
import {
  AdminReportsListPage,
  AdminReportDetailPage,
  AdminReviewModerationPage,
  AdminCategoriesPage,
  AdminSkillsPage,
} from '@/pages/admin/AdminModerationPages';
import {
  AdminAiMonitoringPage,
  AdminAiScamsPage,
  AdminAiMatchingAnalyticsPage,
  AdminAiSettingsPage,
  AdminAiLogsPage,
} from '@/pages/admin/AdminAiMonitoringPages';
import { AdminAnalyticsPage } from '@/pages/admin/AdminAnalyticsPages';
import {
  AdminSettingsPage,
  AdminAuditLogsPage,
  AdminProfilePage,
  AdminNotificationsPage,
} from '@/pages/admin/AdminSystemPages';
import { MessagesPage } from '@/pages/communication/MessagesPage';
import { IndividualChatPage } from '@/pages/communication/IndividualChatPage';
import { ConversationFilesPage } from '@/pages/communication/ConversationFilesPage';
import { MeetingsHubPage } from '@/pages/communication/MeetingsHubPage';
import { ScheduleMeetingPage } from '@/pages/communication/ScheduleMeetingPage';
import { MeetingDetailsPage } from '@/pages/communication/MeetingDetailsPage';
import { VideoMeetingRoomPage } from '@/pages/communication/VideoMeetingRoomPage';
import { AiMeetingSummaryPage } from '@/pages/communication/AiMeetingSummaryPage';
import { CalendarPage } from '@/pages/calendar/CalendarPage';
import { EventDetailsPage } from '@/pages/calendar/EventDetailsPage';
import { NotificationsPage } from '@/pages/calendar/NotificationsPage';
import { NotificationSettingsPage } from '@/pages/calendar/NotificationSettingsPage';
import { ReviewsListPage } from '@/pages/reviews/ReviewsListPage';
import { SubmitReviewPage } from '@/pages/reviews/SubmitReviewPage';
import { ReviewDetailsPage } from '@/pages/reviews/ReviewDetailsPage';
import { UserSettingsPage } from '@/pages/settings/UserSettingsPages';
import {
  HelpCenterPage,
  SupportTicketsPage,
  CreateSupportTicketPage,
  SupportTicketDetailsPage,
  SupportChatPage,
} from '@/pages/support/HelpSupportPages';
import {
  NotFoundPage,
  ForbiddenPage,
  ServerErrorPage,
  MaintenancePage,
  OfflinePage,
  SessionExpiredPage,
  AccessDeniedPage,
} from '@/pages/system/SystemErrorPages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <PlatformProvider>
              <AppProvider>
                <MonitoringProvider>
                  <BrowserRouter>
                    <NetworkStatusMonitor />
                    <Routes>
                    {/* Public Website & Marketing Ecosystem (Pages 1-16) */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/marketplace" element={<FindProjectsPage />} />
                    <Route path="/projects" element={<FindProjectsPage />} />
                    <Route path="/projects/:id" element={<PublicProjectDetails />} />
                    <Route path="/projects/:id/apply" element={<PublicProjectDetails />} />
                    <Route path="/talent" element={<FindFreelancersPage />} />
                    <Route path="/freelancers" element={<FindFreelancersPage />} />
                    <Route path="/freelancers/:id" element={<PublicFreelancerProfile />} />
                    <Route path="/categories" element={<CategoriesPage />} />
                    <Route path="/categories/:categoryId" element={<CategoriesPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/how-it-works" element={<HowItWorksPage />} />
                    <Route path="/how-it-works/:tab" element={<HowItWorksPage />} />
                    <Route path="/features" element={<FeaturesPage />} />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route path="/help" element={<HelpCenterPage />} />
                    <Route path="/support/new" element={<CreateSupportTicketPage />} />
                    <Route path="/support/chat" element={<SupportChatPage />} />
                    <Route path="/support/:id" element={<SupportTicketDetailsPage />} />
                    <Route path="/support" element={<SupportTicketsPage />} />
                    <Route path="/testimonials" element={<TestimonialsPage />} />
                    <Route path="/blog" element={<BlogResourcesPage />} />
                    <Route path="/blog/:slug" element={<BlogResourcesPage />} />
                    <Route path="/resources" element={<BlogResourcesPage />} />
                    <Route path="/guides" element={<BlogResourcesPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/privacy" element={<PrivacyPage />} />
                    <Route path="/cookies" element={<CookiePolicyPage />} />
                    <Route path="/refund-policy" element={<RefundPolicyPage />} />
                    <Route path="/payment-policy" element={<PaymentPolicyPage />} />
                    <Route path="/community-guidelines" element={<CommunityGuidelinesPage />} />
                    <Route path="/security" element={<SecurityPage />} />

                    {/* AI Features Showcase & Interactive Workspace Tools */}
                    <Route path="/ai-suite" element={<AiFeaturesHubPage />} />
                    <Route path="/ai-features" element={<AiFeaturesHubPage />} />
                    <Route path="/ai-features/:tool" element={<AiFeaturesHubPage />} />
                    <Route path="/ai/resume-analyzer" element={<AiToolPage />} />
                    <Route path="/ai/proposal-coach" element={<AiToolPage />} />
                    <Route path="/ai/budget-estimator" element={<AiToolPage />} />
                    <Route path="/ai/career-coach" element={<AiToolPage />} />
                    <Route path="/ai-security" element={<AiScamSecurityCenterPage />} />
                    <Route path="/ai-security/project-analysis" element={<AiAnalyzeProjectRiskPage />} />

                    {/* Auth, Verification & Status Module (Pages 17-26 + Isolated Admin Login) */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="/admin-login" element={<AdminLoginPage />} />
                    <Route path="/register" element={<RegisterChoicePage />} />
                    <Route path="/register/client" element={<ClientRegisterPage />} />
                    <Route path="/register/freelancer" element={<FreelancerRegisterPage />} />
                    <Route path="/verify-email" element={<VerifyEmailPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                    <Route path="/auth/success" element={<AuthSuccessPage />} />
                    <Route path="/account-suspended" element={<AccountSuspendedPage />} />
                    <Route path="/account-verification-pending" element={<AccountPendingPage />} />

                    {/* Freelancer Portal (Guarded) */}
                    <Route element={<RoleGuard allowedRoles={['FREELANCER']} />}>
                      <Route path="/freelancer/dashboard" element={<FreelancerDashboard />} />
                      <Route path="/freelancer/onboarding/welcome" element={<WelcomeStep />} />
                      <Route path="/freelancer/onboarding/personal" element={<PersonalInfoStep />} />
                      <Route path="/freelancer/onboarding/skills" element={<SkillsStep />} />
                      <Route path="/freelancer/onboarding/experience" element={<ExperienceEducationStep />} />
                      <Route path="/freelancer/onboarding/resume" element={<ResumeUploadStep />} />
                      <Route path="/freelancer/onboarding/resume-analysis" element={<AiResumeAnalysisStep />} />
                      <Route path="/freelancer/onboarding/portfolio" element={<PortfolioSetupStep />} />
                      <Route path="/freelancer/onboarding/integrations" element={<SocialIntegrationsStep />} />
                      <Route path="/freelancer/onboarding/preferences" element={<PreferencesStep />} />
                      <Route path="/freelancer/onboarding/preview" element={<ProfilePreviewStep />} />
                      <Route path="/freelancer/jobs" element={<BrowseProjectsPage />} />
                      <Route path="/freelancer/jobs/:id" element={<FreelancerJobDetailPage />} />
                      <Route path="/freelancer/jobs/:id/apply" element={<SubmitProposalPage />} />
                      <Route path="/freelancer/jobs/:id/apply/preview" element={<ProposalPreviewPage />} />
                      <Route path="/freelancer/saved-projects" element={<SavedProjectsPage />} />
                      <Route path="/freelancer/recommendations" element={<AiRecommendationsPage />} />
                      <Route path="/freelancer/proposals" element={<MyProposalsPage />} />
                      <Route path="/freelancer/proposals/:id" element={<ProposalDetailsPage />} />
                      <Route path="/freelancer/projects" element={<FreelancerMyProjectsPage />} />
                      <Route path="/freelancer/projects/:id" element={<ProjectOverviewView />} />
                      <Route path="/freelancer/projects/:id/contract" element={<ContractDetailsView />} />
                      <Route path="/freelancer/projects/:id/milestones" element={<MilestoneManagementView />} />
                      <Route path="/freelancer/projects/:id/milestones/:milestoneId" element={<MilestoneDetailsView />} />
                      <Route path="/freelancer/projects/:id/kanban" element={<KanbanBoardView />} />
                      <Route path="/freelancer/projects/:id/tasks/:taskId" element={<TaskDetailsView />} />
                      <Route path="/freelancer/projects/:id/submit-work" element={<SubmitDeliverableView />} />
                      <Route path="/freelancer/projects/:id/revisions" element={<WorkRevisionView />} />
                      <Route path="/freelancer/projects/:id/files" element={<ProjectFilesView />} />
                      <Route path="/freelancer/projects/:id/activity" element={<ProjectActivityView />} />
                      <Route path="/freelancer/projects/:id/monitoring" element={<MonitoringDashboardPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/time" element={<TimeMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/budget" element={<BudgetMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/features" element={<FeatureMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/tasks" element={<TaskMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/milestones" element={<MilestoneMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/quality" element={<QualityMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/resources" element={<ResourceMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/risks" element={<RiskMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/deliverables" element={<DeliverablesMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/activity" element={<ActivityMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/performance" element={<PerformanceMonitoringPage />} />
                      <Route path="/freelancer/projects/:id/monitoring/ai" element={<AiMonitoringAssistantPage />} />
                      <Route path="/freelancer/projects/:id/change-requests" element={<ChangeRequestsPage />} />
                      <Route path="/freelancer/contracts/:id" element={<ContractDetailsView />} />
                      <Route path="/freelancer/contracts" element={<FreelancerContractsPage />} />
                      <Route path="/freelancer/earnings" element={<PaymentDashboardPage />} />
                      <Route path="/freelancer/transactions" element={<TransactionHistoryPage />} />
                      <Route path="/freelancer/wallet" element={<FreelancerWalletPage />} />
                      <Route path="/freelancer/withdraw" element={<WithdrawalRequestPage />} />
                      <Route path="/freelancer/withdrawals" element={<WithdrawalHistoryPage />} />
                      <Route path="/freelancer/profile" element={<FreelancerProfilePage />} />
                      <Route path="/freelancer/profile/edit" element={<EditFreelancerProfile />} />
                      <Route path="/freelancer/portfolio" element={<PortfolioManagementPage />} />
                      <Route path="/freelancer/portfolio/new" element={<AddPortfolioProjectPage />} />
                      <Route path="/freelancer/portfolio/:id/edit" element={<AddPortfolioProjectPage />} />
                      <Route path="/freelancer/portfolio/:id" element={<PortfolioDetailsPage />} />
                      <Route path="/freelancer/resume" element={<ResumeManagementPage />} />
                      <Route path="/freelancer/ai" element={<AiCareerCenterPage />} />
                      <Route path="/freelancer/ai/resume-analyzer" element={<AiResumeAnalyzerPage />} />
                      <Route path="/freelancer/ai/portfolio-analyzer" element={<AiPortfolioAnalyzer />} />
                      <Route path="/freelancer/ai/proposal-assistant" element={<AiProposalAssistPage />} />
                      <Route path="/freelancer/ai/career-coach" element={<AiCareerCoachPage />} />
                      <Route path="/freelancer/ai/skill-gap" element={<AiSkillGapPage />} />
                      <Route path="/freelancer/ai/profile-optimizer" element={<AiProfileOptimizerPage />} />
                      <Route path="/freelancer/ai/history" element={<AiHistoryPage />} />
                      <Route path="/freelancer/messages/:conversationId/files" element={<ConversationFilesPage />} />
                      <Route path="/freelancer/messages/:conversationId" element={<IndividualChatPage />} />
                      <Route path="/freelancer/messages" element={<MessagesPage />} />
                      <Route path="/freelancer/meetings/schedule" element={<ScheduleMeetingPage />} />
                      <Route path="/freelancer/meetings/:id/room" element={<VideoMeetingRoomPage />} />
                      <Route path="/freelancer/meetings/:id/summary" element={<AiMeetingSummaryPage />} />
                      <Route path="/freelancer/meetings/:id" element={<MeetingDetailsPage />} />
                      <Route path="/freelancer/meetings" element={<MeetingsHubPage />} />
                      <Route path="/freelancer/calendar" element={<CalendarPage />} />
                      <Route path="/freelancer/reviews" element={<ReviewsListPage />} />
                      <Route path="/freelancer/notifications" element={<NotificationsPage />} />
                      <Route path="/freelancer/settings" element={<UserSettingsPage />} />
                      <Route path="/freelancer/support" element={<HelpCenterPage />} />
                    </Route>

                    {/* Client Portal (Guarded) */}
                    <Route element={<RoleGuard allowedRoles={['CLIENT']} />}>
                      <Route path="/client/dashboard" element={<ClientDashboard />} />
                      <Route path="/client/onboarding/welcome" element={<ClientWelcomeStep />} />
                      <Route path="/client/onboarding/personal" element={<ClientPersonalStep />} />
                      <Route path="/client/onboarding/company" element={<ClientCompanyStep />} />
                      <Route path="/client/onboarding/preferences" element={<ClientPreferencesStep />} />
                      <Route path="/client/onboarding/preview" element={<ClientPreviewStep />} />
                      <Route path="/client/post-job" element={<PostProjectWizardPage />} />
                      <Route path="/client/projects/new" element={<PostProjectWizardPage />} />
                      <Route path="/client/projects/preview" element={<ProjectPreviewPage />} />
                      <Route path="/client/projects/:id/proposals" element={<ProjectProposalsPage />} />
                      <Route path="/client/projects/:id/workspace" element={<ProjectOverviewView />} />
                      <Route path="/client/projects/:id/contract" element={<ContractDetailsView />} />
                      <Route path="/client/projects/:id/milestones" element={<MilestoneManagementView />} />
                      <Route path="/client/projects/:id/milestones/:milestoneId" element={<MilestoneDetailsView />} />
                      <Route path="/client/projects/:id/review" element={<DeliverableReviewView />} />
                      <Route path="/client/projects/:id/kanban" element={<KanbanBoardView />} />
                      <Route path="/client/projects/:id/tasks/:taskId" element={<TaskDetailsView />} />
                      <Route path="/client/projects/:id/files" element={<ProjectFilesView />} />
                      <Route path="/client/projects/:id/revisions" element={<WorkRevisionView />} />
                      <Route path="/client/projects/:id/activity" element={<ProjectActivityView />} />
                      <Route path="/client/projects/:id/completion" element={<ProjectCompletionView />} />
                      <Route path="/client/projects/:id/monitoring" element={<MonitoringDashboardPage />} />
                      <Route path="/client/projects/:id/monitoring/time" element={<TimeMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/budget" element={<BudgetMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/features" element={<FeatureMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/tasks" element={<TaskMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/milestones" element={<MilestoneMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/quality" element={<QualityMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/resources" element={<ResourceMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/risks" element={<RiskMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/deliverables" element={<DeliverablesMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/activity" element={<ActivityMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/performance" element={<PerformanceMonitoringPage />} />
                      <Route path="/client/projects/:id/monitoring/ai" element={<AiMonitoringAssistantPage />} />
                      <Route path="/client/projects/:id/change-requests" element={<ChangeRequestsPage />} />
                      <Route path="/client/projects/:id" element={<ClientProjectDetailsPage />} />
                      <Route path="/client/projects" element={<ClientMyProjectsPage />} />
                      <Route path="/client/freelancers" element={<ClientFindFreelancersPage />} />
                      <Route path="/client/freelancers/compare" element={<CompareFreelancersPage />} />
                      <Route path="/client/freelancers/:id" element={<ClientFreelancerDetailPage />} />
                      <Route path="/client/saved-freelancers" element={<SavedFreelancersPage />} />
                      <Route path="/client/hire/:proposalId" element={<HireFreelancerPage />} />
                      <Route path="/client/proposals" element={<ClientAllProposalsPage />} />
                      <Route path="/client/proposals/:id" element={<ClientProposalDetailPage />} />
                      <Route path="/client/contracts/create" element={<CreateContractPage />} />
                      <Route path="/client/contracts/:id/confirmation" element={<ContractConfirmationPage />} />
                      <Route path="/client/contracts/:id" element={<ContractDetailsView />} />
                      <Route path="/client/contracts" element={<ClientContractsPage />} />
                      <Route path="/client/hired" element={<HiredFreelancersPage />} />
                      <Route path="/client/billing" element={<PaymentDashboardPage />} />
                      <Route path="/client/payments" element={<PaymentDashboardPage />} />
                      <Route path="/client/payments/fund/:milestoneId" element={<FundMilestonePage />} />
                      <Route path="/client/transactions" element={<TransactionHistoryPage />} />
                      <Route path="/client/profile" element={<ClientProfilePage />} />
                      <Route path="/client/profile/edit" element={<ClientProfilePage />} />
                      <Route path="/client/ai" element={<ClientAiHubPage />} />
                      <Route path="/client/ai/project-generator" element={<ClientAiProjectGeneratorPage />} />
                      <Route path="/client/ai/budget-estimator" element={<ClientAiBudgetEstimatorPage />} />
                      <Route path="/client/ai/timeline-estimator" element={<ClientAiTimelineEstimatorPage />} />
                      <Route path="/client/ai/talent-matching" element={<AiTalentMatchingPage />} />
                      <Route path="/client/messages/:conversationId/files" element={<ConversationFilesPage />} />
                      <Route path="/client/messages/:conversationId" element={<IndividualChatPage />} />
                      <Route path="/client/messages" element={<MessagesPage />} />
                      <Route path="/client/meetings/schedule" element={<ScheduleMeetingPage />} />
                      <Route path="/client/meetings/:id/room" element={<VideoMeetingRoomPage />} />
                      <Route path="/client/meetings/:id/summary" element={<AiMeetingSummaryPage />} />
                      <Route path="/client/meetings/:id" element={<MeetingDetailsPage />} />
                      <Route path="/client/meetings" element={<MeetingsHubPage />} />
                      <Route path="/client/calendar" element={<CalendarPage />} />
                      <Route path="/client/reviews" element={<ReviewsListPage />} />
                      <Route path="/client/notifications" element={<NotificationsPage />} />
                      <Route path="/client/settings" element={<UserSettingsPage />} />
                      <Route path="/client/support" element={<HelpCenterPage />} />
                    </Route>

                    {/* Admin Governance Portal (Completely Isolated AdminLayout & Admin Guard) */}
                    <Route element={<RoleGuard allowedRoles={['ADMIN']} />}>
                      <Route path="/admin/dashboard" element={<AdminDashboard />} />
                      <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
                      <Route path="/admin/users" element={<AdminUsersPage />} />
                      <Route path="/admin/freelancers" element={<AdminUsersPage />} />
                      <Route path="/admin/clients" element={<AdminUsersPage />} />
                      <Route path="/admin/verifications" element={<AdminVerificationsPage />} />
                      <Route path="/admin/suspended-users" element={<AdminSuspendedUsersPage />} />
                      <Route path="/admin/project-moderation" element={<AdminProjectsPage />} />
                      <Route path="/admin/projects/:id/monitoring" element={<MonitoringDashboardPage />} />
                      <Route path="/admin/projects/:id/monitoring/time" element={<TimeMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/budget" element={<BudgetMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/features" element={<FeatureMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/tasks" element={<TaskMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/milestones" element={<MilestoneMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/quality" element={<QualityMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/resources" element={<ResourceMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/risks" element={<RiskMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/deliverables" element={<DeliverablesMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/activity" element={<ActivityMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/performance" element={<PerformanceMonitoringPage />} />
                      <Route path="/admin/projects/:id/monitoring/ai" element={<AiMonitoringAssistantPage />} />
                      <Route path="/admin/projects/:id" element={<AdminProjectDetailPage />} />
                      <Route path="/admin/projects" element={<AdminProjectsPage />} />
                      <Route path="/admin/proposals" element={<AdminProposalsPage />} />
                      <Route path="/admin/contract-monitoring" element={<AdminContractsPage />} />
                      <Route path="/admin/contracts/:id" element={<AdminContractDetailPage />} />
                      <Route path="/admin/contracts" element={<AdminContractsPage />} />
                      <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                      <Route path="/admin/skills" element={<AdminSkillsPage />} />
                      <Route path="/admin/fraud-detection" element={<AdminAiScamsPage />} />
                      <Route path="/admin/disputes/:id/resolve" element={<AdminDisputeResolvePage />} />
                      <Route path="/admin/disputes/:id" element={<AdminDisputeDetailPage />} />
                      <Route path="/admin/disputes" element={<AdminDisputesListPage />} />
                      <Route path="/admin/reports/:id" element={<AdminReportDetailPage />} />
                      <Route path="/admin/reports" element={<AdminReportsListPage />} />
                      <Route path="/admin/reviews" element={<AdminReviewModerationPage />} />
                      <Route path="/admin/transactions" element={<AdminPaymentsPage />} />
                      <Route path="/admin/payments/:id" element={<AdminPaymentDetailPage />} />
                      <Route path="/admin/payments" element={<AdminPaymentsPage />} />
                      <Route path="/admin/withdrawals" element={<AdminWithdrawalsPage />} />
                      <Route path="/admin/refunds" element={<AdminRefundsPage />} />
                      <Route path="/admin/revenue" element={<AdminRevenuePage />} />
                      <Route path="/admin/ai-monitoring/scams" element={<AdminAiScamsPage />} />
                      <Route path="/admin/ai-monitoring/matching" element={<AdminAiMatchingAnalyticsPage />} />
                      <Route path="/admin/ai-monitoring" element={<AdminAiMonitoringPage />} />
                      <Route path="/admin/ai-settings" element={<AdminAiSettingsPage />} />
                      <Route path="/admin/ai-logs" element={<AdminAiLogsPage />} />
                      <Route path="/admin/meetings/:id/room" element={<VideoMeetingRoomPage />} />
                      <Route path="/admin/meetings/:id/summary" element={<AiMeetingSummaryPage />} />
                      <Route path="/admin/meetings/:id" element={<MeetingDetailsPage />} />
                      <Route path="/admin/meetings" element={<MeetingsHubPage />} />
                      <Route path="/admin/messages/:conversationId/files" element={<ConversationFilesPage />} />
                      <Route path="/admin/messages/:conversationId" element={<IndividualChatPage />} />
                      <Route path="/admin/messages" element={<MessagesPage />} />
                      <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
                      <Route path="/admin/analytics/users" element={<AdminAnalyticsPage />} />
                      <Route path="/admin/analytics/projects" element={<AdminAnalyticsPage />} />
                      <Route path="/admin/analytics/financial" element={<AdminAnalyticsPage />} />
                      <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
                      <Route path="/admin/settings" element={<AdminSettingsPage />} />
                      <Route path="/admin/profile" element={<AdminProfilePage />} />
                      <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
                    </Route>

                    {/* Shared Authenticated Collaboration Routes */}
                    <Route element={<RoleGuard />}>
                      <Route path="/messages/:conversationId/files" element={<ConversationFilesPage />} />
                      <Route path="/messages/:conversationId" element={<IndividualChatPage />} />
                      <Route path="/messages" element={<MessagesPage />} />
                      <Route path="/meetings/schedule" element={<ScheduleMeetingPage />} />
                      <Route path="/meetings/:id/room" element={<VideoMeetingRoomPage />} />
                      <Route path="/meetings/:id/summary" element={<AiMeetingSummaryPage />} />
                      <Route path="/meetings/:id" element={<MeetingDetailsPage />} />
                      <Route path="/meetings" element={<MeetingsHubPage />} />
                      <Route path="/workspace/:id" element={<ProjectOverviewView />} />
                      <Route path="/workspace/:id/contract" element={<ContractDetailsView />} />
                      <Route path="/workspace/:id/milestones" element={<MilestoneManagementView />} />
                      <Route path="/workspace/:id/milestones/:milestoneId" element={<MilestoneDetailsView />} />
                      <Route path="/workspace/:id/kanban" element={<KanbanBoardView />} />
                      <Route path="/workspace/:id/tasks/:taskId" element={<TaskDetailsView />} />
                      <Route path="/workspace/:id/submit-work" element={<SubmitDeliverableView />} />
                      <Route path="/workspace/:id/revisions" element={<WorkRevisionView />} />
                      <Route path="/workspace/:id/review" element={<DeliverableReviewView />} />
                      <Route path="/workspace/:id/files" element={<ProjectFilesView />} />
                      <Route path="/workspace/:id/activity" element={<ProjectActivityView />} />
                      <Route path="/workspace/:id/completion" element={<ProjectCompletionView />} />
                      <Route path="/settings/account" element={<UserSettingsPage />} />
                      <Route path="/settings/security" element={<UserSettingsPage />} />
                      <Route path="/settings/privacy" element={<UserSettingsPage />} />
                      <Route path="/settings/appearance" element={<UserSettingsPage />} />
                      <Route path="/settings/language" element={<UserSettingsPage />} />
                      <Route path="/settings/integrations" element={<UserSettingsPage />} />
                      <Route path="/settings/delete-account" element={<UserSettingsPage />} />
                      <Route path="/settings/payment-methods" element={<PaymentMethodsPage />} />
                      <Route path="/settings/notifications" element={<NotificationSettingsPage />} />
                      <Route path="/settings" element={<UserSettingsPage />} />
                      <Route path="/calendar/events/:id" element={<EventDetailsPage />} />
                      <Route path="/calendar" element={<CalendarPage />} />
                      <Route path="/notifications" element={<NotificationsPage />} />
                      <Route path="/reviews/new/:projectId" element={<SubmitReviewPage />} />
                      <Route path="/reviews/:id" element={<ReviewDetailsPage />} />
                      <Route path="/payments/success" element={<PaymentSuccessPage />} />
                      <Route path="/payments/failure" element={<PaymentFailurePage />} />
                      <Route path="/payments/invoices" element={<InvoicesReceiptsPage />} />
                      <Route path="/payments/:id" element={<PaymentDetailsPage />} />
                      <Route path="/report" element={<ReportSuspiciousActivityPage />} />
                      <Route path="/reports" element={<MyReportsPage />} />
                    </Route>

                    {/* System & Error Routes (Section 26) */}
                    <Route path="/403" element={<ForbiddenPage />} />
                    <Route path="/500" element={<ServerErrorPage />} />
                    <Route path="/maintenance" element={<MaintenancePage />} />
                    <Route path="/offline" element={<OfflinePage />} />
                    <Route path="/session-expired" element={<SessionExpiredPage />} />
                    <Route path="/access-denied" element={<AccessDeniedPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </BrowserRouter>
                </MonitoringProvider>
              </AppProvider>
              </PlatformProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
