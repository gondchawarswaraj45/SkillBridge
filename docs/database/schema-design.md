# SkillBridge Relational Database Schema & Chen ER Specification

This directory and [`backend/src/main/resources/db/migration/`](../../backend/src/main/resources/db/migration/) define the complete **53-table MySQL 8.0+ relational schema** and **Peter Chen Entity–Relationship (ER) Diagrams** for the SkillBridge platform.

## Migration & SQL Files

| Artifact | Purpose | Tables |
| --- | --- | ---: |
| [`V1__core_marketplace_schema.sql`](../../backend/src/main/resources/db/migration/V1__core_marketplace_schema.sql) | Core Identity, RBAC, Profiles, Skills, Projects, Proposals, Contracts, Chat, Reviews, Disputes, Fraud & Audit | 22 |
| [`V2__project_monitoring_schema.sql`](../../backend/src/main/resources/db/migration/V2__project_monitoring_schema.sql) | Project Baselines, Features, Tasks, Time Logs, Milestones, Budgets, Change Requests, QA/Bugs, Risks, Versioned Deliverables & AI Insights | 31 |
| [`skillbridge_schema.sql`](./skillbridge_schema.sql) | Unified standalone MySQL DDL combining `V1` + `V2` with `CREATE DATABASE skillbridge` | 53 |

---

## Entity–Relationship Diagrams (Wikipedia Chen Notation)

All diagrams follow standard **Peter Chen ER Notation** (`Entity` rectangle, `Weak Entity` double rectangle, `Relationship` diamond, `Identifying Relationship` double diamond, underlined `Key Attribute` oval, dashed-underlined `Partial Key` oval, double-oval `Multivalued Attribute`, dashed-oval `Derived Attribute`, single/double participation lines, and `1` / `M` / `N` cardinalities):

1. **Unified Master ER Diagram:** [`ER_Diagram_Master_Chen.png`](./ER_Diagram_Master_Chen.png) ([SVG](./ER_Diagram_Master_Chen.svg))
2. **Core Marketplace ER Diagram (`V1`):** [`ER_Diagram_Core_Marketplace_Chen.png`](./ER_Diagram_Core_Marketplace_Chen.png) ([SVG](./ER_Diagram_Core_Marketplace_Chen.svg))
3. **Intelligent Project Monitoring & Control ER Diagram (`V2`):** [`ER_Diagram_Project_Monitoring_Chen.png`](./ER_Diagram_Project_Monitoring_Chen.png) ([SVG](./ER_Diagram_Project_Monitoring_Chen.svg))

---

## Complete Entity Inventory (53 Tables)

### V1 — Core Marketplace, Auth, Communication & Governance (22 Tables)

1. **`users`** — Primary user registry (`CLIENT`, `FREELANCER`, `ADMIN`), status (`ACTIVE`, `SUSPENDED`, `PENDING_VERIFICATION`), email/identity/2FA/onboarding flags.
2. **`refresh_tokens`** — JWT refresh tokens with revocation tracking (`FK -> users.id`).
3. **`otp_verifications`** — Short-lived OTPs for `EMAIL_VERIFY`, `PASSWORD_RESET`, and `ADMIN_2FA`.
4. **`freelancer_profiles`** — 1:1 profile with hourly rate, experience, availability, links, ratings, wallet & escrow balances (`FK -> users.id`).
5. **`client_profiles`** — 1:1 organization metadata, company size, total spend, and posted count (`FK -> users.id`).
6. **`categories`** — Hierarchical marketplace categories.
7. **`skills`** — Canonical skill taxonomy (`FK -> categories.id`).
8. **`freelancer_skills`** — `M:N` bridge linking `users` (freelancers) and `skills` with proficiency level.
9. **`portfolio_items`** — Freelancer showcase work items (`FK -> users.id`).
10. **`projects`** — Client project/job listings and active project hub (`client_id`, `freelancer_id`, budget range, contract model, overall progress).
11. **`project_skills`** — `M:N` bridge linking `projects` and required `skills`.
12. **`proposals`** — Freelancer bids per project with AI match score and unique `(project_id, freelancer_id)` constraint.
13. **`contracts`** — Formal bilateral agreement created when a proposal is accepted (`FIXED_PRICE` / `HOURLY`, signatures, escrow funded balance).
14. **`conversations`** — Project/contract chat channels.
15. **`conversation_participants`** — `M:N` membership mapping users into conversations.
16. **`messages`** — Encrypted-ready chat messages with attachment references and AI scam risk score.
17. **`reviews`** — Post-delivery ratings across overall, communication, quality, and timeliness with moderation status.
18. **`disputes`** — Admin-mediated contract disputes with structured evidence JSON and settlement decisions.
19. **`scam_reports`** — Fraud/scam reporting and AI risk triage records.
20. **`withdrawal_requests`** — Freelancer payout settlement requests and gateway references.
21. **`support_tickets`** — Help desk escalation tickets assigned to Admin staff.
22. **`audit_logs`** — Immutable RBAC & Admin governance action audit trail.

### V2 — Intelligent Project Monitoring & Control System (31 Tables)

23. **`project_baselines`** — Immutable original contract snapshot (`original_contract_amount`, `original_deadline`, scope, deliverables JSON) plus approved revised values.
24. **`project_features`** — Feature-level delivery tracking (`NOT_STARTED -> IN_PROGRESS -> UNDER_REVIEW -> REVISION_REQUESTED -> APPROVED`).
25. **`project_tasks`** — Granular tasks with planned vs. actual dates, effort hours, status, and recurrence.
26. **`task_dependencies`** — Directed prerequisite edges preventing downstream tasks from starting early.
27. **`task_comments`** — Task-level collaboration thread.
28. **`task_attachments`** — Task supporting artifacts.
29. **`task_time_logs`** — Timer & manual work logs (`billable`, approval status) tied to tasks and freelancers.
30. **`project_milestones`** — Escrow-linked project phases (`UNFUNDED`, `FUNDED`, `SUBMITTED`, `APPROVED`, `PAID`).
31. **`milestone_deliverables`** — Submission bundles (`notes`, GitHub URL, demo URL) per milestone.
32. **`milestone_approvals`** — Client acceptance/revision audit entries per milestone.
33. **`project_budgets`** — Live contract ledger separating Original, Funded, Released, Pending, Unfunded, Approved Additional & threshold alert toggles (`50%`, `75%`, `90%`).
34. **`project_expenses`** — Planned vs. actual cost breakdown entries for variance analysis.
35. **`project_transactions`** — Immutable funding/payout financial transaction log with unique `reference_code`.
36. **`project_change_requests`** — Scope, cost, or timeline amendment proposals (`PENDING_REVIEW`, dual-approval workflow).
37. **`project_change_approvals`** — Explicit Client + Freelancer sign-off rows required before revising `project_baselines`.
38. **`project_test_cases`** — 8 QA testing categories (`Functional`, `UI`, `Performance`, `Security`, `Compatibility`, `Integration`, `Regression`, `UAT`).
39. **`project_test_results`** — Timestamped test execution runs (`PASSED`, `FAILED`, `BLOCKED`, `RETEST_REQUIRED`).
40. **`project_bugs`** — Defect tracker with severity (`CRITICAL`–`LOW`), priority, screenshot link, and lifecycle status.
41. **`project_risks`** — Proactive risk register storing probability, impact, computed score, and mitigation plans.
42. **`project_issues`** — Active blocker & issue log.
43. **`project_resources`** — Team member capacity & availability allocations per project.
44. **`project_assignments`** — Task-level hour allocations per resource.
45. **`project_deliverables`** — Logical deliverable modules tracking `latest_version`.
46. **`deliverable_versions`** — Immutable version history (`v1.0`, `v1.1`, `v2.0`) preventing overwrite of prior submissions.
47. **`project_activities`** — Chronological workspace activity feed.
48. **`project_meetings`** — Scheduled WebRTC video rooms.
49. **`meeting_summaries`** — AI-generated decisions JSON and convertible action items JSON (`1:1` with `project_meetings`).
50. **`project_reports`** — Stored Daily, Weekly, Monthly & Performance AI reports.
51. **`project_health_snapshots`** — Periodic snapshots of `GREEN`/`YELLOW`/`RED` health status, `SPI`, `CPI`, and diagnostic reasons JSON.
52. **`project_notifications`** — Role-targeted time, budget, QA, risk, and milestone alerts.
53. **`project_approvals`** — Unified cross-entity approval ledger.
