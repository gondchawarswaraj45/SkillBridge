# SkillBridge Backend Implementation Tracker (30 Tasks + 6 Checkpoints)

Source Strategy: [`backend-strategy.md`](./backend-strategy.md)  
Cadence: Execute **one task at a time**, running a **Checkpoint Audit & Corrections** after every **5 tasks** (`T5`, `T10`, `T15`, `T20`, `T25`, `T30`).

---

## Checkpoint 1 (`T1`–`T5`): Foundation, Migrations & Security/JWT

- [x] **T1 — Dependencies, Envelopes, Exceptions & OpenAPI Foundation**
  - Update `backend/build.gradle` with Spring Boot `4.1.2` compatible starters (Flyway, WebSocket, Mail, SpringDoc OpenAPI `3.x`, JJWT `0.12.x`, Spring AI `2.x` BOM compatibility check against installed JDK).
  - Add `PageResponse<T>`, `ApiErrorDetail`, domain exceptions (`ResourceNotFoundException`, `BadRequestException`, `ForbiddenException`, `ConflictException`, `UnauthorizedException`), upgrade `GlobalExceptionHandler` & `ApiResponse<T>`.
  - Add `OpenApiConfig` (Swagger UI + Bearer JWT scheme) and verify `./gradlew.bat test`.
- [x] **T2 — Flyway `V1` & `V2` Alignment + Dev Seed Bootstrapper**
  - Verify `V1__core_marketplace_schema.sql` & `V2__project_monitoring_schema.sql` run cleanly under Flyway on H2 (`MODE=MySQL`) and MySQL 8.0, plus `@Profile("dev")` seed data bootstrapper.
- [x] **T3 — Core Identity Entities, Repositories & Stateless JWT Engine**
  - Implement `User`, `RefreshToken`, `OtpVerification` entities/repositories, `JwtService`, `RefreshTokenService`, `CustomUserDetailsService`, `JwtAuthenticationFilter`, and enforce RBAC rules in `SecurityConfig`.
- [x] **T4 — Auth REST APIs & Isolated Admin 2FA Login**
  - Implement `/api/v1/auth/*` (`register` blocking `ADMIN`, `login`, rotating `refresh`, `logout`, `verify-email`, `resend-otp`, `forgot-password`, `reset-password`) and isolated `/api/v1/admin/auth/login` (mandatory 2FA OTP, no forgot-password endpoint).
- [x] **T5 — `ProjectAccessEvaluator`, `AuditLog` Service & Checkpoint #1 Audit**
  - Implement `@PreAuthorize("@projectAccess...")` ownership guards + `AuditLog` persistence/service + security integration tests.
  - **CHECKPOINT #1 [PASSED]:** Fixed `RefreshTokenService.rotate` & `OtpService.verifyAndConsume` `noRollbackFor`, removed spoofable `X-User-Role` header in `ProjectMonitoringController`, fixed shared-H2 order-independence in `FlywayMigrationAndSeedTests`; all Gradle tests passed (`BUILD SUCCESSFUL in 53s`).

---

## Checkpoint 2 (`T6`–`T10`): Profiles, Taxonomy & Marketplace Core

- [x] **T6 — Profiles, Categories, Skills & Portfolio Entities/Repos**
- [x] **T7 — User, Freelancer, Client, Taxonomy & Portfolio REST Controllers**
- [x] **T8 — `Project` & `ProjectSkill` Entities + Dynamic Search/Filter/Pagination API**
- [x] **T9 — `Proposal` Entity & Full Bidding Lifecycle Controller**
- [x] **T10 — `Contract` Entity + Transactional Proposal Acceptance -> Baseline/Budget/Milestone Creation + Checkpoint #2 Audit**
  - **CHECKPOINT #2 [PASSED]:** Verified `T6`–`T10` end-to-end (profile/taxonomy/portfolio RBAC, Jackson 3 null-primitive fix, project search/CRUD, duplicate bid `409`, competing bid rejection, atomic baseline/budget/3-milestone creation summing strictly to odd `100001.00`, contract countersignature); all Gradle tests green.

---

## Checkpoint 3 (`T11`–`T15`): Monitoring Core — Baseline, Features, Tasks, Time & Milestones

- [x] **T11 — Immutable `ProjectBaseline` + Dual-Approval Change Request Workflow**
- [x] **T12 — `ProjectFeature` Tracking & Client-Only Approval Workflow**
- [x] **T13 — `ProjectTask`, `TaskDependency`, `TaskComment`, `TaskAttachment` + Prerequisite Guardrails**
- [x] **T14 — `TaskTimeLog` Server Timer, Manual Logs & Hourly/Weekly Summaries**
- [x] **T15 — `ProjectMilestone`, `MilestoneDeliverable`, `MilestoneApproval` + Checkpoint #3 Audit**
  - **CHECKPOINT #3 [PASSED]:** Verified `T11`–`T15` end-to-end (immutable `original_*` baseline + dual-approval CRs, feature revision/approval cycle, 8-status tasks + DFS cycle rejection + prerequisite gating + progress rollup, time log rollover & hourly approval, idempotent milestone escrow funding/release); all Gradle tests green.

---

## Checkpoint 4 (`T16`–`T20`): Monitoring Advanced — Budgets, QA, Risks, Deliverables & EVM

- [x] **T16 — `ProjectBudget`, `ProjectExpense`, `ProjectTransaction` & `50%`/`75%`/`90%` Alert Logic**
- [x] **T17 — `ProjectTestCase`, `ProjectTestResult` (8 Types) & `ProjectBug` Quality Metrics**
- [x] **T18 — `ProjectRisk`, `ProjectIssue`, `ProjectResource`, `ProjectAssignment` APIs**
- [x] **T19 — `ProjectDeliverable`, Immutable `DeliverableVersion`, `ProjectActivity` & `ProjectApproval` Ledger**
- [x] **T20 — Deterministic `EvmCalculationService` + `ProjectHealthSnapshot` Engine & Scheduler + Checkpoint #4 Audit**
  - **CHECKPOINT #4 [PASSED]:** Verified `T16`–`T20` end-to-end (`TEST_SUITES=22 TOTAL_TESTS=32 FAILURES=0 ERRORS=0 SKIPPED=0`, `BUILD SUCCESSFUL in 57s`), zero spoofable headers, zero primitive request DTO fields, `100%` `@PreAuthorize` coverage across all 11 monitoring controllers (`59/59` endpoints), cleaned `DeliverableActivityApiTests` deprecation, disabled scheduler in test profile (`skillbridge.scheduling.enabled=false`), and removed dashboard stub from `ProjectMonitoringController` (only `T27` AI query stub remains); `27/31` V2 tables mapped to JPA entities (`project_meetings`, `meeting_summaries`, `project_reports`, `project_notifications` scheduled for `T21`–`T28`).

---

## Checkpoint 5 (`T21`–`T25`): Real-Time WebSockets, WebRTC, File Storage & Spring AI Core

- [x] **T21 — STOMP `/ws` Messaging, JWT Handshake, `Conversation`/`Message` APIs & Live Notifications**
- [x] **T22 — `ProjectMeeting`, `MeetingSummary` & WebRTC SDP/ICE Signaling**
- [x] **T23 — `FileStorageService` (Local Dev + S3 Abstraction), Multipart Endpoints & Invoice PDF/HTML API**
- [x] **T24 — `SpringAiConfig` (Multi-Provider Router + Offline Fallback) & Reusable Advisors (PII/RateLimit/Guardrails/Audit)**
- [x] **T25 — Spring AI Structured Output Tools (Resume, Project Scope, Proposal, Budget, Career, Scam) + Checkpoint #5 Audit**
  - **CHECKPOINT #5 [PASSED]:** Verified `T21`–`T25` end-to-end (`TEST_SUITES=27 TOTAL_TESTS=37 FAILURES=0 ERRORS=0 SKIPPED=0`, `BUILD SUCCESSFUL in 1m 26s`, zero warnings), JDK 17-compatible AI Router (`OpenAI`/`Gemini`/deterministic `OfflineFallback`) with `RateLimit`/`PromptGuardrails`/`PiiRedaction`/`AiAudit` advisors, zero spoofable headers, zero API-key leaks, zero primitive request DTO fields, STOMP `/ws` JWT & room guards enforced, and **`47/53` total V1+V2 tables mapped to JPA entities** (`project_reports`, `withdrawal_requests`, `reviews`, `disputes`, `scam_reports`, `support_tickets` lined up 1-to-1 for `T27`–`T29`).

---

## Checkpoint 6 (`T26`–`T30`): RAG/Tools AI, Escrow/Payments, Admin Governance & Cutover

- [x] **T26 — `EmbeddingModel` + `VectorStore` Semantic Talent Matching & AI Meeting Summaries**
- [x] **T27 — Grounded `@Tool` AI Monitoring Assistant (`/ai/chat`) + Daily/Weekly/Monthly AI Reports**
- [x] **T28 — `EscrowService`, Razorpay/Cashfree Sandbox + HMAC Idempotent Webhooks, Withdrawals & Alerts**
- [x] **T29 — Admin Governance APIs (`Review`, `Dispute`, `ScamReport`, `SupportTicket`, Read-Only Monitoring, AI Logs & Analytics)**
- [x] **T30 — Full Integration Suite, Dockerfile/`docker-compose.yml`, Env Guide & Final Checkpoint #6 Audit**
  - **CHECKPOINT #6 [PASSED — 30/30 COMPLETE]:** `.\gradlew.bat clean bootJar test --no-daemon` -> **`BUILD SUCCESSFUL in 1m 19s`** (`exit 0`, zero warnings/errors), packaged `skillbridge-0.0.1-SNAPSHOT.jar` (`72,696,429` bytes), **`TEST_SUITES=32 TOTAL_TESTS=42 FAILURES=0 ERRORS=0 SKIPPED=0`**, **`TOTAL_TABLES=53 MAPPED_TO_JPA=53 UNMAPPED=0`**, **`31` controllers / `169` mapped REST & STOMP endpoints**, zero spoofable headers, zero remaining stubs, `NoResourceFoundException -> 404` handler added, `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `.env.example`, and `deployment-and-cutover-guide.md` complete.
