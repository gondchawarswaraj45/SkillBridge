<div align="center">

<img src="frontend/web/src/assets/skillbridge-logo.png" alt="SkillBridge — Freelance Marketplace" width="460" />

# SkillBridge

### **AI-Powered Freelancing Ecosystem, Intelligent Project Monitoring & Milestone Escrow Marketplace**
*"Where Skills Meet Opportunities."*

> ⚠️ **Project Status Notice — Active Integration & Deployment Phase**  
> **SkillBridge's** full cross-platform UIs (`Web` + `Mobile`), **53-table MySQL relational schema** (Flyway `V1` + `V2`), **30-task Spring Boot 4.1.2 backend** (`31` controllers, `169` REST & STOMP endpoints, `32` test suites / `42` tests passing), and Docker setup are **built and verified locally**. The project is currently in its **live integration & production hardening phase** (final Web/Mobile route alignment, STOMP/WebRTC client wiring, SMTP mail dispatch, live gateway/S3 SDKs, and cloud deployment).

---

### 👥 Project Team & Group Members

| Name | Role | Core Focus |
| :--- | :--- | :--- |
| **Swaraj Gondchawar** | Lead Full Stack Engineer | Architecture, System Design & Full-Stack Implementation |
| **Mayur Shinde** | Frontend Engineer | UI/UX Design Systems, Component Primitives & Responsive Flows |
| **Swaraj Bidkar** | Full Stack Engineer | Authentication, Security, RBAC & Cross-Platform State |
| **Parth Waghire** | Backend & QA Engineer | Database Schemas, REST APIs, Admin Governance & QA |

<br />

[![Java 17](https://img.shields.io/badge/Java-17%20LTS-007396?logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.2-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![MySQL 8.0](https://img.shields.io/badge/MySQL-8.0%20%7C%2053%20Tables-4479A1?logo=mysql&logoColor=white)](docs/database/schema-design.md)
[![Backend Tests](https://img.shields.io/badge/Backend%20Tests-42%2F42%20Passing-2EA44F)](docs/architecture/backend-tasks.md)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2052-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

<br />

[Architecture](#-system-architecture) •
[Backend Modules](#-completed-backend-architecture-3030-tasks) •
[Engineering Log](#-engineering-log--sprint-tracker) •
[Tech Stack](#-technology-stack) •
[Quick Start](#-quick-start-guide) •
[Documentation](#-documentation--diagrams) •
[Roadmap](#-implementation-roadmap)

</div>

---

## 📌 Executive Overview

**SkillBridge** is a cross-platform freelancing ecosystem and **Intelligent Project Monitoring & Control System** unifying talent discovery, AI-assisted scoping, full lifecycle execution, and protected milestone escrow across **Web (`React 18 + Vite`)**, **Mobile (`React Native + Expo SDK 52`)**, and a **Spring Boot 4.1.2 REST/STOMP Backend** backed by a **53-table MySQL 8.0+ relational schema**.

The platform cleanly isolates three role experiences:
1. **Freelancer Portal:** AI-guided onboarding, project discovery, proposal bidding, interactive Kanban/task/time workspace, immutable versioned deliverable uploads, bug/risk reporting, earnings wallet, withdrawal requests, resume/portfolio management, and reviews.
2. **Client Portal:** AI-assisted project scoping, semantic talent matching, proposal shortlisting & atomic contract acceptance (automatically locking an immutable **Project Baseline**, budget ledger & 3 starter milestones), milestone escrow funding, deliverable approval/revision loops, EVM performance dashboards, and printable HTML/PDF invoices.
3. **Admin Governance Console:** Isolated login (`/admin/login` on Web, `/(admin)/login` on Mobile — no public signup, forgot-password, navbar, or footer links) with mandatory **2FA OTP** at the backend (`/api/v1/admin/auth/login`), platform analytics, user status moderation, read-only project monitoring oversight, review moderation, dispute resolution, scam investigation, support desk, payout processing, and audit/AI query logs.

---

## ✅ Completed Backend Architecture (`30/30` Tasks, `6/6` Checkpoints Passed)

Tracked in [`docs/architecture/backend-tasks.md`](docs/architecture/backend-tasks.md) and documented in [`docs/architecture/deployment-and-cutover-guide.md`](docs/architecture/deployment-and-cutover-guide.md):

- **Database & Migrations (`53/53` JPA Entities):** Flyway `V1__core_marketplace_schema.sql` (`22` tables) + `V2__project_monitoring_schema.sql` (`31` tables), verified on both **H2 (`MODE=MySQL`)** and **MySQL `8.0+`** DDL, plus idempotent `@Profile("dev")` seed bootstrapper (`DevDataSeeder`).
- **Security & Auth (`T1`–`T5`):** Stateless JJWT `0.12.6` access tokens, SHA-256 rotating single-use refresh tokens with reuse detection, OTP verification, isolated `/api/v1/admin/auth/login` (`ADMIN_2FA`), `@PreAuthorize("@projectAccess...")` ownership guards (`100%` coverage across monitoring endpoints, zero spoofable headers), and `AuditLogService`.
- **Marketplace & Contracts (`T6`–`T10`):** User/Freelancer/Client profiles, categories, skills, portfolio items, dynamic JPA `Specification` project search, proposal lifecycle (duplicate `409` guard), and atomic `@Transactional` proposal acceptance creating `contracts`, immutable `project_baselines`, `project_budgets`, and 3 proportional milestones.
- **Intelligent Project Monitoring (`T11`–`T20`):**
  - Immutable `project_baselines` + dual-approval (`CLIENT` + `FREELANCER`) change requests.
  - `project_features` workflow (`NOT_STARTED -> IN_PROGRESS -> UNDER_REVIEW -> REVISION_REQUESTED -> RESUBMITTED -> APPROVED`).
  - 8-status `project_tasks` with DFS circular-dependency rejection (`409`), prerequisite gating, comments, attachments & live progress rollup.
  - `task_time_logs` (hourly approval vs fixed-price informational), `project_milestones` escrow funding/release, `project_budgets` (`50%`/`75%`/`90%` alerts + variance), `project_test_cases`/`results` (8 QA categories) & `project_bugs` quality score.
  - `project_risks`, `project_issues`, `project_resources` & `project_assignments` utilization.
  - Immutable `deliverable_versions` (`v1.0`/`v1.1`/`v2.0`, `409` lock on approved versions), version diff compare, append-only `project_activities` & `project_approvals` ledgers.
  - Deterministic **`EvmCalculationService`** (`BAC`, `PV`, `EV`, `AC`, `SV`, `CV`, `SPI`, `CPI`, `EAC`), explainable `GREEN`/`YELLOW`/`RED` health scoring, and hourly `HealthSnapshotScheduler`.
- **Real-Time, Files & Invoices (`T21`–`T23`):** STOMP `/ws` (raw + SockJS) with `StompJwtAuthInterceptor`, `conversations`/`messages` (off-platform scam-keyword scoring) & `project_notifications` push, `project_meetings`/`meeting_summaries` + WebRTC SDP/ICE signaling relay, `FileStorageService` (security-hardened local disk + S3 adapter hook), and XSS-escaped print-ready A4 HTML/JSON invoices.
- **AI Suite (`T24`–`T27`):** JDK 17-compatible Multi-Provider AI Router (`OPENAI` / `GEMINI` / deterministic `OFFLINE_FALLBACK`) behind Spring AI-style `AiModelProvider`, `AiAdvisor` (`RateLimit` -> `PromptGuardrails` -> `PiiRedaction` -> `AiAudit`), and `EmbeddingModel` contracts *(swappable to official Spring AI `2.x` on JDK 21+)*:
  - 6 structured JSON tools (`/api/v1/ai/tools/{resume-analyze,project-scope,proposal-draft,budget-estimate,career-roadmap,scam-check}`).
  - 256-dim unit-normalized cosine `InMemoryVectorStore` semantic talent/project matching & transcript-to-action-item AI meeting summaries.
  - Grounded read-only `ProjectMonitoringTools` AI assistant (`/monitoring/ai/{chat,query}`) separating `verifiedFacts` from advisory `predictions`, plus persisted `DAILY`/`WEEKLY`/`MONTHLY` Markdown reports.
- **Escrow, Governance & Containerization (`T28`–`T30`):** Razorpay/Cashfree sandbox orders, constant-time **HMAC-SHA256** idempotent webhook handlers, Freelancer `withdrawal_requests` (masked accounts, atomic balance deduction + `FAILED` refund), `AlertScheduler`, `reviews` (rating recompute), `disputes`, `scam_reports`, `support_tickets`, full `/api/v1/admin/**` analytics/moderation APIs, `FullLifecycleEndToEndTests`, `backend/Dockerfile`, and `docker-compose.yml`.

---

## 📅 Engineering Log & Sprint Tracker

- **Active Branch:** `development`
- **Last Verified Date:** `2027-01-01`
- **Verified Backend Build:** `.\gradlew.bat clean bootJar test --no-daemon` -> **`BUILD SUCCESSFUL`**, `32` test suites / `42` tests passing (`0` failures, `0` errors), executable JAR `backend/build/libs/skillbridge-0.0.1-SNAPSHOT.jar` (`72.7 MB`).
- **Schema Coverage:** **`53/53` tables** (`V1` `22` + `V2` `31`) mapped to JPA entities, **31 controllers / 169 REST & STOMP endpoints**, zero stub controllers.
- **Next Priority:** Live **Web & Mobile API route alignment/cutover**, STOMP/WebRTC client wiring, SMTP `JavaMailSender` dispatch, live Razorpay/Cashfree/S3 integrations, env-driven CORS, CI/CD, and cloud hosting.

| Date | Milestone | Summary | Verified Checks |
|:---:|---|---|---|
| **2026-12-31** | **Backend `T26`–`T30` + Checkpoint #6** | Semantic vector matching, AI meeting summaries, grounded monitoring assistant & periodic reports (deleted last stub controller), HMAC-SHA256 escrow webhooks & withdrawals, Admin governance (`53/53` tables), `Dockerfile`, `docker-compose.yml`, cutover guide & `FullLifecycleEndToEndTests`. | `clean bootJar test`: **32 suites / 42 tests passing** |
| **2026-12-30** | **Backend `T18`–`T25` + Checkpoints #4–#5** | Risks/issues/resources, immutable deliverables/activity/approvals, deterministic EVM & health snapshots, STOMP `/ws` chat & notifications, WebRTC signaling, file storage & HTML invoices, JDK 17 Multi-Provider AI Router + 4 advisors + 6 structured JSON AI tools. | **27 suites / 37 tests passing** |
| **2026-12-29** | **Backend `T1`–`T17` + Checkpoints #1–#3** | Foundation, Flyway `V1`+`V2`, JWT/Refresh/Admin 2FA, RBAC evaluator, Profiles/Taxonomy, Projects/Proposals/Contracts (atomic baseline creation), Change Requests, Features, Tasks/Dependencies, Time Logs, Milestones, Budgets (`50/75/90` alerts) & Quality/QA. | **19 suites / 29 tests passing** |
| **2026-12-16** | **Database Schema & Chen ER Diagrams** | Designed 53-table MySQL 8.0+ relational schema (`V1` + `V2` + standalone SQL + docs) and 3 Wikipedia Chen-notation ER diagrams (`Master`, `Core Marketplace`, `Project Monitoring`). | `TABLES=53 FKS=100 MISSING=[]` |
| **2026-12-16** | **Frontend Hardening `R1`–`R3`** | Shared Zod validation + `react-hook-form`, `ErrorBoundary`, `NetworkStatusMonitor`, 5-language i18n (`EN`/`HI`/`ES`/`FR`/`DE`), isolated `/admin/login`, `29` monitoring Web routes + `MonitoringMobileModule.tsx`, `57` Mobile screens, `AsyncStorage` persistence & API adapters. | `shared`, `web`, `mobile` `tsc` **0 errors** |
| **2026-11-03** | **Phase 0 Baseline** | Monorepo scaffold, Spring Boot starter, `@skillbridge/shared`, Web & Mobile Expo workspaces, `.gitignore`, `LICENSE`, `.env.example`. | Starter Gradle build passing |

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client_Tier ["Cross-Platform Client Tier"]
        WEB["React 18 + Vite Web App<br/>(Tailwind + RHF/Zod + Recharts + 29 Monitoring Routes)"]
        MOB["React Native + Expo SDK 52 App<br/>(Expo Router + 57 Screens + MonitoringMobileModule)"]
        SHARED["@skillbridge/shared<br/>(Types, Zod Schemas, Form Resolver, 5-Lang i18n)"]
        SHARED -.-> WEB
        SHARED -.-> MOB
    end

    subgraph API_Tier ["Spring Boot 4.1.2 Backend (31 Controllers / 169 Endpoints)"]
        SEC["Spring Security + JJWT 0.12.6 + Rotating Refresh<br/>(@projectAccess RBAC + Isolated Admin 2FA)"]
        REST["REST API Layer (/api/v1/*)<br/>(Auth, Marketplace, Monitoring, EVM, Invoices, Governance)"]
        WS["STOMP /ws Broker + WebRTC Signaling<br/>(StompJwtAuthInterceptor + Live Notifications)"]
        AI_MOD["Multi-Provider AI Router & Advisor Chain<br/>(OpenAI / Gemini / Offline + 256d VectorStore + Tools)"]
        PAY_MOD["Escrow & Payout Service<br/>(Sandbox Orders, HMAC-SHA256 Webhooks, Withdrawals)"]
    end

    subgraph Data_Tier ["Persistence & Storage"]
        DB[("MySQL 8.0+ Prod / H2 Dev<br/>Flyway V1 + V2 (53/53 Tables)")]
        STORAGE[("Local Disk Storage Live<br/>(S3-Compatible Adapter Hook Ready)")]
    end

    WEB -->|Axios + React Query| REST
    MOB -->|Fetch Client + AsyncStorage| REST
    WEB -.->|STOMP Cutover Next| WS
    MOB -.->|STOMP Cutover Next| WS
    SEC --> REST
    REST --> AI_MOD
    REST --> PAY_MOD
    REST --> DB
    REST --> STORAGE
```

---

## 🖥️ Interface Architecture & Navigation

> *Public pages use a clean single-row top Navbar, while authenticated Freelancer, Client, and Admin portals use persistent left sidebars (`w-64` desktop) and slide-over drawers (`< lg` mobile) with `navigate(-1)` Back navigation. `/admin/login` is strictly isolated with zero Forgot Password, Homepage, About Us, FAQ, Sign Up, Navbar, Footer, or Back links.*

```text
Public Portal (/):
+---------------------------------------------------------------------------------------------------+
|  [SB] SkillBridge   Home  Find Freelancers  Find Projects  How It Works  About Us  FAQ            |
|                                                         [🌐 EN/HI/ES/FR/DE] [🌗] [Login] [Sign Up]|
+---------------------------------------------------------------------------------------------------+

Role-Isolated Dashboard Layout (/freelancer/*, /client/*, /admin/*):
+------------------------+--------------------------------------------------------------------------+
|  [SB] SkillBridge      |  [← Back]                                                                |
|  ROLE WORKSPACE        |                                                                          |
|  • Dashboard           |   KPI Cards · Recharts Analytics · EVM Health · Kanban & Deliverables    |
|  • Projects / Jobs     |   (29 dedicated Monitoring sub-routes across Time, Budget, Features,     |
|  • Monitoring (17+)    |    Tasks, Milestones, Quality/QA, Resources, Risks, Activity & AI)       |
|  • Messages & Meetings |                                                                          |
|  • Escrow / Settings   |   (Mobile: Expo Router tab/drawer navigation with mobile-first cards)    |
+------------------------+--------------------------------------------------------------------------+
```

---

## 💻 Technology Stack

| Workspace | Core Stack & Libraries |
|---|---|
| **`backend`** | Java `17 LTS`, Spring Boot `4.1.2`, Gradle `9.8.2`, Spring Web MVC, Spring Security, Spring Data JPA, Spring WebSocket (STOMP + SockJS), Spring Validation, Flyway (`flyway-mysql`), JJWT `0.12.6`, SpringDoc OpenAPI `3.0.1`, Actuator, Lombok, H2 (`dev`/`test`), MySQL Connector/J (`prod`), Docker |
| **`frontend/web`** | React `18.3`, TypeScript `5.7`, Vite `6.4`, Tailwind CSS `3.4`, React Router DOM `6.28`, React Hook Form `7.54` + Zod, TanStack Query `v5`, Axios, Recharts `2.15`, Lucide Icons |
| **`frontend/mobile`** | Expo `SDK 52`, React Native `0.76`, Expo Router `v4`, TypeScript `5.3`, React Hook Form `7.54` + Zod, TanStack Query `v5`, `AsyncStorage` |
| **`packages/shared`** | TypeScript `5.7`, Zod `3.24` schemas & resolver, canonical cross-platform domain types, 5-language i18n dictionary (`en`, `hi`, `es`, `fr`, `de`) |
| **`docs/database`** | MySQL `8.0+` (`53` tables, `100` foreign keys), standalone DDL + 3 Chen-notation ER diagrams (`PNG` + `SVG`) |

---

## 📂 Repository Directory Layout

```text
SkillBridge/
├── backend/                                # Spring Boot 4.1.2 (Java 17) — 31 Controllers, 169 Endpoints
│   ├── src/main/java/com/skillbridge/
│   │   ├── auth/                           # /api/v1/auth/* & isolated /api/v1/admin/auth/login (2FA OTP)
│   │   ├── config/                         # SecurityConfig, WebMvcConfig, OpenApiConfig, DevDataSeeder, SchedulingConfig
│   │   ├── entity/                         # 53/53 JPA entities (V1 + V2 tables)
│   │   ├── exception/                      # AppException hierarchy & GlobalExceptionHandler (400/401/403/404/409/429)
│   │   ├── governance/                     # Reviews, disputes, scam reports, tickets, audit/AI logs & Admin analytics
│   │   ├── integration/
│   │   │   ├── ai/                         # Multi-Provider AI Router, 4 advisors, 6 tools, VectorStore & Monitoring AI
│   │   │   ├── payment/                    # Escrow orders, HMAC-SHA256 webhooks, withdrawals & AlertScheduler
│   │   │   └── storage/                    # Local/S3 FileStorageService & printable HTML/JSON invoice API
│   │   ├── marketplace/                    # Projects, proposals & atomic contracts (baseline/budget/milestones)
│   │   ├── monitoring/                     # Baseline/CR, Features, Tasks, Time, Milestones, Budget, QA, Risks, Deliverables, EVM
│   │   ├── repository/                     # Spring Data JPA repositories
│   │   ├── security/                       # JwtService, RefreshTokenService, ProjectAccessEvaluator
│   │   ├── user/                           # Profiles, taxonomy (categories/skills) & portfolio APIs
│   │   └── websocket/                      # STOMP /ws config, JWT interceptor, chat, notifications & WebRTC signaling
│   ├── src/main/resources/
│   │   ├── db/migration/                   # V1__core_marketplace_schema.sql (22) & V2__project_monitoring_schema.sql (31)
│   │   └── application{,-dev,-prod}.properties
│   ├── src/test/java/com/skillbridge/        # 32 JUnit 5 / MockMvc suites (42 tests passing)
│   ├── Dockerfile & .dockerignore
│   └── build.gradle
├── frontend/
│   ├── web/                                # React 18 + Vite 6 Web Application (29 monitoring routes)
│   └── mobile/                             # Expo SDK 52 / React Native App (57 screens)
├── packages/shared/                        # Shared @skillbridge/shared types, Zod schemas & 5-language i18n
├── docs/
│   ├── architecture/                       # backend-strategy.md, backend-tasks.md, deployment-and-cutover-guide.md
│   └── database/                           # skillbridge_schema.sql, schema-design.md & 3 Chen ER diagrams (PNG/SVG)
├── docker-compose.yml                      # MySQL 8.0 + Spring Boot backend stack
├── .env.example                            # Master environment configuration template
├── LICENSE                                 # MIT License
└── README.md
```

---

## ⚡ Quick Start Guide

### Prerequisites
- **Java Development Kit (JDK)** `17 LTS` *(or Docker Desktop for containerized MySQL + Backend)*
- **Node.js** `v20+` & **npm** `v10+`
- *(Optional)* Android Studio / Xcode / Expo Go for Mobile testing

### 1. Clone, Configure & Build Shared Package
```bash
git clone https://github.com/gondchawarswaraj45/SkillBridge.git
cd SkillBridge
cp .env.example .env

cd packages/shared && npm install && npm run build && cd ../..
```

### 2. Run Backend (`http://localhost:8080`)
**Option A — Zero-setup local dev (H2 `MODE=MySQL` + Flyway `V1`/`V2` + `DevDataSeeder`):**
```bash
cd backend
./gradlew test          # 32 suites / 42 tests
./gradlew bootRun --args="--spring.profiles.active=dev"
```
**Option B — Full Docker stack (`MySQL 8.0` + `Spring Boot prod`):**
```bash
docker compose up --build -d
```
- **Swagger UI (OpenAPI 3):** `http://localhost:8080/swagger-ui.html`
- **Health Check:** `http://localhost:8080/actuator/health`
- **H2 Console (`dev` only):** `http://localhost:8080/h2-console`
- **STOMP / WebSocket:** `ws://localhost:8080/ws`
- **Seeded Dev Accounts (`dev` profile):** Client `hiring@apexlabs.com` / `Password1`, Freelancer `swaraj@example.com` / `Password1` *(Admin account opt-in via `DEV_ADMIN_PASSWORD`)*.

### 3. Run Web Frontend (`http://localhost:5173`)
```bash
cd frontend/web
npm install
npm run dev
```
- Standard Login: `http://localhost:5173/login` | Isolated Admin Login: `http://localhost:5173/admin/login`

### 4. Run Mobile App (Expo)
```bash
cd frontend/mobile
npm install
npx expo start
```
*(Android emulator backend URL: `http://10.0.2.2:8080/api/v1` — see [cutover guide](docs/architecture/deployment-and-cutover-guide.md).)*

---

## 📚 Documentation & Diagrams

- [`docs/architecture/backend-strategy.md`](docs/architecture/backend-strategy.md) — Complete Spring Boot backend architecture & security design
- [`docs/architecture/backend-tasks.md`](docs/architecture/backend-tasks.md) — 30-task implementation tracker (`30/30` complete, `6/6` checkpoints passed)
- [`docs/architecture/deployment-and-cutover-guide.md`](docs/architecture/deployment-and-cutover-guide.md) — Docker deployment, env reference, JDK 21 Spring AI `2.x` swap path & Web/Mobile cutover guide
- [`docs/database/schema-design.md`](docs/database/schema-design.md) & [`skillbridge_schema.sql`](docs/database/skillbridge_schema.sql) — 53-table relational schema
- **Chen-Notation ER Diagrams:** `docs/database/ER_Diagram_Master_Chen.{png,svg}`, `ER_Diagram_Core_Marketplace_Chen.{png,svg}`, `ER_Diagram_Project_Monitoring_Chen.{png,svg}`

---

## 🗺️ Implementation Roadmap

- [x] **Phase 0 & Frontend UI Phases 1–16:** Monorepo, Web & Mobile multi-portal UIs, isolated `/admin/login`, and Intelligent Project Monitoring screens (`29` Web routes + `57` Mobile screens)
- [x] **Frontend Hardening `R1`–`R3`:** Cleanup, unified auth state, Zod + `react-hook-form`, `ErrorBoundary`, `NetworkStatusMonitor`, 5-language i18n, `AsyncStorage` & REST client wrappers
- [x] **Database & ER Design:** 53-table MySQL `8.0+` schema (`V1` + `V2`) + 3 Chen-notation ER diagrams
- [x] **Spring Boot Backend (`T1`–`T30`, Checkpoints `#1`–`#6`):** Full REST + STOMP + WebRTC + AI Router + Escrow HMAC + Governance APIs, `53/53` JPA entities, `32` test suites / `42` tests passing, `Dockerfile` & `docker-compose.yml`
- [ ] **Live Frontend Cutover:** Align remaining Web/Mobile service paths (`admin`, `payments`, `marketplace`, `workspace`, `ai`) to `/api/v1/*`, wire Mobile domain services, remove mock fallbacks & connect isolated Admin 2FA OTP UI
- [ ] **Real-Time & Native Clients:** Install `@stomp/stompjs` on Web & Mobile, wire live chat/notifications/WebRTC STUN-TURN calls, and add `expo-notifications`, `expo-document-picker`, `expo-image-picker`, and `expo-camera`
- [ ] **Live External Services & Production Hardening:** Wire `JavaMailSender` SMTP OTP delivery, live outbound Razorpay/Cashfree order APIs, AWS S3 SDK inside `S3CompatibleStorageAdapter`, env-driven CORS, `AlertScheduler` deduplication, live LLM keys (or JDK 21 + Spring AI `2.x`)
- [ ] **CI/CD, Frontend Tests & Hosting:** GitHub Actions CI, Vitest/Playwright E2E tests, cloud deployment (Web + Backend + managed MySQL + Mobile EAS build)

---

## 📄 License & Contributors

Licensed under the **MIT License** — see [LICENSE](LICENSE).

* **Swaraj Gondchawar** — Lead Full Stack Engineer & System Architecture
* **Mayur Shinde** — Frontend Engineering & UI/UX Development
* **Swaraj Bidkar** — Authentication, Security, RBAC & State Management
* **Parth Waghire** — Backend Engineering, Database Schemas & QA

Repository: [@gondchawarswaraj45/SkillBridge](https://github.com/gondchawarswaraj45/SkillBridge)
