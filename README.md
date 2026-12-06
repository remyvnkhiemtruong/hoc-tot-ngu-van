# Học tốt Ngữ Văn

Digital reading portfolio and academic writing platform for high school Literature (**THPT Vị Thanh**, Workflow V4 — KHKT 2026–2027), supporting 6-axis poetic analysis, immutable versioned submissions, manual AI/teacher feedback, rubric grading, and real-data progress analytics.

- **Repository:** https://github.com/remyvnkhiemtruong/hoc-tot-ngu-van
- **Production:** https://htnv.io.vn · https://htnv.vercel.app
- **Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, Vercel Functions, PostgreSQL (Neon)
- **Author:** Truong Minh Khiem (`RemyVN`)

---

## Academic Workflow

**V0 → V1 → AI / Teacher Feedback → V2 (Revision) → REF1 (Self-Reflection) → Official Teacher Rubric → FINAL**

1. **Assignment Setup:** Teacher creates a class, assigns students, selects an immutable text revision and rubric, and publishes the task.
2. **Pre-reading Prediction (V0):** Optional locked prediction with rationale and confidence level (ungraded).
3. **6-Axis Poetic Analysis & V1:** Students draft across 6 axes (with server-side autosave + IndexedDB offline recovery) and submit immutable **V1**, triggering an `ai_review_request`.
   - *6 Axes:* (1) Tình huống – Cốt truyện, (2) Nhân vật – Chi tiết nghệ thuật, (3) Người kể chuyện – Điểm nhìn, (4) Không gian – Thời gian nghệ thuật, (5) Ngôn ngữ – Giọng điệu – Biểu tượng, (6) Tổng hợp – Lập luận.
4. **Manual AI & Teacher Feedback:** The `ai` operator pastes ChatGPT feedback directly into the student's exact version (no paid API calls); teachers can review AI feedback and add anchored teacher feedback (`anchor_json`).
5. **Revision (V2) & Reflection (REF1):** Students submit revisions citing changes and sources, followed by an immutable 5-question **REF1** self-reflection.
6. **Official Rubric Grading:** Only teachers grade the official rubric after REF1; totals are computed server-side.

---

## Roles & Modules

| Role | Capabilities |
| --- | --- |
| `student` | Class tasks, V0 prediction, 6-axis editor with IndexedDB recovery, immutable V1/V2, anchored feedback, version diff, REF1, rubric & progress report |
| `ai` | Queue of submitted immutable versions, rubric & common-error context, manual ChatGPT feedback delivery (never sets official scores) |
| `teacher` | Prioritized Teacher Review Inbox, exact-workspace version review, feedback, rubric grading, assignment/rubric/text-revision management, real-data Class Analytics |
| `peer` | Assigned peer review (self-review blocked) |
| `researcher` | Pseudonymized, PII-free analytics on immutable versions and rubrics only |
| `admin` | Server-paginated user/class/audit management, single or bulk CSV/TSV/XLSX import (up to 300 rows with dry-run preview) |

---

## Architecture & API Highlights

- **Core Services:** `academic-core.js` (domain logic) and `academic-service.js` (workflow orchestration), kept within the 12 Vercel Functions limit via route rewrites (`/api/student/*`, `/api/teacher/*`).
- **Key Endpoints:** `/api/health`, `/api/auth/{login,me,logout,change-password}`, `/api/student/{overview,workspace}`, `/api/teacher/{overview,workspace,literature}`, `/api/academic/{snapshot,action}`, `/api/admin/{users,manage}`.
- **Database:** PostgreSQL on Neon with immutable `portfolio_versions`, `student_reflections` (UPDATE/DELETE blocked by trigger), `feedbacks` (`anchor_json`), `rubric_submissions`, and `audit_logs`.
- **Clean Seed:** `scripts/seed-khkt-2026-2027.sql` (class `11A1-KHKT`, 6×4 rubric, 4 tasks without passwords or fake submissions).

---

## Getting Started

### Environment Variables

- `DATABASE_URL` — Neon PostgreSQL connection string
- `JWT_SECRET` — Required in Production/Preview (minimum 32 characters; backend fails closed if missing)

### Local Development & Build

```bash
git clone https://github.com/remyvnkhiemtruong/hoc-tot-ngu-van.git
cd hoc-tot-ngu-van
npm install
npm run dev
```

```bash
# Runs regression/invariant tests, TypeScript, lint, and Vite build
npm run build
```

### Production Verification

```bash
npm run smoke:production
EXPECTED_GIT_SHA=<git-sha> REQUIRE_DEDICATED_JWT_SECRET=true npm run smoke:production
```

Release verification is automated via `.github/workflows/production-release.yml` using `scripts/wait-for-production.mjs` and `scripts/smoke-production.mjs`.

---

## Security & Production Principles

- HttpOnly cookie + JWT + RBAC (never store JWT in `localStorage`; no public registration).
- Immutable submitted versions and REF1; `localStorage` is never used as a database.
- Never commit secrets or baseline account passwords to the repository.

---

## License

Educational research and software project (KHKT 2026–2027) by Truong Minh Khiem (`RemyVN`).
