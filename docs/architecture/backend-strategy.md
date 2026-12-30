# SkillBridge Backend Engineering Strategy — Spring Boot 4 + Spring AI 2

> **Status:** Architecture & Execution Blueprint (Implementation Pending User Approval)  
> **Aligned Clients:** React 18 Web (`frontend/web`, 318 routes) · React Native / Expo SDK 52 Mobile (`frontend/mobile`, 57 screens) · Shared Contracts (`packages/shared`)  
> **Database Schema:** 53-table MySQL 8.0+ Flyway migrations ([`V1__core_marketplace_schema.sql`](../../backend/src/main/resources/db/migration/V1__core_marketplace_schema.sql) + [`V2__project_monitoring_schema.sql`](../../backend/src/main/resources/db/migration/V2__project_monitoring_schema.sql))

---

## 1. Technology Stack & Compatibility Matrix

Our repository's [`backend/build.gradle`](../../backend/build.gradle) already targets **Spring Boot `4.1.2`** and **Java `17`**. Spring AI **2.x** is the matching generation for Spring Boot `4.x` / Spring Framework `7.x` (do **not** mix Spring AI `1.x`, which requires Spring Boot `3.x`).

| Layer | Technology / Dependency | Purpose |
| --- | --- | --- |
| Runtime & Framework | Java 17 LTS · Spring Boot `4.1.2` (WebMVC, Validation, Actuator) | REST APIs, DI, validation, observability |
| Data Access | Spring Data JPA (Hibernate) · MySQL 8.0 (`mysql-connector-j`) · H2 (tests) | ORM over the 53-table schema |
| Migrations | Flyway (`flyway-core`, `flyway-mysql`) | Versioned `V1` & `V2` SQL execution |
| Security & Auth | Spring Security · JJWT (`io.jsonwebtoken`) · BCrypt · Method Security (`@PreAuthorize`) | Stateless JWT access + rotating refresh tokens, RBAC (`CLIENT`, `FREELANCER`, `ADMIN`) |
| AI Orchestration | **Spring AI `2.x` (`spring-ai-bom`)** | `ChatClient`, Structured Output (`.entity()`), `@Tool` calling, Advisors, `EmbeddingModel`, RAG `VectorStore` |
| LLM Providers | Gemini (via OpenAI-compatible endpoint) / OpenAI / Groq + optional Ollama local dev | Swappable model router via `application-*.properties` without changing business code |
| Vector Store | MySQL/pgvector-compatible `PgVectorStore` (prod) or `SimpleVectorStore` (dev) | Semantic talent matching & RAG over project baselines/specs/meeting summaries |
| Real-Time | Spring WebSocket + STOMP (`spring-boot-starter-websocket`) | Live chat, typing/read receipts, monitoring alerts, WebRTC SDP/ICE signaling |
| API Docs | `springdoc-openapi-starter-webmvc-ui` (OpenAPI 3 / Swagger UI) | Interactive contract testing for Web & Mobile |
| File Storage | S3-compatible abstraction (Cloudflare R2 / AWS S3 / local disk in `dev`) | Resumes, portfolios, deliverable versions, bug screenshots, invoices |
| Payments & Escrow | Razorpay / Cashfree server SDK + HMAC webhook verification | Milestone funding, idempotent payout ledger, withdrawals |
| Notifications | Spring Mail (SMTP/Brevo) · Expo Push API (`exp.host`) · In-app STOMP | Email OTP, deadline/budget alerts (`50%`/`75%`/`90%`), push notifications |
| Testing | JUnit 5 · Spring Boot Test · Mockito · Testcontainers (MySQL) | Unit, service, security, and full integration tests |

---

## 2. Package Architecture (Modular Monolith)

Inside `backend/src/main/java/com/skillbridge/`, extend the existing package skeleton into cohesive bounded domains so modules remain maintainable without microservice overhead:

```text
com.skillbridge
├── config/          # SecurityConfig, CorsConfig, OpenApiConfig, WebSocketConfig, SpringAiConfig, StorageConfig
├── security/        # JwtService, JwtAuthenticationFilter, RefreshTokenService, CustomUserDetails, ProjectAccessEvaluator
├── common/          # ApiResponse<T>, PageResponse<T>, GlobalExceptionHandler, AuditAspect, DomainExceptions
├── auth/            # AuthController, AuthService, OtpService, AuthDtos (register/login/refresh/verify/reset/admin-login)
├── user/            # User, FreelancerProfile, ClientProfile, Category, Skill, PortfolioItem + Controllers/Services/Repos
├── marketplace/     # Project, Proposal, Contract, MatchingController, SearchSpecifications
├── monitoring/      # Baseline, Feature, Task, Dependency, TimeLog, Milestone, Budget, Expense, ChangeRequest,
│                    # TestCase, TestResult, Bug, Risk, Issue, Resource, DeliverableVersion, Activity, HealthSnapshot, EVMService
├── communication/   # Conversation, Message, Meeting, WebSocketChatController, WebRtcSignalingController
├── finance/         # Transaction, EscrowService, PaymentWebhookController, WithdrawalService, InvoicePdfService
├── governance/      # Dispute, ScamReport, SupportTicket, Review, AdminDashboardController, AuditLogService
├── notification/    # NotificationService, EmailService, ExpoPushService, AlertScheduler (cron for deadlines & budgets)
└── ai/              # AiGatewayController, AiOrchestrationService, PromptRegistry, AiGuardrailsAdvisor,
                     # MonitoringTools (@Tool), EmbeddingSyncService, RagKnowledgeService, AiRateLimiter, AiAuditLogger
```

---

## 3. Core Security & RBAC Strategy (Matching Frontend Isolation)

1. **Stateless JWT + Rotating Refresh Tokens:**
   - Short-lived access token (`15–60 min`) signed with HMAC-SHA256 (`jwt.secret` from env).
   - Opaque refresh token persisted hashed in `refresh_tokens` (`7 days`), rotated on every `/api/v1/auth/refresh` call and revoked on logout or reuse detection.
2. **Isolated Admin Authentication Endpoint:**
   - Public `/api/v1/auth/register` **hard-blocks** `role == ADMIN` (strictly `CLIENT` or `FREELANCER`).
   - Dedicated `/api/v1/admin/auth/login` endpoint requiring pre-provisioned `ADMIN` DB record (seeded via env-gated bootstrapper, **never** hardcoded `admin123` in production) + mandatory `otp_verifications` (`purpose = ADMIN_2FA`) TOTP/OTP step.
   - Admin login disables forgot-password/self-service reset endpoints completely — matching the isolated Web (`/admin/login`) and Mobile (`/(admin)/login`) screens.
3. **Service-Layer Ownership & Participant Authorization (`ProjectAccessEvaluator`):**
   - Replace the placeholder `X-User-Role` header in [`ProjectMonitoringController.java`](../../backend/src/main/java/com/skillbridge/controller/ProjectMonitoringController.java) with `SecurityContextHolder` principal + `@PreAuthorize("@projectAccess.canView(#projectId, authentication)")`.
   - Enforce the exact permission matrix from the spec:
     - **Client:** Own projects only; can fund/approve milestones, approve features & deliverables, request revisions, approve change requests, approve payments.
     - **Freelancer:** Assigned projects only; can log time, update task/feature progress, submit deliverables & milestones, initiate change requests; **forbidden (`403`)** from approving own features/deliverables or releasing payments.
     - **Admin:** Read-only monitoring access across projects + full dispute arbitration, user suspension, moderation, and audit inspection.

---

## 4. Deep Spring AI 2.x Architecture

Use **Spring AI's `ChatClient` + Structured Output + `@Tool` Calling + Advisors + RAG** so every AI feature across Web (13 pages + monitoring assistant) and Mobile uses grounded, auditable, type-safe Spring Boot endpoints:

### 4.1 Multi-Provider Model Routing (`SpringAiConfig`)
Configure named `ChatClient` beans behind an interface so free/low-cost dev and production keys swap via env vars:
- **`fastChatClient`** (e.g., Groq Llama / Gemini Flash): Low-latency chat assistance, scam triage, proposal polish, quick Q&A.
- **`reasoningChatClient`** (e.g., Gemini Pro / GPT-4o): Project scoping, EVM delay forecasting, risk register reasoning, Monthly Executive Reports.
- **`embeddingModel`**: Vector embeddings for semantic matching & RAG indexing.

### 4.2 Spring AI Advisors Pipeline (Guardrails & Observability)
Attach reusable `CallAdvisor` / `StreamAdvisor` beans to every `ChatClient`:
1. **`PiiRedactionAdvisor`**: Masks emails, phone numbers, card/UPI details before prompts leave SkillBridge.
2. **`RateLimitAdvisor`**: Per-user sliding window quota returning `429 Too Many Requests` (already handled in Web `ai.service.ts`!).
3. **`GroundTruthPolicyAdvisor`**: System guardrail enforcing that AI predictions are clearly tagged as **estimates**, never autonomously approving contracts, editing budgets, modifying baselines, approving deliverables, or releasing escrow payments.
4. **`AiAuditLoggingAdvisor`**: Records model name, token usage, latency (`ms`), user ID, and feature slug for Admin `/admin/ai-logs` & `/admin/ai-monitoring`.

### 4.3 Mapping Every SkillBridge AI Feature to Spring AI Primitives

| Endpoint (`/api/v1/ai/*`) | Spring AI Capability | Input -> Structured Record Output (`.entity(...)`) |
| --- | --- | --- |
| `POST /ai/resume-analysis` | `ChatClient` + Structured Output + PDF text extractor (`TikaDocumentReader`) | Resume bytes/text -> `ResumeAnalysisDTO(score, atsScore, detectedSkills, gaps, suggestions)` |
| `POST /ai/talent-matching` | `EmbeddingModel` + `VectorStore` cosine similarity + `ChatClient` explanation | Project brief + filters -> `List<TalentMatchDTO(freelancerId, matchScore, breakdown, rationale)>` |
| `POST /ai/project-description` | `ChatClient` + Structured Output | Short client idea -> `ProjectScopeDTO(title, summary, requiredSkills, suggestedMilestones, risks)` |
| `POST /ai/proposal-assistance` | `ChatClient` + PromptTemplate | Job brief + rough draft -> `ProposalAssistDTO(refinedLetter, milestonePlan, qualityScore)` |
| `POST /ai/budget-estimation` | `ChatClient` + Historical DB stats `@Tool` | Requirements + stack -> `BudgetEstimateDTO(minInr, maxInr, durationDays, phaseBreakdown)` |
| `POST /ai/career-coaching` | `ChatClient` + RAG over skill taxonomy | Freelancer profile + target role -> `CareerRoadmapDTO(skillGaps, milestones, projects)` |
| `POST /ai/scam-detection` | Deterministic rules + `fastChatClient` Structured Output | Message/project text -> `ScamRiskDTO(riskScore, severity, flags, recommendedAction)` |
| `POST /ai/meeting-summary/{id}` | `ChatClient` + Structured Output -> saved to `meeting_summaries` | Meeting transcript -> `MeetingSummaryDTO(summary, decisions, actionItems[], unresolvedQuestions)` |
| `POST /projects/{id}/monitoring/ai/chat` | **`ChatClient` + `@Tool` Calling + `MessageChatMemoryAdvisor` + RAG** | Natural-language Q&A -> grounded answer citing exact DB records + `facts[]` vs `estimates[]` |
| `POST /projects/{id}/monitoring/ai/report` | `reasoningChatClient` + `@Tool` Calling | `DAILY \| WEEKLY \| MONTHLY` -> Markdown + structured KPI snapshot persisted in `project_reports` |

### 4.4 Grounded `@Tool` Functions for Project Monitoring AI Assistant
Expose **strictly read-only** Spring AI `@Tool` beans scoped to the authenticated `projectId` (validated via `ProjectAccessEvaluator` **before** the LLM sees tool output):
- `getProjectBaselineAndProgress(projectId)` — returns original vs revised budget/deadline, tasks/features/milestones counts.
- `getEvmAndHealthSnapshot(projectId)` — computes deterministic `PV`, `EV`, `AC`, `SV`, `CV`, `SPI`, `CPI`, and `GREEN`/`YELLOW`/`RED` reasons **in Java** (never letting the LLM hallucinate arithmetic!).
- `getDelayedAndBlockedTasks(projectId)` — queries `project_tasks` + `task_dependencies` to pinpoint critical-path blockers.
- `getOpenBugsAndRisks(projectId)` — reads `project_bugs` (`CRITICAL`/`HIGH`) and `project_risks` scores.
- `getRecentDeliverablesAndApprovals(projectId)` — checks `deliverable_versions`, pending change requests, and milestone payment statuses.

---

## 5. Core Domain Workflows & Transaction Integrity

1. **Proposal Acceptance -> Contract -> Baseline Lock (`@Transactional`):**
   - Accepting a proposal atomically updates `proposals.status = ACCEPTED` (rejects competing bids or marks shortlisted), creates `contracts`, populates immutable `project_baselines`, initializes `project_budgets`, creates `project_milestones`, and logs `project_activities`.
2. **Dual-Approval Change Request -> Revised Baseline (`@Transactional`):**
   - Neither party can silently mutate `project_baselines`. Only after `project_change_approvals` records `approved = true` from **both** `CLIENT` and `FREELANCER` does a transactional service update `revised_contract_amount`, `revised_deadline`, and append an audit row — keeping `original_*` columns untouched forever.
3. **Escrow Funding & Release (Idempotency Required):**
   - Client funding creates a Razorpay/Cashfree order + `PENDING` row in `project_transactions` keyed by unique `reference_code` / `Idempotency-Key`.
   - Webhook verifies HMAC signature **before** flipping milestone to `FUNDED` or crediting freelancer wallet on release (prevents duplicate payouts!).
4. **Versioned Deliverables:**
   - Every submission inserts a new immutable row in `deliverable_versions` (`v1.0`, `v1.1`, `v2.0`) and updates `project_deliverables.latest_version`. Approved versions are write-locked.
5. **Deterministic EVM & Health Engine:**
   - Java `EvmCalculationService` mirrors `packages/shared/src/utils/monitoring.ts` (`SV = EV - PV`, `CV = EV - AC`, `SPI = EV / PV`, `CPI = EV / AC`) and persists periodic `project_health_snapshots` via `@Scheduled` jobs.

---

## 6. Real-Time, Storage & Notification Integration

- **STOMP WebSocket (`/ws`):** JWT handshake interceptor validating `Authorization` header / query param; user queues `/user/queue/messages` & `/user/queue/notifications`; project topics `/topic/projects/{id}/activity` and `/topic/meetings/{roomCode}/signal` (WebRTC SDP offer/answer/ICE relay).
- **Object Storage:** `FileStorageService` interface (`LocalFileStorageService` for `dev`, `S3FileStorageService` for `prod`) enforcing MIME allowlist + 15 MB limit (`spring.servlet.multipart.max-file-size=15MB`) and generating signed download URLs.
- **Scheduled Alerts (`AlertScheduler`):** Periodic checks for approaching/overdue tasks & milestones, budget thresholds (`50%`, `75%`, `90%`), unreviewed deliverables, and critical bugs -> writes `project_notifications` + pushes STOMP / Expo Push / email.

---

## 7. Phased Backend Implementation Roadmap (Ready When You Give the Go-Ahead)

| Phase | Scope | Key Deliverables | Exit Criteria |
| --- | --- | --- | --- |
| **B0** | Foundation & Flyway | Add Flyway, SpringDoc, JJWT, Spring AI 2.x BOM, WebSocket dependencies; align H2 dev compatibility & `V1`/`V2` migrations; global `ApiResponse` & `GlobalExceptionHandler` | `./gradlew test` passes; Swagger UI live at `/swagger-ui.html` |
| **B1** | Identity, JWT & Isolated Admin Auth | JPA entities/repos for `users`, `refresh_tokens`, `otp_verifications`; `/auth/*` + isolated `/admin/auth/login` with 2FA; `JwtAuthenticationFilter` + `ProjectAccessEvaluator` | Register/Verify/Login/Refresh/Logout + `403` RBAC tests green |
| **B2** | Profiles, Skills & Marketplace | `freelancer_profiles`, `client_profiles`, `categories`, `skills`, `portfolio_items`, `projects`, `proposals`, `contracts`; search/filter/pagination specs | Web & Mobile marketplace pages read/write live DB |
| **B3** | Project Monitoring Core (31 Tables) | Full CRUD + transactional workflows for Baselines, Features, Tasks + Dependency enforcement, Time Logs, Milestones, Budgets, Expenses, Dual-Approval Change Requests, QA/Bugs, Risks/Issues, Resources, Deliverable Versions, EVM & Health Snapshots | Replaces `ProjectMonitoringController` stub with real MySQL persistence |
| **B4** | Real-Time Chat, WebRTC Signaling & Files | STOMP `/ws` messaging & live notifications, SDP/ICE room signaling, `FileStorageService` multipart upload/download, HTML/PDF invoice export | Live multi-tab chat, WebRTC handshake, real resume/deliverable uploads |
| **B5** | **Spring AI 2.x Suite** | `SpringAiConfig`, Advisors (PII/RateLimit/Guardrails/Audit), Embeddings/RAG `VectorStore`, all 8 AI tools + grounded `@Tool` Monitoring Assistant + AI Meeting Summaries + Daily/Weekly/Monthly reports | Zero mock fallbacks needed; token/latency audit logged to Admin |
| **B6** | Payments/Escrow & Admin Governance | Cashfree/Razorpay sandbox orders + HMAC webhook verification, withdrawals, Disputes, Scam Reports, Reviews, Support Tickets, immutable `audit_logs`, Admin analytics | Duplicate webhook idempotency test + dispute settlement green |
| **B7** | Hardening, Tests & Deployment | Testcontainers MySQL suite, Dockerfile + `docker-compose.yml` (Backend + MySQL), GitHub Actions CI, env secrets guide, wire Web/Mobile `VITE_API_BASE_URL` & `EXPO_PUBLIC_API_URL` | End-to-end Web + Mobile + Backend smoke suite passes cleanly |

---

## 8. Frontend Integration Cutover Checklist

Both Web (`frontend/web/src/services/*.ts`) and Mobile (`frontend/mobile/services/*.ts`) already implement live-first API wrappers with offline fallback:
1. Set `VITE_API_BASE_URL=http://localhost:8080/api/v1` and `VITE_WS_BASE_URL=ws://localhost:8080/ws` in Web `.env`.
2. Set `EXPO_PUBLIC_API_URL=http://<LAN-IP>:8080/api/v1` and `EXPO_PUBLIC_WS_URL=ws://<LAN-IP>:8080/ws` in Mobile `.env`.
3. Add `@stomp/stompjs` WebSocket client hooks during **B4**, swap Cashfree/Razorpay checkout SDK during **B6**, and disable offline mock fallbacks behind `VITE_ENABLE_DEMO_FALLBACK=false` for production builds.
