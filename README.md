<div align="center">

# 🌉 SkillBridge

### **AI-Powered Freelancing Ecosystem, Project Workspace & Milestone Escrow Marketplace**
*"Where Skills Meet Opportunities."*

> ⚠️ **Project Status Notice — Active Production & Integration Phase**  
> **SkillBridge** is actively transitioning from full cross-platform frontend UI implementation into production hardening and Spring Boot backend API integration. Core Web & Mobile user interfaces, theming, validation, and multi-language foundations are operational locally using structured adapters, while live database persistence, WebSocket brokers, payment webhooks, and AI proxy endpoints are being wired in phased milestones.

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
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2052-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

<br />

[Architecture](#-system-architecture) •
[Engineering Log](#-daily-engineering-log--sprint-tracker) •
[Interface Previews](#-interface-architecture--ui-previews) •
[Tech Stack](#-technology-stack) •
[Directory Layout](#-repository-directory-layout) •
[Quick Start](#-quick-start-guide) •
[Roadmap](#-implementation-roadmap)

</div>

---

## 📌 Executive Overview

**SkillBridge** is a cross-platform freelancing ecosystem and project execution platform built to unify talent discovery, AI-assisted scoping, structured project collaboration, and protected milestone escrow across **Web (`React 18 + Vite`)**, **Mobile (`React Native + Expo SDK 52`)**, and a **Spring Boot REST/WebSocket Backend**.

The platform cleanly isolates three user experiences:
1. **Freelancer Portal:** AI-guided onboarding, project discovery, proposal milestone planning, interactive Kanban & deliverable workspace, resume/portfolio management, earnings wallet, payout requests, and calendar/review tracking.
2. **Client Portal:** AI-assisted 7-step project posting, talent comparison & compatibility matching, proposal shortlisting & custom contracting, milestone escrow funding, deliverable approval/revision loops, and corporate invoicing.
3. **Admin Governance Console:** Isolated governance layout for KYC verification review, user suspension/moderation, contract monitoring, dispute arbitration, withdrawal/refund processing, taxonomy (categories & skills) management, AI guardrails/usage telemetry, and audit logs *(Note: Admin registration is blocked from public signup; production Admin auth hardening is scheduled with backend security wiring)*.

---

## 📅 Daily Engineering Log & Sprint Tracker

### 🎯 Current Sprint Status
- **Active Branch:** `development`
- **Last Verified Date:** `2026-12-16`
- **Frontend Status:** UI Phases `1–16` + Production Hardening Phases **`R1`** (Cleanup, Auth Unification, Shared Contracts), **`R2`** (`react-hook-form` + Zod Validation, `ErrorBoundary`, Network Monitor & 5-Language i18n), and **`R3`** (Live REST API/JWT/Refresh Adapters, React Query Hooks, Mobile `AsyncStorage` Persistence & AI Proxy Services) completed *(Admin login rules unchanged pending user spec)*.
- **Next Priority:** **Phase R4** (Real-time STOMP WebSockets `/ws`, WebRTC `getUserMedia` audio/video calls, binary file uploads/PDF receipts, and Cashfree/Razorpay checkout).

### 📝 Progress History

| Date | Milestone | Technical Accomplishments | Verified Checks |
|:---:|---|---|---|
| **2026-12-16** | **Frontend Hardening R3** | • Upgraded Web `apiClient` (`skipGlobalErrorRedirect`, queued `401` refresh retry, `liveApiCall`, `checkBackendHealth`) and added typed domain services (`auth`, `ai`, `marketplace`, `workspace`, `payments`, `admin`) + TanStack React Query hooks (`useApiQueries.ts`).<br>• Wired live-first `/api/v1/auth/*` + `/api/v1/ai/*` flows across Web Auth (`Login`, `ClientRegister`, `FreelancerRegister`, `VerifyEmail`, `ForgotPassword`, `ResetPassword`), onboarding, and AI tools (`aiService` with `429` rate-limit handling and deterministic offline fallback; `AdminLoginPage` intentionally left untouched pending user spec).<br>• Installed `@react-native-async-storage/async-storage` in Mobile, added `frontend/mobile/services/{storage.ts,api.ts,auth.service.ts,ai.service.ts}` + `QueryClientProvider` in `_layout.tsx`, and persisted session/theme state cleanly. | • `@skillbridge/shared`: `npm run build` (`tsc`) **0 errors**<br>• `frontend/web`: `npm run build` (`tsc -b && vite build`) **0 errors**<br>• `frontend/mobile`: `npx tsc --noEmit` **0 errors** |
| **2026-12-16** | **Frontend Hardening R2** | • Implemented **shared Zod validation schemas** (`@skillbridge/shared/schemas`) and zero-dep `zodFormResolver` wired with **`react-hook-form`** across Web & Mobile forms (`Login`, `ClientRegister`, `FreelancerRegister`, `ForgotPassword`, `ResetPassword`, `VerifyEmail`, `Contact`, `WithdrawalRequest`, `SubmitReview`, `CreateSupportTicket`, `ReportSuspiciousActivity`).<br>• Added React **`ErrorBoundary`** on both Web & Mobile plus live **`NetworkStatusMonitor`** (`online`/`offline` + Axios HTTP status event routing to `/session-expired`, `/403`, `/500`, `/maintenance`).<br>• Built **real multi-language translation engine (`@skillbridge/shared/i18n`)** supporting `EN`, `HI`, `ES`, `FR`, and `DE` across Web Navbar, Hero, Sidebars, Auth, Footer, and Mobile views. | • `@skillbridge/shared`: `npm run build` (`tsc`) **0 errors**<br>• `frontend/web`: `npm run build` (`tsc -b && vite build`) **0 errors**<br>• `frontend/mobile`: `npx tsc --noEmit` **0 errors** |
| **2026-12-16** | **Frontend Hardening R1** | • Removed **13 unreferenced legacy Web pages** and extracted standalone `ClientContractsPage` & `FreelancerContractsPage`.<br>• Unified split auth state (`AuthContext` + `AppContext` + `RoleGuard` + `AdminLayout` logout cleanup).<br>• Modularized Web & Mobile seed datasets and types (`frontend/web/src/data/seeds/*`, `frontend/mobile/data/seeds.ts`), wired `@skillbridge/shared` into Mobile, and deduplicated/split `AdminGovernanceModule`. | • `@skillbridge/shared`, `frontend/web`, `frontend/mobile` builds & live `:5173` route checks passing |
| **2026-12-15** | **UI Phases 1–16** | • Implemented complete Web (`frontend/web`) and Mobile (`frontend/mobile`) multi-portal UI flows (`276` Web routes, `56` Mobile Expo Router screens), Light/Dark theming, Recharts analytics, Kanban workspace, escrow flows, and dynamic `navigate(-1)` Back navigation. | • Web Vite production build & HTTP `200` route sweep<br>• Mobile `npx tsc --noEmit` **0 errors** |
| **2026-11-03** | **Phase 0 Baseline** | • Initialized Java 17 / Spring Boot `4.1.2` backend skeleton (`/api/v1/health`, `SecurityConfig`, `WebMvcConfig`, `GlobalExceptionHandler`, `ApiResponse`), `@skillbridge/shared`, Web & Mobile Expo scaffolds, `.gitignore`, `LICENSE`, and `.env.example`. | • `./gradlew test` (starter context & health check) |

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client_Tier ["Cross-Platform Client Tier"]
        WEB["React 18 + Vite Web App<br/>(Tailwind CSS + React Hook Form + Recharts)"]
        MOB["React Native + Expo App<br/>(Expo Router + React Hook Form + StyleSheet)"]
        SHARED["@skillbridge/shared<br/>(Types, Zod Schemas, Form Resolver, i18n, Constants)"]
        SHARED -.-> WEB
        SHARED -.-> MOB
    end

    subgraph API_Tier ["Spring Boot Backend Service (/api/v1)"]
        SEC["Spring Security + JWT Filter (Planned)<br/>(Currently Dev Skeleton in SecurityConfig)"]
        REST["REST Controllers<br/>(HealthCheck Live; Domain APIs Next)"]
        WS["STOMP / WebSocket Broker<br/>(Real-Time Chat & Signaling - Planned)"]
        AI_MOD["AI Proxy Service<br/>(Gemini & Groq - Planned)"]
        PAY_MOD["Payment & Escrow Service<br/>(Cashfree / Razorpay - Planned)"]
    end

    subgraph Data_Tier ["Persistence & Storage"]
        DB[("H2 Dev / MySQL 8 Prod<br/>Flyway Migrations Pending")]
        STORAGE[("Cloud Object Storage<br/>Resumes & Deliverables - Pending")]
    end

    WEB -->|Axios + React Query| REST
    MOB -->|HTTP Client| REST
    WEB -.->|WebSocket STOMP| WS
    MOB -.->|WebSocket STOMP| WS
    SEC --> REST
    REST --> AI_MOD
    REST --> PAY_MOD
    REST --> DB
    REST --> STORAGE
```

---

## 🖥️ Interface Architecture & UI Previews

> *Note: SkillBridge is currently in the active development & integration phase. Public pages use a clean single-row top Navbar, while authenticated Freelancer, Client, and Admin portals isolate navigation strictly into persistent left sidebars (`w-64` desktop) and three-dash slide-over drawers (`< lg` mobile) with `navigate(-1)` Back history navigation.*

```text
Public Navbar & Discovery (/):
+---------------------------------------------------------------------------------------------------+
|  [SB] SkillBridge   Home  Find Freelancers  Find Projects  How It Works  About Us  FAQ            |
|                                                         [🌐 EN/HI/ES/FR/DE] [🌗] [Login] [Sign Up]|
+---------------------------------------------------------------------------------------------------+

Role-Isolated Portal Layout (/freelancer/*, /client/*, /admin/*):
+------------------------+--------------------------------------------------------------------------+
|  [SB] SkillBridge      |  [← Back]                                                                |
|  ROLE WORKSPACE        |                                                                          |
|  [Search Workspace...] |   KPI Stat Cards · Analytics Charts · Active Milestones & Kanban Tasks   |
|  --------------------  |                                                                          |
|  • Dashboard           |   (Desktop: persistent left sidebar, zero top navbar)                    |
|  • Projects / Jobs     |   (Mobile: top ☰ drawer trigger + compact controls)                      |
|  • Proposals / Escrow  |                                                                          |
|  • Messages & Meetings |                                                                          |
|  • Wallet / Settings   |                                                                          |
+------------------------+--------------------------------------------------------------------------+
```

---

## 💻 Technology Stack

| Workspace | Core Stack & Libraries |
|---|---|
| **`frontend/web`** | React `18.3`, TypeScript `5.7`, Vite `6.4`, Tailwind CSS `3.4`, React Router DOM `6.28`, React Hook Form `7.54` + Zod, TanStack Query `v5`, Axios, Recharts `2.15`, Lucide Icons |
| **`frontend/mobile`** | Expo `SDK 52`, React Native `0.76`, Expo Router `v4`, TypeScript `5.3`, React Hook Form `7.54` + Zod, TanStack Query `v5` |
| **`packages/shared`** | TypeScript `5.7`, Zod `3.24` schemas & form resolver helper, unified domain types & constants, multi-language i18n dictionary (`en`, `hi`, `es`, `fr`, `de`) |
| **`backend`** | Java `17 LTS`, Spring Boot `4.1.2`, Gradle `9.8.2`, Spring Web MVC, Spring Security, Spring Data JPA, Spring Validation, Actuator, H2 (`dev`), MySQL Connector/J (`prod`), Lombok |

---

## 📂 Repository Directory Layout

```text
SkillBridge/
├── backend/                                # Spring Boot 4.1.2 (Java 17) Backend Starter
│   ├── src/main/java/com/skillbridge/
│   │   ├── config/                         # SecurityConfig.java, WebMvcConfig.java (CORS)
│   │   ├── controller/                     # HealthCheckController.java (/api/v1/health)
│   │   ├── dto/response/                   # ApiResponse.java envelope
│   │   ├── exception/                      # GlobalExceptionHandler.java
│   │   └── {entity,repository,service,security,websocket,integration,mapper,validation,util}/
│   ├── src/main/resources/
│   │   ├── application.properties          # Shared settings, multipart & actuator config
│   │   ├── application-dev.properties      # H2 in-memory development profile
│   │   ├── application-prod.properties     # MySQL production profile
│   │   └── db/migration/                   # Flyway migrations folder (.gitkeep ready)
│   ├── build.gradle
│   └── gradlew / gradlew.bat
│
├── frontend/
│   ├── web/                                # React 18 + Vite 6 Web Application
│   │   └── src/
│   │       ├── assets/                     # Hero, AI matching & escrow visual illustrations
│   │       ├── components/                 # UI primitives, ErrorBoundary, Navbar, RoleGuard, cards
│   │       ├── context/                    # AuthContext, AppContext, PlatformContext, ThemeContext, ToastContext
│   │       ├── data/                       # Public content & domain seeds (marketplace, workspace, governance)
│   │       ├── hooks/                      # useTranslation.ts
│   │       ├── layouts/                    # PublicLayout, DashboardLayout, AdminLayout
│   │       ├── pages/                      # Public, Auth, Onboarding, Freelancer, Client, Admin, Workspace, Payments, etc.
│   │       ├── services/                   # api.ts, storage.ts, mockAiEngine.ts
│   │       ├── types/                      # appTypes.ts
│   │       ├── utils/                      # cn.ts, lifecycle.ts, permissions.ts, zodResolver.ts
│   │       ├── App.tsx                     # Root ErrorBoundary, NetworkStatusMonitor & BrowserRouter
│   │       └── main.tsx
│   │
│   └── mobile/                             # Expo SDK 52 / React Native Mobile App
│       ├── app/                            # Expo Router groups: (public), (auth), (freelancer), (client), (admin)
│       ├── components/                     # ui.tsx, ErrorBoundary, Communication/Payments/Workspace/Admin modules
│       ├── constants/theme.ts              # Light & Dark mobile palettes
│       ├── context/MobileAppContext.tsx    # Mobile application store
│       ├── data/seeds.ts                   # Extracted mobile domain seeds
│       ├── hooks/useMobileTranslation.ts   # Multi-language mobile hook
│       ├── types/mobileTypes.ts            # @skillbridge/shared-backed mobile interfaces
│       └── utils/zodResolver.ts            # Mobile react-hook-form Zod resolver
│
├── packages/shared/                        # Shared @skillbridge/shared TypeScript Package
│   └── src/
│       ├── constants/                      # Palette tokens, languages, categories, skills, Kanban columns
│       ├── i18n/                           # EN / HI / ES / FR / DE translations & helper
│       ├── schemas/                        # Shared Zod validation schemas
│       ├── types/                          # Canonical cross-platform domain types & unions
│       └── utils/                          # Currency/date formatters & parseZodFormValues
│
├── docs/                                   # Reserved for architecture & API documentation
├── .env.example                            # Master environment variable template
├── .gitignore
├── LICENSE                                 # MIT License
├── plan.txt                                # Phased remaining frontend roadmap (R1–R6)
├── SkillBridge.docx                        # Master specification document
└── README.md
```

---

## ⚡ Quick Start Guide

### Prerequisites
- **Node.js** `v20+` & **npm** `v10+`
- **Java Development Kit (JDK)** `17 LTS`
- **Git** *(and Android Studio / Xcode / Expo Go for Mobile device testing)*

### 1. Configure Environment & Build Shared Workspace
```bash
git clone https://github.com/gondchawarswaraj45/SkillBridge.git
cd SkillBridge
cp .env.example .env

cd packages/shared
npm install
npm run build
cd ../..
```

### 2. Run Web Frontend (`http://localhost:5173`)
```bash
cd frontend/web
npm install
npm run dev
```

### 3. Run Mobile App (Expo)
```bash
cd frontend/mobile
npm install
npx expo start
```

### 4. Run Backend Starter (`http://localhost:8080/api/v1/health`)
```bash
cd backend
./gradlew test
./gradlew bootRun
```

---

## 🗺️ Implementation Roadmap

Detailed engineering tasks are tracked in [plan.txt](plan.txt).

- [x] **Phase 0:** Monorepo setup, Spring Boot starter, `@skillbridge/shared`, and Web/Mobile scaffolds
- [x] **Frontend UI Phases 1–16:** Public portal, Auth, Freelancer/Client onboarding, Marketplace, Proposals, Contracts, Kanban Workspace, Messaging, Meetings, Escrow Payments, Reviews, Calendar, Notifications, Settings, Support, Admin Console & System pages (Web & Mobile)
- [x] **Frontend Phase R1:** Legacy page cleanup (`15` files removed/consolidated), unified `AuthContext`/`AppContext` state, `@skillbridge/shared` Mobile wiring, seed modularization, and Mobile Admin deduplication
- [x] **Frontend Phase R2:** `react-hook-form` + Zod validation schemas, React `ErrorBoundary`, `NetworkStatusMonitor`, and real 5-language i18n (`EN`/`HI`/`ES`/`FR`/`DE`) across Web & Mobile
- [x] **Frontend Phase R3:** Connect `apiClient` + React Query + `AsyncStorage` to live Spring Boot `/api/v1/*` APIs, JWT refresh/auth flows, and Gemini/Groq AI proxy services with offline fallback *(Admin login spec deferred per user instruction)*
- [ ] **Frontend Phase R4:** STOMP WebSockets (`/ws`), real WebRTC audio/video + screen share, binary file uploads/PDF invoices, and Cashfree/Razorpay payment checkout
- [ ] **Frontend Phase R5:** Mobile native feature parity (`expo-document-picker`, `expo-image-picker`, `expo-notifications`, charts), `theme.ts` token cleanup, and Android/iOS/Expo Go runtime QA
- [ ] **Frontend Phase R6 & Backend Full Implementation:** Domain entities, Flyway MySQL migrations, JWT/RBAC filters, backend AI/Payment/Storage adapters, ESLint + Vitest/Playwright E2E tests, Docker & deployment

---

## 📄 License & Contributors

Licensed under the **MIT License** — see [LICENSE](LICENSE).

* **Swaraj Gondchawar** — Lead Full Stack Engineer & System Architecture
* **Mayur Shinde** — Frontend Engineering & UI/UX Development
* **Swaraj Bidkar** — Authentication, Security, RBAC & State Management
* **Parth Waghire** — Backend Engineering, Database Schemas & QA

Repository: [@gondchawarswaraj45/SkillBridge](https://github.com/gondchawarswaraj45/SkillBridge)
