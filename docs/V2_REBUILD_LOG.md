# 🏗️ CroLingo v2 Rebuild & Architecture Log

> **Branch:** `v2` (Isolated from live `main` production)  
> **Target Horizon:** Levels 1–3 (`U1–60`, v2.0 MVP Cutover) → Level 4 (`U61–80`, Early B1) → Level 5 (`U81–100`, Solid B1) + Daily Refresh  
> **Master Blueprint:** [`implementation_plan.md`](file:///C:/Users/phili/.gemini/antigravity/brain/c629a829-2e9b-4e6a-a598-bb4f714604f3/implementation_plan.md)  
> **v2 Curriculum Specs:** [`3. CURRICULUM_STANDARDS_V2.md`](./3.%20CURRICULUM_STANDARDS_V2.md) • [`4. LESSON_PLANNING_GUIDE_V2.md`](./4.%20LESSON_PLANNING_GUIDE_V2.md) • [`V2_CUTOVER_RUNBOOK.md`](./V2_CUTOVER_RUNBOOK.md)

---

## Live Status Tracker

| Phase | Scope | Status | Commit(s) | Verification |
| :---: | :--- | :---: | :---: | :--- |
| **Phase 0** | Branch `v2`, Declarative YAML Exporter (`12 Worlds / 60 Units / 1,009 Challenges`), Zod Curriculum Schema, Offline Validator, `db/schema.v2.ts` | ✅ Complete | `07a0e1c` | `v2:validate` (`5,482` assets, `0` errors), `tsc --noEmit` (`0` errors) |
| **Phase 1A** | Retire dead tutorial baggage (`/shop`, Stripe, `react-admin`, unused `/api/*`, `react-use` — 34 files & 125 npm packages removed), Native React hooks (`lib/hooks/browser-hooks.tsx`), Passwordless QR Token Engine (`lib/v2/qr-tokens.ts`), XP-Calibrated Placement Mapper (`lib/v2/placement.ts`), YAML → Postgres Compiler (`scripts/v2/compile-curriculum.ts`, `DATABASE_URL_V2` safety-locked) | ✅ Complete | `613f744` | `tsc --noEmit` (`0` errors), `v2:validate` (`0` errors), Vitest (`29/29` files, `309/309` tests) |
| **Phase 1B** | Upgrade runtime stack to **Next.js `15.5.29` + React `19` + Clerk `v6` (`@clerk/nextjs@6`)**, migrate `middleware.ts` to `clerkMiddleware` (`229 kB → 85.7 kB`), migrate 12 server modules to `@clerk/nextjs/server` + `await auth()` / `await clerkClient()`, async Next.js 15 `params`/`searchParams` + `<Suspense>` on `/qr-login` | ✅ Complete | `6beb6de` | `next build` (`14/14` routes, `6.0s`, `0` Edge warnings), `tsc --noEmit` (`0` errors), Vitest (`29/29` files, `309/309` tests) |
| **Phase 2** | **4-Tier State-Machine Quiz Engine** (`features/quiz/quiz-machine.ts`, `listen-prompt.tsx`, `build-sentence-board.tsx`, `v2-quiz.tsx` supporting `SELECT`, `ASSIST`, `LISTEN`, `BUILD_SENTENCE`), **Dynamic Level-Tabbed `/learn`** (`world-navigator.tsx`, `learn/page.tsx`, `lib/v2/lesson-helpers.ts`), and **Passwordless Token QR Login** (`actions/v2/qr-auth.ts`, `/qr-login?token=clqr_...`) | ✅ Complete | `a72191c` | `next build` (`14/14` routes, `7.0s`), `tsc --noEmit` (`0` errors), Vitest (`31/31` files, `316/316` tests) |
| **Phase 3** | **Levels 1–3 Pedagogical Elevation (`CR-095`–`CR-098`)**: Unit 13 visual spatial contrast SVGs (`spatial_u/na/ispod/blizu.svg`), `95` curated W7–W12 sentences eliminating all complexity dips & restoring *Perfekt* / *Futur I* / *Kondicional I* / subordinate clauses (`jer/dok/kada/koji`), `198` morphological minimal-pair `ASSIST` upgrades (`51.8–65%` in W5–W12), `99` Tier 3 `LISTEN` & `88` Tier 5 `BUILD_SENTENCE` challenges, `756` Croatian neural `.mp3` clips (`hr-HR-GabrijelaNeural`), and offline `npm run v2:pedagogy` CI gate | ✅ Complete | `924c63f` | **Duolingo Alignment: `3.4 → 4.4 / 5.0`**, **0 complexity dips**, `v2:validate` (`5,329` assets, `0` errors), `tsc --noEmit` (`0` errors), Vitest (`31/31`, `316/316`), `next build` (`14/14` routes, `5.6s`) |
| **Phase 4** | **Passwordless Token QR Badges** (`actions/v2/qr-auth.ts`, upgraded `StudentBadgeModal` & `TeamQrSheetModal` — zero Clerk password resets), **Self-Service Learner Avatar Picker (`CR-088`)** (`updateLearnerAvatar`, `AvatarPickerModal`, clickable HUD mascot chip on `/learn`, `/leaderboard`, `/quests`, Clerk `img.clerk.com` remote pattern), and **v1 → v2 Migration & Dry-Run Engine** (`scripts/v2/migrate-v1-to-v2.ts` / `npm run v2:migrate`) | ✅ Complete | `7e8b49b` | `v2:migrate` dry-run (`21` learners, `11` pods, `27` memberships, `10` cheers, `0` orphans), `tsc --noEmit` (`0` errors), Vitest (`33/33`, `323/323`), `next build` (`14/14` routes, `7.5s`) |
| **Phase 5A** | **Full Runtime v2 Cutover Wiring**: `/lesson` & `/lesson/[lessonId]` wired to 4-tier `<V2Quiz />` (`features/quiz/lesson-quiz-client.tsx`), v2-aware `db/queries.ts` & `db/drizzle.ts` (`DATABASE_URL_V2` + `CROLINGO_SCHEMA_VERSION=v2`), 1-time `V2WelcomeBanner` on `/learn`, `drizzle.config.v2.ts` + 1-command `npm run v2:bootstrap`, and `docs/V2_CUTOVER_RUNBOOK.md` | ✅ Complete | `ca091dc` | `v2:validate` (`5,329` assets, `0` errors), `tsc --noEmit` (`0` errors), Vitest (`34/34`, `324/324`), `next build` (`14/14` routes, `8.0s`) |
| **Phase 5B** | **Isolated Staging Preview, 5-Lesson Arc, Standards Enforcement & `CR-100..102`**: Created isolated Neon `v2-dev` (`br-patient-art-b4ab647v`), injected L4 `SPIRAL_REVIEW` across all 60 Units (`300 Lessons / 1,249 Challenges`, `154 LISTEN`, `177 BUILD_SENTENCE`), upgraded all 60 L1s to 100% illustrated `SELECT` + L2–L5 images-OFF + hardened `v2:validate` (`6,141` assets, `0` errors), fixed `/sign-in` & `/sign-up`, `user_progress` race, option reshuffle, and top-center toast, and shipped `CR-100` (`/quests` Passport), `CR-101` (`/` How It Works modal), and `CR-102` (`/admin` Curriculum Map tab) to `https://twolingo-v2.onrender.com` | ✅ Staging Live | `799e366` | `v2:validate` (`6,141` assets, `0` errors), `v2:pedagogy` (`4.3/5.0`, `0` dips), `tsc --noEmit` (`0` errors), Vitest (`39/39`, `380/380`), `twolingo-v2.onrender.com` (`HTTP 200`) |

---

## Remaining Steps to Complete CroLingo v2 (Ranked in Logical Work Order)

### Part A — Required for CroLingo v2.0 Production Go-Live (Must Do Before Merging `v2` → `main`)

| Rank | Step | Why It Must Happen Here | Verification / Done Gate |
| :---: | :--- | :--- | :--- |
| **1** | **Complete Family Staging UAT on `https://twolingo-v2.onrender.com`** | Catch any final UI, audio, mobile/iPad, or auth edge cases on real family devices while production `2lingo.onrender.com` is untouched. Verify: `/` "How It Works" modal (`CR-101`), `/learn` + `/quests` Passport (`CR-100`), Avatar Picker (`CR-088`), `LISTEN` (W2+) & `BUILD_SENTENCE` (W4+) lessons, `/admin` Curriculum Map (`CR-102`), and Passwordless QR Badge scan (`/qr-login?token=clqr_...`). | All 6 UAT flows pass cleanly on desktop + phone/iPad with zero console/server errors. |
| **2** | **Upgrade GitHub Actions CI (`ci.yml`) & Playwright E2E Suite for v2** | `.github/workflows/ci.yml` still runs legacy v1 `npm run audit` (which asserts 4 lessons/unit and fails on v2's 5-lesson arc). Switch CI to `npm run v2:validate` + `npm run v2:pedagogy` + `tsc --noEmit` + `vitest run` + `next build`, and verify `npm run test:e2e` (Playwright) passes against Next.js 15 / v2 routes (`/`, `/sign-in`, `/learn`, `/quests`, `/admin`). | Green `ci.yml` locally & on branch `v2`; `0` Playwright failures. |
| **3** | **Reconcile `docs/REGISTRY.md` & `docs/CHANGELOG.md` for v2.0 Release** | Mark already-implemented v2 tickets **`CR-088`** (Avatar Picker) and **`CR-095`–`CR-098`** (U13 visuals, W7–W12 elevation, minimal pairs, `LISTEN`/`BUILD_SENTENCE`) as `✅ Verified` in `docs/REGISTRY.md`, confirm `BUG-047` status on `/admin`, and add the v2.0 release entry to `docs/CHANGELOG.md`. | `docs/REGISTRY.md` accurately reflects only truly open post-v2.0 items (`CR-099`). |
| **4** | **Retire Residual v1 Legacy Code & Unused Assets (Pre-Cutover Hygiene)** | Clean up remaining v1-only artifacts so `main` stays lean: legacy `app/lesson/quiz.tsx` (once `quiz-softlock.test.tsx` is migrated to `V2Quiz`), unused `world-navigator.tsx` (replaced by `CR-100`), legacy `scripts/seed-units-*.ts` (replaced by YAML compiler), and any unreferenced `.mp3` clips in `public/audio/hr/`. | `tsc --noEmit`, `vitest run`, `v2:validate`, and `next build` all exit `0`. |
| **5** | **Create Pre-Cutover Backups (`v1-legacy` Git Tag + Neon Snapshot)** | Non-negotiable `< 2 min` rollback safety net before touching live production. Create Neon point-in-time branch `v1-pre-cutover-backup` from `production` (retain 30 days) and tag `main` as `v1-legacy`. | `v1-pre-cutover-backup` visible in `neon branches list` and `v1-legacy` pushed to `origin`. |
| **6** | **Create Fresh `v2-prod` Neon Branch & Migrate Latest Live Learner Data** | Captures the very latest minute of Adriana, Vanessa, Valentina, Silvia, and all 21 learners' XP, streaks, hearts, avatars, pods, and cheers right before cutover. Run `npm run v2:bootstrap -- --reset-schema` pointing `DATABASE_URL_V2` at `v2-prod` (reading live `production` read-only). | `v2:bootstrap` passes with `12 Worlds / 60 Units / 300 Lessons / 1,249 Challenges`, `100%` latest XP, and `0` orphans. |
| **7** | **Atomic Production Cutover (`v2` → `main` & Render Env Flip)** | Merge `v2` into `main` (`git merge --no-ff v2`), push `origin main`, update Render `2lingo` (`srv-dbcb2qon74is73fv7uj0`) `DATABASE_URL` to `v2-prod` + set `CROLINGO_SCHEMA_VERSION=v2`, and verify live deploy on `https://2lingo.onrender.com`. | `2lingo.onrender.com` live (`HTTP 200`), leaderboard shows exact preserved XP/streaks, 1 live lesson completes cleanly. |
| **8** | **Post-Cutover Cleanup & Staging Teardown** | Confirm `daily-heart-refill.yml` cron runs cleanly against `v2-prod`, suspend/delete temporary `2lingo-v2` Render preview service (or keep as ongoing staging) and `v2-dev` Neon branch once `2lingo.onrender.com` is stable for 48 hours. | Production stable 48h+, `v1-pre-cutover-backup` retained 30 days. |

### Part B — Post-Cutover v2.1+ Roadmap (After v2.0 Is Live)

| Rank | Step | Scope & Value |
| :---: | :--- | :--- |
| **9** | **`CR-099`: Tier 4 `MATCH_PAIRS`, Tier 6 `CLOZE` & Half-Life Regression Daily Refresh** | Unlock the final 2 challenge tiers (`MATCH_PAIRS`, `CLOZE`) in `<V2Quiz />` and activate `user_lexeme_mastery` (`db/schema.v2.ts`) for personalized spaced-repetition spiral reviews & Daily Refresh. |
| **10** | **Level 4 Expansion (`Worlds 13–16`, Units `61–80`, Early B1)** | Author 4 new regional Croatian worlds in declarative YAML (`world-13..16.yaml`) with verbal aspect pairs & storytelling dialogues, validated automatically by `v2:validate` + `v2:pedagogy`. |
| **11** | **Level 5 Expansion (`Worlds 17–20`, Units `81–100`, Solid B1 Mastery)** | Complete the 100-unit Croatian mastery horizon with authentic conversations, idioms, and full Daily Refresh endgame. |

---

## Architectural Decision Log (ADR)

### ADR-001: Declarative Curriculum-as-Data (`curriculum/worlds/*.yaml`)
- **Decision:** Replace 9 ad-hoc TypeScript seed scripts with versioned YAML validated by Zod (`lib/v2/curriculum-schema.ts`).
- **Why:** Enables compile-time pedagogical & asset gating (`npm run v2:validate`) before any DB write, cleanly supports polymorphic 6-tier challenges (`SELECT`, `ASSIST`, `LISTEN`, `MATCH_PAIRS`, `BUILD_SENTENCE`, `CLOZE`), and guarantees zero seed-to-DB drift.

### ADR-002: Passwordless QR Login Tokens (`lib/v2/qr-tokens.ts` + `qr_login_tokens`)
- **Decision:** Retire `?u=...&p=...` QR codes that silently overwrote Clerk passwords when opening `StudentBadgeModal` or `TeamQrSheetModal`.
- **Why:** Viewing or printing a QR badge should never break a learner's typed password. v2 stores only a SHA-256 hash of an opaque badge token and exchanges it server-side for a one-time Clerk Sign-In Token.

### ADR-003: XP-Calibrated Pedagogical Placement on Cutover (`lib/v2/placement.ts`)
- **Decision:** Preserve 100% of every learner's XP (`points`), daily `streak`, `hearts`, mascot avatar, `role`, and Pods on cutover, while mapping their unlocked frontier to an XP-calibrated World checkpoint (`W1/U1`, `W2/U6`, `W3/U11`, `W5/U21`).
- **Why:** Allows active learners to experience the newly elevated active-recall (`LISTEN`, `BUILD_SENTENCE`) and minimal-pair curriculum without losing their XP or leaderboard rank.

### ADR-004: Zero-Deadweight Core Platform (Retiring Stripe, `/shop`, `react-admin`, `react-use`)
- **Decision:** Remove all unused paid-subscription scaffolding (`stripe`, `/shop`, `components/promo.tsx`, `actions/user-subscription.ts`), legacy `react-admin` CRUD routes, and `react-use` (replaced by ~80 lines of native React hooks in `lib/hooks/browser-hooks.tsx`).
- **Why:** CroLingo is 100% free & COPPA-compliant; removing dead packages cuts attack surface, speeds builds, and unblocks a clean React 19 + Next.js 15 upgrade.

### ADR-005: Modern Runtime Stack (Next.js 15 + React 19 + Clerk v6)
- **Decision:** Upgrade from Next.js `14.1.1` / React `18` / Clerk `v4` to Next.js `15.5.29` / React `19` / Clerk `v6` (`clerkMiddleware`, `@clerk/nextjs/server`, async `auth()` & `clerkClient()`, async `params`/`searchParams`).
- **Why:** Eliminates all Edge Runtime warnings, cuts Middleware bundle size by 62% (`229 kB → 85.7 kB`), reduces npm audit vulnerabilities from `55 → 26`, and unlocks native Clerk `signInTokens` for passwordless QR badges.

### ADR-006: Pure `useReducer` State-Machine Quiz Engine & Level-Tabbed `/learn`
- **Decision:** Model lesson execution as an explicit finite state machine (`IDLE → SUBMITTING → FEEDBACK_CORRECT | FEEDBACK_WRONG → COMPLETED`) in `features/quiz/quiz-machine.ts` with pure Croatian sentence graders (`LISTEN` + `BUILD_SENTENCE`), and scope `/learn` to 1 Level (~20 units) per tab derived dynamically from `ALL_STAGES`.
- **Why:** Eliminates async stale-response soft-locks (`BUG-049`) by construction, enables active listening & sentence production without English crutches, removes hardcoded `lesson.order === 4` / `unit.order === 21/41` checks, and cuts mobile/iPad `/learn` DOM size by 67–80% as the curriculum scales to 100 units.

### ADR-007: Offline YAML Pedagogical Gating & Neural Audio Pipeline (`v2:pedagogy` + `v2:validate`)
- **Decision:** Couple declarative YAML elevation (`scripts/v2/elevate-curriculum-v2.ts`) with zero-credential offline auditing (`npm run v2:pedagogy` + `npm run v2:validate`) and concurrent Edge TTS synthesis (`scripts/v2/generate-v2-audio.py` using `hr-HR-GabrijelaNeural`).
- **Why:** Allows curriculum authors to verify monotonic complexity (`AvgW`), morphological minimal-pair rigor (`>= 35%`), tense spirals (*Perfekt* / *Futur I* / *Kondicional I* / subordinate clauses), 4-tier mechanic diversity (`SELECT` / `ASSIST` / `LISTEN` / `BUILD_SENTENCE`), and 100% `.svg`/`.mp3` asset integrity locally in seconds before ever touching a database.

### ADR-008: Passwordless Admin QR Issuance, Child-Safe Avatar Allowlisting & Read-Only Migration Audits
- **Decision:** Wire `StudentBadgeModal` and `TeamQrSheetModal` directly to `issueStudentQrTokenBadge` / `issueTeamQrTokenBadges` (storing only SHA-256 token hashes with optional revocation), strictly allowlist the 6 local Croatian mascot PNGs in `updateLearnerAvatar` (`CR-088`), configure `img.clerk.com` / `images.clerk.dev` in `next.config.mjs`, and default `npm run v2:migrate` to a 100% read-only dry-run audit before safety-locked `--execute` migration to `DATABASE_URL_V2`.
- **Why:** Eliminates accidental learner password resets when parents/teachers print QR badges, guarantees child-safe profile customization with zero arbitrary URL injection, prevents runtime `<Image>` errors for existing Clerk-hosted avatars, and proves lossless migration integrity across all 21 live learners before cutover.

### ADR-009: Dual-Compatible Runtime Adapter & 1-Command Isolated Bootstrap (`v2:bootstrap`)
- **Decision:** Wire `/lesson` and `/lesson/[lessonId]` directly to `<V2Quiz />` via `features/quiz/lesson-quiz-client.tsx`, align `db/schema.v2.ts` with `units.courseId` + `challenges.question`, make `db/queries.ts` & `db/drizzle.ts` honor `DATABASE_URL_V2` / `CROLINGO_SCHEMA_VERSION=v2`, and wrap the full staging/cutover pipeline in `npm run v2:bootstrap`.
- **Why:** Guarantees zero runtime schema mismatches on cutover, lets staging preview run natively against Neon `v2-dev` while keeping live v1 (`main`) 100% untouched, and makes atomic go-live + <2-minute rollback repeatable and auditable.
