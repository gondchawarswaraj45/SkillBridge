# SkillBridge Backend Deployment & Web/Mobile Live Cutover Guide

**Stack:** Spring Boot `4.1.2`, Java `17`, Flyway (`V1` + `V2` = **53 tables**, `53/53` mapped to JPA), MySQL `8.0+` (or H2 `MODE=MySQL` in dev/test), STOMP `/ws` + WebRTC signaling, JJWT `0.12.6`, SpringDoc OpenAPI `3.0.1`, JDK 17-compatible Multi-Provider AI Router (`OPENAI` / `GEMINI` / deterministic `OFFLINE_FALLBACK` + Advisor Pipeline).

---

## 1. Quick Start Options

### Option A: Zero-Setup Local Dev (In-Memory H2 in MySQL Compatibility Mode)
```powershell
cd backend
.\gradlew.bat bootRun --args="--spring.profiles.active=dev"
```
- API Base URL: `http://localhost:8080/api/v1`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Health Check: `http://localhost:8080/actuator/health`
- WebSocket / STOMP: `ws://localhost:8080/ws` (also supports SockJS at `http://localhost:8080/ws`)
- H2 Console (dev only): `http://localhost:8080/h2-console`

### Option B: Full Docker Stack (MySQL 8.0 + Spring Boot Backend)
```bash
cp .env.example .env
# Edit DB_PASSWORD, MYSQL_ROOT_PASSWORD, JWT_SECRET, and optional AI/webhook secrets
docker compose up --build -d
docker compose logs -f backend
```
Flyway automatically runs `V1__core_marketplace_schema.sql` (22 tables) and `V2__project_monitoring_schema.sql` (31 tables) on startup, and Hibernate validates every entity against the schema (`ddl-auto=validate` in `prod`).

---

## 2. Production Configuration Checklist

| Variable | Purpose | Production Rule |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | Active profile | Set to `prod` (`dev` seed disabled, `ddl-auto=validate`) |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | Aiven / Managed MySQL 8.0 | Use `useSSL=true&requireSSL=true` |
| `JWT_SECRET` | HMAC signing key for access JWTs | Generate a fresh 256-bit Base64 secret (`openssl rand -base64 48`) |
| `STORAGE_PROVIDER` | `local` or `s3` | Mount persistent volume or plug AWS SDK v2 into `S3CompatibleStorageAdapter` |
| `AI_PROVIDER` | `auto` / `openai` / `gemini` / `offline` | Provide `OPENAI_API_KEY` or `GEMINI_API_KEY`; falls back cleanly offline if unavailable |
| `RAZORPAY_WEBHOOK_SECRET` | HMAC-SHA256 verification secret | Required for `/api/v1/payments/webhooks/razorpay` |
| `CASHFREE_WEBHOOK_SECRET` | HMAC-SHA256 verification secret | Required for `/api/v1/payments/webhooks/cashfree` |
| `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP delivery for OTP/alerts | Configure app password or transactional SMTP provider |

### Optional Future Upgrade: Official Spring AI `2.x` Starters
This backend uses JDK 17 (`java 17.0.12`). Because Spring AI `2.x` requires **Java 21+**, all LLM and embedding integrations sit cleanly behind `AiModelProvider`, `AiAdvisor`, and `EmbeddingModel` interfaces in `com.skillbridge.integration.ai`. When deploying on JDK 21+, you can swap only the provider transport beans to Spring AI `2.x` without changing any REST controller, DTO, or monitoring service.

---

## 3. Web (`frontend/web`) & Mobile (`frontend/mobile`) Live Cutover Guide

1. **Environment URLs**
   - Web (`.env`):
     ```env
     VITE_API_BASE_URL=http://localhost:8080/api/v1
     VITE_WS_BASE_URL=ws://localhost:8080/ws
     ```
     *(In production: `https://api.yourdomain.com/api/v1` and `wss://api.yourdomain.com/ws`.)*
   - Mobile (`.env`):
     - Android Emulator: `EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api/v1`
     - iOS Simulator: `EXPO_PUBLIC_API_URL=http://localhost:8080/api/v1`
     - Physical Device (same Wi-Fi): `EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:8080/api/v1`

2. **Auth & Token Lifecycle**
   - Standard Client/Freelancer auth: `POST /api/v1/auth/{register,login,refresh,logout,verify-email,resend-otp,forgot-password,reset-password}` (registration blocks `ADMIN`).
   - Isolated Admin login (no registration / forgot-password routes): `POST /api/v1/admin/auth/login` (mandatory `ADMIN_2FA` OTP).
   - Attach `Authorization: Bearer <accessToken>` to every REST call AND as the STOMP `CONNECT` native header (`Authorization: Bearer <accessToken>`).
   - On `401`, call `POST /api/v1/auth/refresh` once; note refresh tokens rotate single-use with reuse detection revoking active chains.

3. **Real-Time STOMP Destinations**
   - Chat send: `/app/conversations/{conversationId}/send` | Subscribe: `/topic/conversations/{conversationId}`
   - User notifications: `/user/queue/notifications`
   - Project notifications: `/topic/projects/{projectId}/notifications`
   - WebRTC signaling send: `/app/meetings/{roomCode}/signal` | Subscribe: `/topic/meetings/{roomCode}`

4. **Core API Domains**
   - Marketplace: `/api/v1/users`, `/freelancers`, `/clients`, `/categories`, `/skills`, `/projects`, `/proposals`, `/contracts`
   - Monitoring (29 web screens / mobile module): `/api/v1/projects/{projectId}/{baseline,change-requests}` and `/api/v1/projects/{projectId}/monitoring/{,features,tasks,time,milestones,budget,quality,risks,issues,resources,deliverables,activity,approvals,performance,snapshots,meetings,ai}`
   - Files & Invoices: `/api/v1/files/{upload,resume,avatar,download}`, `/api/v1/invoices/{projects,transactions}/...`
   - AI Suite: `/api/v1/ai/{status,chat}`, `/api/v1/ai/tools/*`, `/api/v1/ai/matching/*`
   - Escrow & Payouts: `/api/v1/payments/{escrow/order,webhooks/razorpay,webhooks/cashfree,withdrawals}`
   - Governance & Admin: `/api/v1/{reviews,disputes,scam-reports,support-tickets}`, `/api/v1/admin/{analytics,users,projects,reviews,disputes,scam-reports,support-tickets,audit-logs,ai-logs}`

---

## 4. Verification Command
```powershell
cd backend
.\gradlew.bat clean bootJar test --no-daemon
```
