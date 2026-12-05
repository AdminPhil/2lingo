# 📜 2lingo Living Changelog

All notable changes, pedagogical updates, curriculum expansions, and infrastructure upgrades are documented here.

---

## [2026-12-05] - Mute Answer Cards on `LISTEN` Challenges & Match Snail/Listen Button Sizing (BUG-050, BUG-051)
### Fixed
- **Tier 3 `LISTEN` Audio Giveaway Fix (`BUG-050`, `app/lesson/card.tsx`, `app/lesson/challenge.tsx`, `features/quiz/v2-quiz.tsx`):** Added `muteAudio?: boolean` prop passed as `muteAudio={challenge.type === "LISTEN"}` so clicking answer cards during listening comprehension neither plays option `.mp3` clips nor falls back to browser TTS (`speakText`), and hides per-card speaker buttons (`ef2c482`). Added regression assertion in `tests/component/v2-quiz-engine.test.tsx`.
- **Listen & Snail Button Parity (`BUG-051`, `features/quiz/listen-prompt.tsx`):** Standardized both the primary Listen button and slow-speed Snail button to matching `h-16 w-16 rounded-2xl border-2 border-b-4` dimensions with balanced icon sizing (`ef2c482`).

---

## [2026-11-19] - Pedagogical Scaling & Duolingo-Standard Curriculum Audit (CR-094)
### Added
- **Read-Only Pedagogical Telemetry Engine (`lib/pedagogy-metrics.ts`, `scripts/audit-pedagogy-metrics.ts`, `package.json`):** Implemented a strictly `SELECT`-only 4-pillar curriculum analytics script (`npm run audit:pedagogy`, supporting `--format=markdown|json|csv-worlds|csv-units` and `--out=<path>`) evaluating all 12 Worlds / 60 Units / 240 Lessons / 1,009 Challenges / 4,036 Options and anonymized `challenge_progress` / `challenge_mistakes` telemetry across lexical density, spaced-repetition spiral retention, distractor hardness & minimal-pair rates, Unicode diacritic-safe Croatian grammar/CEFR progression (`č, ć, š, ž, đ`), Duolingo 6-tier mechanic ladder coverage, and 1–5 Duolingo Alignment Rubric scoring.
- **Unit Test Suite (`tests/unit/pedagogy-metrics.test.ts`):** Added 15 Vitest unit tests verifying Croatian stemming/tokenization (including palatalizations `otok/otoci`, `knjiga/knjizi`), diacritic-safe `Futur I` / reflexive `se` / `Perfekt` / `Conditional` / `Imperative` / 7-case (`Acc/Loc/Gen/Inst/Dat/Voc`) / subordinate clause classification with false-positive regression guards (`kreće`, `Gdje su mi cipele`, `Nikola Tesla je...`, `Hrvatska zastava`, `Puna baterija`, `o vitezu`, `na stijenama`), true within-world vs. cross-world spiral metrics, empty-DB safety, and CSV/Markdown formatters.
- **Audit Report, Interactive 60-Unit Scaling Dashboard & Remediation Roadmap (`docs/REGISTRY.md`):** Scored the curriculum at **3.4 / 5.0 Duolingo Alignment**, quantifying the Worlds 7–8 complexity dip (`3.09w → 2.19w`), `0%` minimal-pair collapse in Worlds 6 & 10–12, post-introduction tense abandonment (`0` *Futur I* in W9–W12, `0` Conditional course-wide), `0%` active-production mechanic ceiling, and the Unit 13 spatial preposition friction wall (`40.5%` empirical error rate); queued follow-up roadmap tickets **CR-095 through CR-099**.

---

## [2026-11-19] - Fix Quiz `NEXT` Button Disabled / Unselectable Answers Soft-Lock (BUG-049)
### Fixed
- **In-Flight Submission Deduplication & Stale-Response Guard (`app/lesson/quiz.tsx`):** Replaced React 18 `useTransition` (which does not hold `pending === true` across async `.then()` Server Actions) with explicit `isSubmitting` state + synchronous `isSubmittingRef` lock and `activeChallengeIdRef` check so duplicate clicks/Enter presses cannot fire overlapping `upsertChallengeProgress` / `reduceHearts` calls or overwrite a subsequent challenge's `status` with `"correct"`.
- **Unblocked `NEXT` / `RETRY` & Keyboard Guard (`app/lesson/quiz.tsx`, `app/lesson/footer.tsx`, `tests/component/quiz-softlock.test.tsx`):** Evaluated `status === "correct"` and `status === "wrong"` before `if (!selectedOption) return;` in `onContinue()`, changed `<Footer>` to `disabled={isSubmitting || (status === "none" && !selectedOption)}`, guarded `useKey("Enter")` when `disabled` is `true`, and added Vitest regression test `tests/component/quiz-softlock.test.tsx`.

---

## [2026-11-17] - World 12 (Velebit, Paklenica & Gacka, Units 56–60) & QA Hardening (CR-093)
### Added
- **World 12 Curriculum & Theme (`lib/theme-registry.ts`, `scripts/seed-units-56-60.ts`):** Registered World 12 (`id: "velebit-paklenica-gacka"`, `stage: 12`, `unitRange: [56, 60]`, `solidBg: "bg-stone-800"`, `gradient: "from-stone-900 via-emerald-900 to-sky-900"`, `accentEmoji: "🏔️"`) with scenery cases `56`–`60`, and additively seeded Units 56–60 (20 lessons, 80 challenges, 320 options, 100% net-new targets across all 4 lessons) while preserving Units 1–55 and all active learner progress.
- **World 12 Visual & Audio Assets (`scripts/generate-world12-svgs.ts`, `scripts/generate-world12-audio.py`):** Generated 20 unique 36×36 vector SVGs (`vrh.svg`, `degenija.svg`, `greben.svg`, `bura.svg`, `penjac.svg`, `uze.svg`, `spilja.svg`, `bukva.svg`, `medvjedic.svg`, `utociste.svg`, `ris.svg`, `sova.svg`, `vrilo.svg`, `pastrva.svg`, `potok.svg`, `mostic.svg`, `koliba.svg`, `krumpir.svg`, `skripavac.svg`, `vuna.svg`) and synthesized 100 net-new Croatian neural TTS `.mp3` files (`hr-HR-GabrijelaNeural`) in `public/audio/hr/`.
- **Seed-to-DB Drift & Scenery QA Guards (`scripts/audit-curriculum-rules.ts`, `tests/unit/theme-registry.test.ts`):** Added Check 2e verifying 1-to-1 parity between modern seed scripts (`seed-units-46-50.ts`, `seed-units-51-55.ts`, `seed-units-56-60.ts`) and live Neon DB rows, upgraded `runOfflineSeedAssetAudit()` with cross-seed target uniqueness checks for zero-secret CI, and added `getUnitScenery` coverage tests across `ALL_STAGES`.

---

## [2026-11-17] - Zero-Secret GitHub Actions Hardening & Runner Cleanup (BUG-048)
### Fixed
- **Zero-Secret CI Build & Offline Static Curriculum Audit (`db/drizzle.ts`, `scripts/audit-curriculum-rules.ts`, `.github/workflows/ci.yml`):** Added safe placeholder fallback in `db/drizzle.ts` so `next build` succeeds without production DB secrets in GitHub; added Offline Static Seed & Asset Audit mode to `scripts/audit-curriculum-rules.ts` (verifying 4,442 `.svg`/`.mp3` asset references across 9 seed scripts when `DATABASE_URL` is absent while preserving full live Neon DB audit locally); and wired safe build/E2E fallbacks in `ci.yml`.
- **Playwright Smoke Test & Overnight Cron Hardening (`e2e/smoke.spec.ts`, `.github/workflows/daily-heart-refill.yml`):** Updated `R4-SMOKE-07` to match current M3 `Already have an account?` pill classes (`rounded-full`), skipped `<ClerkLoaded>`-only gates when running with offline dummy Clerk keys, and added a clean skip guard to `daily-heart-refill.yml` when `DATABASE_URL` is not configured in GitHub Secrets.
- **GitHub Runner & Node 24 Action Warnings (`.github/workflows/ci.yml`, `.github/workflows/daily-heart-refill.yml`):** Pinned `runs-on: ubuntu-24.04`, set `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true`, and added `if-no-files-found: ignore` on `actions/upload-artifact@v4`.

---

## [2026-11-17] - World 11 (Varaždin & Međimurje, Units 51–55) & QA Hardening (CR-092)
### Added
- **World 11 Curriculum & Theme (`lib/theme-registry.ts`, `scripts/seed-units-51-55.ts`):** Registered World 11 (`id: "varazdin-medjimurje"`, `stage: 11`, `unitRange: [51, 55]`, `solidBg: "bg-indigo-800"`, `accentEmoji: "🎻"`) with scenery cases `51`–`55`, and additively seeded Units 51–55 (20 lessons, 80 challenges, 320 options, 100% net-new targets across all 4 lessons) while preserving Units 1–50 and all active learner progress.
- **World 11 Visual & Audio Assets (`scripts/generate-world11-svgs.ts`, `scripts/generate-world11-audio.py`):** Generated 20 unique 36×36 vector SVGs (`violina.svg`, `klavir.svg`, `nota.svg`, `orkestar.svg`, `pozornica.svg`, `glumac.svg`, `kisobran.svg`, `sesir.svg`, `andeo.svg`, `bedem.svg`, `toranj.svg`, `grb.svg`, `labud.svg`, `vrba.svg`, `splav.svg`, `obala.svg`, `vinograd.svg`, `grozde.svg`, `cipka.svg`, `tambura.svg`) and synthesized 100 net-new Croatian neural TTS `.mp3` files (`hr-HR-GabrijelaNeural`) in `public/audio/hr/`.
- **All-Lessons Cross-Unit Uniqueness & Intra-Challenge QA Guards (`scripts/audit-curriculum-rules.ts`, `tests/integration/curriculum-integrity-all-units.test.ts`):** Upgraded Check 2c so all `correct = true` options across Lessons 1–4 in Units `>= 46` must be net-new against earlier units, and added Check 2d + Vitest assertions enforcing `>= 2` options, single `correct = true` option, and `0` duplicate option texts within every challenge across all 55 units.

---

## [2026-11-17] - World 10 Vocabulary Uniqueness & Cross-Unit Audit Guard (CR-091)
### Changed
- **Net-New World 10 Lesson 1 Vocabulary (`scripts/seed-units-46-50.ts`, `scripts/generate-world10-svgs.ts`, `scripts/generate-world10-audio.py`):** Replaced `Brod` (previously in U8 L2) in Unit 46 Lesson 1 with **`Katamaran`** (*Catamaran*) and `Maska` (previously in U25 L1) in Unit 50 Lesson 1 with **`Kostim`** (*Costume*), including bespoke `katamaran.svg` / `kostim.svg` assets and `hr-HR-GabrijelaNeural` audio (`katamaran.mp3` / `kostim.mp3`), and re-seeded Units 46–50 in Neon DB.
- **Cross-Unit Target Word Uniqueness Guard (`scripts/audit-curriculum-rules.ts`):** Added Check 2c verifying that Lesson 1 target words in Units `>= 46` have never appeared as a `correct = true` answer in any earlier unit.

---

## [2026-11-17] - World 10 (Kvarner & Rijeka, Units 46–50) & QA Hardening (CR-090)
### Added
- **World 10 Curriculum & Theme (`lib/theme-registry.ts`, `scripts/seed-units-46-50.ts`):** Registered World 10 (`id: "kvarner-rijeka"`, `stage: 10`, `unitRange: [46, 50]`, `solidBg: "bg-teal-700"`, `accentEmoji: "⚓"`) with scenery cases `46`–`50`, and additively seeded Units 46–50 (20 lessons, 80 challenges, 320 options) while preserving Units 1–45 and all active learner progress.
- **World 10 Visual & Audio Assets (`scripts/generate-world10-svgs.ts`, `scripts/generate-world10-audio.py`):** Generated 20 unique 36×36 vector SVGs in `public/` and synthesized 95 new Croatian neural TTS `.mp3` files (`hr-HR-GabrijelaNeural`, 100 total in `AUDIO_MAP`) in `public/audio/hr/`.
- **QA Gate Hardening (`scripts/audit-curriculum-rules.ts`, `tests/integration/curriculum-integrity-all-units.test.ts`, `tests/unit/theme-registry.test.ts`, `tests/adversarial/m1-stress.test.ts`):** Added disk asset existence & non-empty (`> 0` bytes) checks for all referenced `audio_src`/`image_src` paths, enforced 4-lesson structural completeness across all units, generalized integration & `ALL_STAGES` theme-registry tests to scale dynamically across all 50 units, and updated adversarial out-of-bounds unit checks to use dynamic `maxUnit + 1`.

---

## [2026-11-12] - Remove Outer Background Container on Landing Auth Actions (CR-089)
### Changed
- **Landing Hero Auth Stack (`components/onboarding/m3-role-hero.tsx`):** Removed the outer white card wrapper (`bg-white p-5 sm:p-6 rounded-[28px] border border-slate-200 shadow-sm`) around the "Already have an account? Log in" button, "Start Learning (Free)" CTA, team code toggle, and COPPA compliance footer so the controls sit cleanly on the page background.

---

## [2026-11-12] - Teacher Setup Modal Polish, 50-Student Parity & Scroll-Lock Fix (CR-087)
### Changed
- **Modal Corner & Border Polish (`components/admin/teacher-setup-wizard-modal.tsx`):** Updated `DialogContent` to `border-0 rounded-3xl sm:rounded-3xl overflow-hidden shadow-2xl [&>button]:text-white [&>button]:hover:text-white/90`, removed `rounded-t-3xl` from the gradient header with `shrink-0`, and moved `overflow-y-auto flex-1` to the inner body wrapper so rounded corners clip cleanly without white corner artifacts or outer borders.
- **50-Student Classroom Capacity Parity (`components/admin/teacher-setup-wizard-modal.tsx`, `lib/classroom-roster.ts`, `tests/unit/classroom-roster.test.ts`):** Raised `MAX_CLASSROOM_STUDENTS` and `parseBulkClassroomRoster` default `maxStudents` from `35` to `50` to match `MAX_CLASSROOM_POD_MEMBERS = 50` in `actions/child-account.ts`, and updated Step 1 (`21–50 students • Full Elementary Class`), Step 2 copy, and unit tests accordingly.
- **Post-Setup `/admin` Scroll-Lock Fix (`components/admin/teacher-setup-wizard-modal.tsx`):** Deferred `router.refresh()` by 150ms after `onOpenChange(false)` on the Finish action and added a defensive `!isOpen` `useEffect` that clears `document.body.style.overflow`, `document.body.style.pointerEvents`, and `data-scroll-locked` so `/admin` remains scrollable after completing classroom setup.

---

## [2026-11-12] - Super-Admin Global Pod Visibility on Leaderboard (CR-086)

### Changed & Verified
- **[CR-086] ✅ IMPLEMENTED & VERIFIED - Super-Admin `getUserPods()` Parity (`db/queries.ts`):**
  - Updated `getUserPods()` in `db/queries.ts` to check `await isSuperAdmin()`. Super-administrators now receive all configured `pods` (ordered by `pods.id`) with member counts so they can inspect any pod and its leaderboard via `/leaderboard` `PodSwitcher` even without a `pod_members` row.
  - Non-super-admin users remain scoped strictly to their `pod_members` memberships.
  - **Verification:** `cmd /c npx tsc --noEmit` (0 errors).

## [2026-11-12] - CroLingo CI Quality Gate Remediation (BUG-046)

### Fixed & Verified
- **[BUG-046] ✅ RESOLVED - CI Quality Gate Workflow (`ci.yml`, `curriculum-integrity-all-units.test.ts`, `e2e/smoke.spec.ts`):**
  - Added `DATABASE_URL: ${{ secrets.DATABASE_URL }}` to the Vitest step in `.github/workflows/ci.yml`.
  - Guarded `tests/integration/curriculum-integrity-all-units.test.ts` with `describe.skipIf(!process.env.DATABASE_URL)` and moved `neon()` initialization inside `beforeAll`.
  - Updated obsolete October 2026 landing page selectors in `e2e/smoke.spec.ts` (`R4-SMOKE-01`, `R4-SMOKE-02`, `R4-SMOKE-03`) to match the `CR-084`/`CR-085` landing page.
  - **Verification:** `tsc --noEmit` (0 errors), `npm run lint` (0 errors), `vitest run tests/integration/curriculum-integrity-all-units.test.ts` (6/6 passed).

## [2026-11-12] - Landing Page Hero Frame, Caption & Section Heading Cleanup (CR-085)

### Changed & Verified
- **[CR-085] ✅ IMPLEMENTED & VERIFIED - Landing Page Visual Cleanup (`app/(marketing)/page.tsx`):**
  - Removed the tinted gradient/grey bordered container and ambient blur layers behind Paško (`pasko-hero.jpg`) so the artwork blends cleanly onto the white page.
  - Replaced the bordered pill box around `"Paško kaže: Idemo učiti hrvatski!"` with clean borderless caption text.
  - Converted `"Why Families & Heritage Schools Love CroLingo"` from a pill-styled `<span>` into a clean typographic `<h2>` section heading.
  - **Verification:** `cmd /c npx tsc --noEmit` (0 errors).

## [2026-11-12] - Landing Page Material 3 Action Parity & Parent/Teacher Setup Modal (CR-084)

### Changed & Verified
- **[CR-084] ✅ IMPLEMENTED & VERIFIED - Landing Page UX Redesign (`components/onboarding/m3-role-hero.tsx`, `app/(marketing)/page.tsx`):**
  - **Returning-First CTA Hierarchy:** Moved `Already have an account? Log in` above `Start Learning (Free)` so daily returning learners, parents, and teachers reach sign-in first.
  - **Google Material 3 Button Parity (`h-12` / `48px`):** Replaced the non-standard Tailwind `h-13` class (which caused `Start Learning (Free)` to collapse to `height: auto`) with unified `h-12 px-6 rounded-full` across all primary, secondary, modal, and signed-in CTAs.
  - **Clean White Parent & Teacher Cards + Exitable Setup Modal:** Removed the grey `#EEF2F8` role bar and replaced it with clean white `I'm a Parent` and `I'm a Teacher` cards under `"Setting up for a family or classroom?"`. Clicking either card opens an accessible Radix `Dialog` (`Family Setup` / `Classroom Setup`) with `✕`, `Escape`, backdrop click, and `← Back to Main Page` exit controls, while solo learners go straight into `Start Learning (Free)`.
  - **Curriculum Copy Sync:** Updated marketing footer copy in `app/(marketing)/page.tsx` from `"25 Units across 5 Worlds"` to `"45 Units across 9 Worlds"`.
  - **Verification:** `cmd /c npx tsc --noEmit` (0 errors).

## [2026-11-12] - Curriculum Audit Sibling Defects Remediation (BUG-045)

### Fixed & Verified
- **[BUG-045] ✅ RESOLVED - Unit 13 L3 Wrong Answer & Scope Mismatch, Unit 28 L2 Duplicate Option, and Unit 45 L4 Audio Slug Typo:**
  - **Unit 13, Lesson 3 (`id: 224`, `226`):** Updated Challenge `224` prompt to `"Under the table"` and flipped `Ispod stola` to `correct: true` (`Na stolu` to `false`) in Neon DB, `scripts/seed.ts`, and `scripts/refine-units-11-15.ts`; updated Challenge `226` prompt to `"In the room"` to match `U sobi`; and fixed stale `/audio/hr/u_sobi.mp3` reference for `"U mojoj sobi"` in `scripts/refine-units-11-15.ts`.
  - **Unit 28, Lesson 2 (`id: 484`):** Replaced duplicate distractor `"Kuća"` with `"Škola"` (`/audio/hr/skola.mp3`) in Neon DB and `scripts/seed-units-26-30.ts`.
  - **Unit 45, Lesson 4 (`id: 766`, `769`):** Renamed `public/audio/hr/vitezovi_ponosno_jazu.mp3` to `public/audio/hr/vitezovi_ponosno_jasu.mp3` and updated Neon DB, `scripts/seed-units-41-45.ts`, and `scripts/generate-world9-audio.py`.
  - **Verification:** `tsc --noEmit` (0 errors), `audit-curriculum-rules.ts` (0 violations), and DB integrity check (0 bad correct counts, 0 duplicate option texts, 0 audio slug mismatches).

## [2026-11-12] - Unit 13 Lesson 3 Challenge 2 Prompt & Validation Fix (BUG-044)

### Fixed & Verified
- **[BUG-044] ✅ RESOLVED - Mismatched Answer Options & Incorrect Validation for "The book is on the table":**
  - **Root Cause:** `scripts/refine-units-11-15.ts` (`setCoordOptions(13, 3, 2, ...)`) overwrote Unit 13 Lesson 3 Challenge 2 (`id: 225`) options with four prepositional location phrases (`Ispod kreveta`, `Ispod stola`, `Na stolu`, `U mojoj sobi`) and marked `Ispod kreveta` as `correct: true` instead of `Na stolu`, without updating `challenges.question` (`"The book is on the table"`) from `scripts/seed.ts`.
  - **Fix Applied:**
    - Updated `challenges.id = 225` in Neon DB and `scripts/seed.ts` to `question: '"On the table"'` so the prompt aligns with the prepositional phrase options and audio (`/audio/hr/na_stolu.mp3`).
    - Updated `challenge_options` for `challenge_id = 225` in Neon DB and `scripts/refine-units-11-15.ts` so `Na stolu` is `correct: true`, `Ispod kreveta` is `correct: false`, and `"U mojoj sobi"` maps to `/audio/hr/u_mojoj_sobi.mp3`.
  - **Verification:** `cmd /c npx tsc --noEmit` (0 errors) and `cmd /c npx tsx scripts/audit-curriculum-rules.ts` (0 violations across 45 units, 180 lessons, 769 challenges, 3,076 options).

---

## [2026-11-10] - Level 3 Launch: World 9 (Sinjska Alka & Cetina Valley — Units 41–45) (CR-083)

### Added & Verified
- **[CR-083] ✅ IMPLEMENTED & VERIFIED - Level 3 Launch & World 9 (Sinjska Alka & Cetina Valley — Units 41–45) & Reflexive Verbs:**
  - **Level 3 Gateway (*Veliki Pustolov*):** Launched Level 3 of the CroLingo curriculum, taking learners beyond elementary concepts into authentic inland heritage, knightly traditions, and advanced communicative constructs across 5 new units (20 lessons, 80 challenges, 320 options):
    - **Unit 41:** *Sinjski vitezovi i konji* (The Knights & Noble Steeds — Horse, Saddle, Track, Rider, and reflexive motion/preparation: *Konj se kreće brzo, Jahač se priprema*).
    - **Unit 42:** *Alka i koplje* (The Tournament & Ring Target — Ring target, Lance, Target, Direct hit, and reflexive competition/aiming: *Vitezovi se natječu, Vitez se usmjerava na metu, Pogodak u sridu!*).
    - **Unit 43:** *Kanjon rijeke Cetine* (The Emerald Canyon & River — Canyon, Waterfall, Cliff, Raft/Boat, and reflexive descent/admiration: *Čamac se spušta niz rijeku, Divimo se smaragdnoj rijeci*).
    - **Unit 44:** *Stari mlin i kruh ispod peke* (Traditional Hearth & Watermill — Watermill, Baking dome, Flour, Fire, and reflexive rotation/warmth: *Mlinski kotač se okreće, Grijemo se uz vatru*).
    - **Unit 45:** *Slavlje slavodobitnika* (The Champion's Celebration Capstone — Victory, Medal, Celebration, Pride, and reflexive rejoicing/pride: *Svi se raduju pobjedi, Ponosimo se našim vitezovima, Čestitamo, završili ste deveti svijet!*).
  - **Bespoke Vector Graphics (40 SVGs):** Authored 20 bespoke Croatian vector SVGs and 20 English-aliased assets in `public/` matching the CroLingo design system (`konj.svg`, `sedlo.svg`, `staza.svg`, `jahac.svg`, `alka.svg`, `koplje.svg`, `meta.svg`, `pogodak.svg`, `kanjon.svg`, `slap.svg`, `stijena.svg`, `camac.svg`, `mlin.svg`, `peka.svg`, `brasno.svg`, `vatra.svg`, `pobjeda.svg`, `medalja.svg`, `slavlje.svg`, `ponos.svg`).
  - **Neural Speech Synthesis (160 Audio Files):** Generated 160 neural audio clips via `scripts/generate-world9-audio.py` (`hr-HR-GabrijelaNeural`) with exact 1:1 audio-text parity across all single words and reflexive phrases.
  - **Theming & Learning Path Scenery:** Registered World 9 theme in `lib/theme-registry.ts` with deep crimson, noble gold, and river teal styling (`solidBg: "bg-rose-900"`, `nodeActiveBg: "bg-red-700"`), and enriched units 41–45 with decorative landmark scenery (`left` / `right`).
  - **Level 3 Celebratory Gateway:** Upgraded `app/(main)/learn/level-milestone-gateway.tsx` and `app/(main)/learn/page.tsx` to display the celebratory transition banner at Unit 41 ("Dobrodošli u Level 3: Veliki Pustolov • CEFR B1 Razina").
  - **Fast-Travel World Navigator Update:** Added World 9 (Alka 🏇) to `app/(main)/learn/world-navigator.tsx` with `Novo` badge, dynamic scroll jump, and updated counter ("9 Svjetova • 45 Jedinica").
  - **Pre-Flight Invariants & Quality Gates:**
    - `audit-curriculum-rules.ts`: 0 violations across 45 units, 180 lessons, 769 challenges, and 3,076 options.
    - `tsc --noEmit`: 0 errors.
    - `vitest run`: 25/25 suites passed (279/279 tests).
    - Learner accounts (Adriana 6,870 XP, Valentina 1,910 XP, Vanessa 1,760 XP, Silvia 1,325 XP) 100% preserved.

---

## [2026-11-10] - Mobile Sign Out & Switch Profile Resolution (BUG-043)

### Fixed & Hardened
- **[BUG-043] ✅ RESOLVED - Mobile Sign Out & Switch Profile Inactive in Navigation Drawer:**
  - **Z-Index Layering & Dialog Elevation (`z-[150]`):** Elevated `DialogOverlay` and `DialogContent` in `components/ui/dialog.tsx` from `z-50` to **`z-[150]`**, ensuring that all application modals (including `ProfileSwitcherModal`, `HeartsModal`, and `PracticeModal`) layer cleanly above the mobile navigation drawer (`z-[100]`).
  - **Dedicated Mobile `<SignOutButton />`:** Authored `components/sign-out-button.tsx` integrating Clerk's `useClerk().signOut()` with an explicit `LogOut` icon and label, offering a direct 1-tap sign-out action alongside the avatar.
  - **Controlled Mobile Drawer & Auto-Dismissal:** Converted `components/mobile-sidebar.tsx` to a controlled component, propagating `onAction={() => setOpen(false)}` down to `Sidebar`, `SwitchProfileButton`, `SignOutButton`, and navigation links to automatically dismiss the drawer when actions or page jumps occur.
  - **Clerk Popover Layering:** Configured Clerk's `<UserButton />` appearance tokens (`userButtonPopoverCard: "z-[150] shadow-xl"`, `userButtonPopoverRoot: "z-[150]"`) to prevent popover clipping behind drawer elements.
  - **Automated Regression Testing:** Authored `tests/component/mobile-sidebar-actions.test.tsx` (7 tests) validating mobile drawer trigger accessibility, sign out execution, profile switcher dispatch, and drawer dismissal callbacks.
  - **Pre-Flight Invariants:**
    - `tsc --noEmit`: 0 errors.
    - `audit-curriculum-rules.ts`: 0 violations across 40 units and 2,756 options.
    - `vitest run`: 25/25 suites passed (278/278 tests).
    - Core learner progress (Adriana 6,870 XP, Valentina 1,910 XP, Vanessa 1,760 XP, Silvia 1,325 XP) completely preserved.

---

## [2026-11-10] - Overnight Heart Top-Up Resilience & Neon Cold-Start Protection (BUG-042)

### Fixed & Hardened
- **[BUG-042] ✅ RESOLVED - Scheduled Workflow Failure in Overnight Heart Top-Up (`daily-heart-refill.yml`):**
  - **Neon Serverless Cold-Start Pre-Flight Warmup:** Added resilient connection warmup (`await sql\`SELECT 1 as ping;\``) in `scripts/daily-heart-refill.ts` to awaken suspended Neon Postgres compute instances during off-peak scheduled runs (06:00 UTC) prior to evaluating learner data.
  - **Exponential Backoff Retries (`withRetry`):** Wrapped all database interactions in an exponential backoff loop (3 attempts, backoff up to 7.5s) to gracefully absorb transient network latency or compute spin-up delays without failing the job.
  - **Atomic Batched Updates:** Replaced 17 sequential HTTP network roundtrips with two atomic batched updates using Drizzle's `inArray(schema.userProgress.userId, ids)`, reducing execution duration from ~150s to **0.23 seconds**.
  - **Environment Variable Sanitization:** Automatically trims and strips surrounding quotes from `DATABASE_URL` to prevent malformed connection string errors in CI environments.
  - **Workflow Hardening:** Added `timeout-minutes: 5` and concurrency control (`daily-heart-refill`) to `.github/workflows/daily-heart-refill.yml`.
  - **Pre-Flight Invariants:**
    - `tsc --noEmit`: 0 errors.
    - `audit-curriculum-rules.ts`: 0 violations across 40 units and 2,756 options.
    - `vitest run`: 24/24 suites passed (271/271 tests).
    - Core learner progress (Adriana 6,870 XP, Valentina 1,910 XP, Vanessa 1,760 XP, Silvia 1,325 XP) completely preserved.

---

## [2026-11-04] - World 8: Nikola Tesla & The Starry Night Sky (Units 36–40) & Futur I Capstone (CR-082)

### Added & Verified
- **[CR-082] ✅ IMPLEMENTED & VERIFIED - Level 2 & World 8 (Nikola Tesla & The Starry Night Sky — Units 36–40) & Futur I Capstone:**
  - **Level 2 Capstone Curriculum Expansion (Units 36–40):** Added 5 comprehensive units (20 lessons, 80 challenges, 320 options) concluding Level 2 (*Mali Istraživač*) with the Croatian Future Tense (*Futur I*):
    - **Unit 36:** *Nikola Tesla i svjetlost* (The Spark of Invention — Smiljan, Light, Spark, Electricity, Invention, Shining, Turning on, Tesla creating sparks)
    - **Unit 37:** *Noćno nebo i zvijezde* (The Night Sky & Stars — Star, Sky, Moon, Glow/Shine, Bright star, Dark sky, Full moon, Stars shining at night)
    - **Unit 38:** *Zvjezdarnica i planeti* (The Observatory & Planets — Višnjan Astronomical Observatory, Telescope, Planet, Space/Universe, Dome, Observing, Discovering)
    - **Unit 39:** *Grom, munja i snaga prirode* (Thunder & Lightning — Lightning, Thunder, Battery, Power/Strength, Powerful storm, Tesla researching lightning)
    - **Unit 40:** *Izumitelji budućnosti* (Future Inventions & Capstone — Robot, Idea, Knowledge, Future, **Futur I Milestone: -t ćemo** (*Učit ćemo, Gledat ćemo, Putovat ćemo, Izumit ćemo*), and Grand Capstone Graduation celebration).
  - **Bespoke Vector Artwork:**
    - Authored 20 bespoke 36×36 vector SVGs (+ 20 English aliases, 40 total): `svjetlost.svg`, `iskra.svg`, `struja.svg`, `izum.svg`, `zvijezda.svg`, `nebo.svg`, `mjesec.svg`, `sjaj.svg`, `teleskop.svg`, `planet.svg`, `svemir.svg`, `kupola.svg`, `munja.svg`, `grom.svg`, `baterija.svg`, `snaga.svg`, `robot.svg`, `ideja.svg`, `znanje.svg`, `buducnost.svg`.
  - **Authentic Neural Audio Synthesis:**
    - Synthesized 79 neural audio clips (`public/audio/hr/`) using Azure Cognitive Speech (`hr-HR-GabrijelaNeural`) with exact 1:1 lexical parity.
  - **Theme Registry Configuration (`lib/theme-registry.ts`):**
    - Added Stage 8 (`tesla-astronomy`) with deep space slate and cosmic electric cyan tokens (`solidBg: "bg-slate-950"`, `gradient: "from-slate-950 via-indigo-950 to-cyan-950"`, `accentEmoji: "⚡"`, `nodeStrokeColor: "#0891b2"`).
    - Added authentic scenery landmarks for Units 36 through 40.
  - **Fast-Travel World Navigator Update (`app/(main)/learn/world-navigator.tsx`):**
    - Updated world counter to `8 Svjetova • 40 Jedinica`.
    - Added World 8 button: `W8: Tesla ⚡` with active "Novo" pill badge.
  - **Pre-Flight Invariants:**
    - `tsc --noEmit`: 0 TypeScript errors.
    - `audit-curriculum-rules.ts`: 0 violations across 40 units, 160 lessons, 689 challenges, and 2,756 options.
    - `vitest run`: 24/24 suites passed (271/271 tests).
    - Core learner progress (Adriana 5,950 XP, Vanessa 1,750 XP, Silvia 1,325 XP) completely preserved.

---

## [2026-11-04] - World 7 Audio-Visual Alignment, Directional Vector Assets & Pre-Flight Synthesis Guards (BUG-041)

### Fixed & Hardened
- **[BUG-041] ✅ RESOLVED - World 7 Audio-Text Mismatch, Directional Asset Parity & Unit Building Modernization:**
  - **Neural Audio Synthesis Parity (`posjetili_smo_dvorce_zagorja.mp3`):** Re-synthesized capstone audio file via Azure Cognitive Speech (`hr-HR-GabrijelaNeural`) with exact text `"Posjetili smo dvorce Zagorja."`, eliminating the unrendered spoken adjective `"predivne"` and establishing 1:1 parity with on-screen option cards across Units 34 and 35.
  - **Bespoke Directional Vector SVGs:** Authored 4 authentic, high-contrast 36×36 vector SVGs (and English aliases) for castle navigation: `/lijevo.svg`, `/desno.svg`, `/ravno.svg`, and `/gore.svg`.
  - **Unit 33 Lesson 1 Curriculum Alignment:** Realigned Unit 33 Lesson 1 SELECT challenges in live database and `scripts/seed-units-31-35.ts` to visually introduce the core target directional vocabulary (*Lijevo*, *Desno*, *Ravno*, *Gore*) before quizzing in subsequent lessons.
  - **Unit 33 Scenery Tokens:** Updated `lib/theme-registry.ts` Unit 33 scenery anchors to render `/lijevo.svg` and `/desno.svg`.
  - **Orthographic Diacritic Correction:** Fixed option row 7141 and `scripts/seed-units-26-30.ts` (`"Velika kuca"` → `"Velika kuća"`).
  - **Pre-Flight Curriculum Audit Hardening (`scripts/audit-curriculum-rules.ts`):** Integrated an automated Audio-Text Synthesis Parity Guard that dynamically cross-references Python speech synthesis scripts against database challenge options to block future multi-word divergences prior to deployment.
  - **Pre-Flight Invariants:**
    - `tsc --noEmit`: 0 errors.
    - `audit-curriculum-rules.ts`: 0 violations across 35 units, 140 lessons, 609 challenges, and 2,436 options.
    - `vitest run`: 24/24 suites passed (270/270 tests).
    - Core learner progress (Adriana 5,950 XP, Vanessa 1,750 XP, Silvia 1,325 XP) completely preserved.

---

## [2026-11-02] - Repository-Wide Node.js 22 LTS Alignment & CI Modernization (CR-081)

### Added & Verified
- **[CR-081] ✅ IMPLEMENTED & VERIFIED - Repository-Wide Node.js 22 LTS Alignment & CI Modernization:**
  - **CI/CD Quality Gate Modernization (`.github/workflows/ci.yml`):** Upgraded all 4 workflow jobs (`audit-and-typecheck`, `unit-and-integration-tests`, `e2e-smoke-tests`, `production-build`) from Node.js 20 to Node.js 22 LTS (`node-version: 22`).
  - **Package Engine Alignment (`package.json` & `package-lock.json`):** Updated engine constraint to `"node": ">=22.0.0"` and devDependency `"@types/node"` to `"^22"`.
  - **Pre-Flight Invariants:**
    - `tsc --noEmit`: 0 TypeScript errors.
    - `scripts/audit-curriculum-rules.ts`: 0 violations across 35 units, 140 lessons, 609 challenges, and 2,436 options.
    - `npx vitest run`: 24/24 suites passed (270/270 tests).
    - Live student progress (Adriana 5,950 XP, Vanessa 1,750 XP, Silvia 1,325 XP) completely preserved.

---

## [2026-11-01] - World 7: Zagorje Castles & Fast-Travel Navigator (CR-080)

### Added & Verified
- **[CR-080] ✅ IMPLEMENTED & VERIFIED - Level 2 & World 7 (Zagorje Castles & Fairy Tale Hills — Units 31–35) & Fast-Travel Navigator:**
  - **Curriculum Expansion (Units 31–35):** Added 5 comprehensive units (20 lessons, 80 challenges, 320 options) expanding Level 2 (*Mali Istraživač*):
    - **Unit 31:** *Vrata dvorca* (The Castle Gates — Trakošćan approach, Keep, Key, Tower, Bridge, Opening & Entering)
    - **Unit 32:** *Vitezovi i legende* (Knights & Legends — Knight, Shield with Croatian checkerboard, Sword, Banner, Guarding & Defending)
    - **Unit 33:** *Kroz dvorac: Lijevo i desno* (Directions & Castle Halls — Left, Right, Straight, Up, Secret Passages, Turning & Searching)
    - **Unit 34:** *Drvene igračke i licitari* (UNESCO Folk Crafts — Marija Bistrica painted wooden toy, Wooden horse, Wood, Licitar heart, Painting & Gifting)
    - **Unit 35:** *Kraljevska gozba* (Past Tense Capstone & Banquet — Feast, Royal table, Golden crown, Song, Introduction of Past Tense *Perfekt*: *bili smo, vidjeli smo, išli smo, pjevali smo, posjetili smo, naučili smo*)
  - **Fast-Travel World Navigator ("Skoči u Svijet"):**
    - Added horizontal fast-travel pill strip on `/learn` (`app/(main)/learn/world-navigator.tsx`) allowing 1-tap jumping directly to any of the 7 Worlds.
    - Integrated target world anchors (`id="unit-{order}"`) for smooth scrolling.
    - Displays active world status and "Novo" badge on World 7.
  - **Level 1 → Level 2 Milestone Gateway:**
    - Rendered celebratory milestone gateway (`app/(main)/learn/level-milestone-gateway.tsx`) between Unit 20 and Unit 21 ("Čestitamo! Level 1 Završen → Dobrodošli u Level 2: Mali Istraživač").
  - **Authentic Neural Audio Synthesis:**
    - Synthesized 54 neural audio files (`public/audio/hr/`) using Azure Speech Services (`hr-HR-GabrijelaNeural` and `hr-HR-SreckoNeural`) at a pedagogical -5% playback rate.
  - **Bespoke Vector SVGs:**
    - Authored 11 authentic 36×36 vector SVGs (`dvorac.svg`, `kula.svg`, `kljuc.svg`, `vitez.svg`, `stit.svg`, `mac.svg`, `zastava.svg`, `igracka.svg`, `konjic.svg`, `kruna.svg`, `gozba.svg`) along with English aliases.
  - **Theme Registry Configuration:**
    - Added Stage 7 (`zagorje-castles`) in `lib/theme-registry.ts` with royal purple and emerald tokens (`solidBg: "bg-purple-800"`, `gradient: "from-purple-900 via-fuchsia-800 to-emerald-800"`, `accentEmoji: "🏰"`).
    - Registered scenery items for Units 31–35.
  - **Pre-Flight Invariants:**
    - `audit-curriculum-rules.ts`: Passed with 0 violations across 35 units, 140 lessons, 609 challenges, 2,436 options.
    - `npm run typecheck`: Passed with 0 errors.
    - `vitest run`: Passed with 24 suites, 270/270 tests passing.
    - Live student progress (Adriana 5,470 XP, Vanessa 1,750 XP, Silvia 1,325 XP) completely preserved.

## [2026-11-01] - World 6: Slavonian Hearth & River Castles (CR-079)

### Added & Verified
- **[CR-079] ✅ IMPLEMENTED & VERIFIED - Level 2 & World 6 (Slavonian Hearth & River Castles — Units 26–30):**
  - **Curriculum Expansion (Units 26–30):** Added 5 comprehensive units (20 lessons, 88 challenges, 352 options) continuing Level 2 (*Mali Istraživač*):
    - **Unit 26:** *Na tržnici i seoskom imanju* (Farmers' Market & Farm — Corn, Pumpkin, Honey, Wheat, Sowing & Harvesting)
    - **Unit 27:** *Divlje životinje Kopačkog rita* (Wetland Wildlife Sanctuary — Eagle, Heron, Wild Boar, Deer, Flying & Hunting)
    - **Unit 28:** *U tradicionalnoj kuhinji kod bake* (Grandma's Kitchen — Cake, Tea, Pie, Cooking Pot, Mixing & Baking)
    - **Unit 29:** *Riječna plovidba Dunavom i Dravom* (Danube & Drava Navigation — Bridge, Boat, Fisherman, Fishing Net, Rowing & Sailing)
    - **Unit 30:** *Velika tamburica i seoska proslava* (Folk Music & Festival — Music, Song, National Costume, Folk Dance, Singing & Playing Tamburica)
  - **Authentic Neural Audio Synthesis:** Synthesized 78 Croatian audio files via Microsoft Azure Speech Services (`hr-HR-GabrijelaNeural` and `hr-HR-SreckoNeural`) at a pedagogical -5% playback rate.
  - **Bespoke Vector Artwork:** Created 19 custom 36×36 vector SVGs for new target vocabulary (`kukuruz.svg`, `bundeva.svg`, `med.svg`, `psenica.svg`, `orao.svg`, `caplja.svg`, `vepar.svg`, `kolac.svg`, `caj.svg`, `pita.svg`, `lonac.svg`, `most.svg`, `camac.svg`, `ribar.svg`, `mreza.svg`, `glazba.svg`, `pjesma.svg`, `nosnja.svg`, `ples.svg`, `zid.svg`, `igra.svg`).
  - **Theming & Scenery Registry:** Registered World 6 in `lib/theme-registry.ts` with Slavonian golden wheat & emerald plain tokens (`solidBg: "bg-emerald-700"`, `gradient: "from-amber-600 via-emerald-700 to-blue-900"`, `accentEmoji: "🌾"`) and regional scenery items.
  - **Pre-Flight Invariants:**
    - `audit-curriculum-rules.ts`: Passed with 0 rule violations across all 30 units (529 challenges, 2,116 options).
    - `npm run typecheck`: Passed with 0 TypeScript errors.
    - `vitest run`: Passed with 24 test suites, 269/269 tests passing (100%).
    - Live student progress (Adriana 5,470 XP, Vanessa 1,750 XP, Silvia 1,325 XP) completely preserved.

---

## [2026-10-31] - Missing Illustration Assets on "Igra" and "Glazba" in Visual Drill (BUG-040)

### Resolved Defects
- **[BUG-040] ✅ RESOLVED & VERIFIED - Missing Illustration Assets for "Igra" and "Glazba" in "Poslušaj i poveži":**
  - **Issue Identified:** In Unit 30 Lesson 1 Challenge 1 (`"Which one of these is 'Music'?"`), Option Card 2 (`Igra`) and Option Card 4 (`Glazba`) were missing illustration assets, causing empty placeholder frames and uneven card heights alongside image-bearing cards (`Knjiga`, `Škola`).
  - **Root Cause Analysis:**
    - *`Glazba` Asset Omission:* While `public/glazba.svg` was generated locally during World 6 authoring, it was untracked and had not been committed or deployed to Render, returning an HTTP 404 in production.
    - *`Igra` Asset Mismatch:* Option `Igra` (row 6502 in Neon DB) referenced `/game.svg`, but neither `public/game.svg` nor `public/igra.svg` existed on disk, returning an HTTP 404.
  - **Remediation & Hardening:**
    - **Vector SVG Artwork (`public/igra.svg` & `public/game.svg`):** Authored an authentic 36×36 vector illustration featuring a vibrant gamepad controller with D-pad, colored diamond action buttons (red, yellow, green, blue), shoulder bumpers, and grip accents.
    - **Musical Notes Artwork (`public/glazba.svg`):** Confirmed and verified clean 36×36 vector illustration with musical staff lines, Croatian red and blue beamed notes, and gold sparkles.
    - **Neon Database & Seed File Synchronization:** Updated Neon database option 6502 from `/game.svg` to `/igra.svg`, verified row 6500 (`Glazba`) maps to `/glazba.svg`, and updated `scripts/seed-units-26-30.ts`.
  - **Verification:**
    - `npm run typecheck`: Passed with 0 TypeScript errors.
    - Verified `public/glazba.svg`, `public/igra.svg`, and `public/game.svg` exist on disk with valid dimensions.
    - Verified `public/audio/hr/glazba.mp3` and `public/audio/hr/igra.mp3` audio files exist on disk.
    - Preserved 100% of learner XP and progress.

---

## [2026-10-31] - Missing Illustration Assets on "Most" and "Zid" in Visual Drill (BUG-039)

### Resolved Defects
- **[BUG-039] ✅ RESOLVED & VERIFIED - Missing Illustration Assets for "Most" and "Zid" in "Poslušaj i poveži":**
  - **Issue Identified:** In the 4-card selection layout for Unit 29 Lesson 1 Challenge 1 (`"Which one of these is 'Bridge'?"`), Option Card 1 (`Most`) and Option Card 4 (`Zid`) were missing illustration assets, rendering as empty placeholder frames with labels and audio buttons centered, resulting in an asymmetrical, misaligned layout next to populated cards (`Kuća`, `Vrata`).
  - **Root Cause Analysis:**
    - *`Most` Asset Omission:* While `public/most.svg` was drafted locally during World 6 development, it had not been committed or deployed to Render, returning an HTTP 404 on production.
    - *`Zid` Asset Mismatch:* Option `Zid` (row 6435 in Neon DB) referenced `/wall.svg`, but neither `public/wall.svg` nor `public/zid.svg` existed in the repository, returning an HTTP 404.
  - **Remediation & Hardening:**
    - **Vector SVG Artwork (`public/zid.svg` & `public/wall.svg`):** Authored an authentic 36×36 vector illustration featuring four staggered rows of terracotta/crimson Croatian brickwork, smooth stone coping, mortar foundation, and green grass ground base.
    - **Stone Arch Bridge (`public/most.svg`):** Confirmed and verified crisp 36×36 stone arch bridge illustration with river water (Drava/Danube theme), pier pillars, and protective railings.
    - **Neon Database & Seed File Synchronization:** Updated Neon database option 6435 from `/wall.svg` to `/zid.svg`, verified row 6432 (`Most`) maps to `/most.svg`, and updated `scripts/seed-units-26-30.ts`.
  - **Verification:**
    - `npm run typecheck`: Passed with 0 TypeScript errors.
    - Verified `public/most.svg`, `public/zid.svg`, and `public/wall.svg` exist on disk with valid dimensions.
    - Verified `public/audio/hr/most.mp3` and `public/audio/hr/zid.mp3` audio files exist on disk.
    - Preserved 100% of learner XP and progress.

---

## [2026-10-31] - Lesson 1 Visual Mode Invariant, Table Vector Artwork & Croatian Phonetic Tuning (BUG-038)

### Resolved Defects
- **[BUG-038] ✅ RESOLVED & VERIFIED - Lesson 1 Visual Card Mode Enforcement, Table SVG & Pure Croatian Phonetics:**
  - **Issue Identified:** Testing reported that in Unit 24 L1 Ch4 (`"Bed"`), options rendered as collapsed text-only buttons with speaker icons, missing flashcard artwork entirely. In Unit 24 L1 Ch1 (`"Clock"`), option `Stol` displayed an illustration of a chair rather than a table, and option `Sat` played an English-sounding pronunciation (`"set"`) rather than the native Croatian vowel `/saːt/`.
  - **Root Cause Analysis (Why the Audit Scripts Missed It):**
    - *The ASSIST Mode Blind Spot:* In [`app/lesson/card.tsx`](file:///c:/Users/phili/Documents/phils_repo/app/lesson/card.tsx#L176-L219), `ASSIST` challenges render as compact single-column text bars that intentionally suppress images even if `image_src` is populated. In `scripts/seed-units-21-25.ts`, Challenge 4 in Lesson 1 was seeded as `type: "ASSIST"` with images attached. The audit script only asserted visual flashcards if `c.type === "SELECT"`, thereby skipping all `ASSIST` challenges in Lesson 1.
    - *The Table Asset:* `public/table.svg` from the initial open-source icon set depicted a desk chair with tall back slats and chair legs rather than a clean, flat four-legged table.
    - *The TTS English Homograph:* Synthesizing single-word `"Sat"` through automated TTS can leak English phonetic models (`/sæt/` / "set") without explicit Croatian language inflection.
  - **Remediation & Hardening:**
    - **Lesson 1 Visual Mode Invariant (`scripts/audit-curriculum-rules.ts`):** Enforced that any challenge in Lesson 1 bearing visual image assets MUST be configured as `type: "SELECT"` so the UI renders the full 2×2 visual flashcard grid.
    - **Database & Seed Remediation:** Converted all Lesson 1 image-bearing challenges across Units 16–25 to `SELECT` mode in Neon DB and seed files.
    - **Vector SVG Artwork (`public/table.svg`):** Authored an authentic, crisp 4-legged wooden table SVG with warm honey-amber grain and floor shadows that cannot be confused with a chair (`stolica`).
    - **Audio Synthesis (`public/audio/hr/sat.mp3`):** Re-synthesized `sat.mp3` using `hr-HR-SreckoNeural` to guarantee native Croatian pronunciation with zero English vowel leak.
  - **Verification:**
    - `audit-curriculum-rules.ts`: Passed with 0 rule violations across all 25 units.
    - `tsc --noEmit`: 0 TypeScript errors.
    - `vitest run`: 24 test suites passed, 268/268 tests passing (100%).
    - Live student progress (`Adriana` 4,780 XP, `Vanessa` 1,750 XP, `Silvia` 1,325 XP) completely preserved.

---

## [2026-10-30] - Landing Page Declutter & Material 3 Refinement (CR-078)

### Added & Refined
- **[CR-078] ✅ IMPLEMENTED & VERIFIED - Landing Page Declutter & Material 3 Refinement:**
  - **Hero Onboarding Declutter (`components/onboarding/m3-role-hero.tsx` & `app/(marketing)/page.tsx`):**
    - Eliminated redundant container headers and duplicate subheadings (*"🎒 Student & Independent Learner"*), relying on the Google Material 3 segmented role pill (`🎒 Learner`, `👨‍👩‍👧 Parent`, `🏫 Teacher`) to provide context and saving 65px of vertical layout.
    - Consolidated dual heavy primary buttons into a single high-contrast primary call-to-action (`[ ✨ Start Learning (Free) ]` / `[ 👨‍👩‍👧 Set Up Family Team ]` / `[ 🏫 Set Up Classroom Team ]`) paired with an understated login text link (`Already have an account? Log in`).
    - Implemented progressive disclosure for classroom/team join codes: replaced the always-visible input box with a discreet toggle (*"Have a class or family team code? ⌄"*), eliminating cognitive noise for first-time visitors.
    - Moved compliance and trust badges (*"100% Free • COPPA Compliant • Zero Third-Party Ads"*) out of the card container into clean footer micro-copy.
  - **Paško Hero Artwork Cleanup:**
    - Purged out-of-place gamification badge (`✨ Level 2 Mali Istraživač`) that had no context for unauthenticated first-time visitors.
    - Eliminated the floating corner COPPA badge that physically collided with and overlapped the `Paško kaže: "Idemo učiti hrvatski!"` caption.
    - Paško illustration now sits with clean visual breathing room in a soft tonal ambient glow container.
  - **Expressive Responsive Bento Grid:**
    - Replaced the plain 3-step numbered card stack with an expressive 4-card Material 3 tonal bento grid showcasing core trust pillars: Zero Child Emails (Blue), 1-Tap Student Passes (Rose), Smartboard Join Slides (Amber), and Encouraging Hearts (Emerald).
  - **Quality & Verification:**
    - `npm run typecheck`: Passed with 0 TypeScript errors.
    - `npx vitest run`: 24 test suites passed, 268/268 tests passing (100%).
    - `audit-curriculum-rules.ts`: Passed with 0 rule violations across 25 units.

---

## [2026-10-29] - Universal Audio-Visual Parity Invariant & World 4 Asset Remediation (BUG-037)

### Resolved Defects
- **[BUG-037] ✅ RESOLVED & VERIFIED - Universal Audio-Visual Parity Invariant & World 4 (Units 16–20) Asset Remediation:**
  - **Issue Identified:** Testing session reported that Unit 19 Lesson 1 flashcard options rendered as text-only collapsed cards with missing artwork (`Kuhinja`, `Soba`, `Kuća`, `Razred`), and multiple options played mismatched audio (`Čaša` -> `/audio/hr/voda.mp3`, `Nož` -> `/audio/hr/kruh.mp3`, `Večera` -> `/audio/hr/kruh.mp3`, `Baloni` -> `/audio/hr/balon.mp3`, and `Učenici` -> `/audio/hr/uciteljica.mp3`).
  - **Root Cause Analysis (Why the Audit Scripts Missed It):**
    - *Audio Blind Spot:* `scripts/audit-curriculum-rules.ts` previously checked audio against a static, reactive 3-item whitelist (`KNOWN_MISMATCH_PAIRS`) from past bug fixes instead of a universal slug equality comparison. Any mismatch outside those 3 hardcoded pairs went undetected.
    - *Image Blind Spot:* `audit-curriculum-rules.ts` enforced Progressive Fading in Lessons 2–4 (`image_src === null`) and verified files on disk *if* an image was specified, but contained **zero assertions requiring visual flashcard images in Lesson 1**. When World 4 options were seeded with `image_src: null`, the audit passed with 0 violations.
  - **Audit Script Infrastructure Hardened (`scripts/audit-curriculum-rules.ts`):**
    - Replaced the 3-item whitelist with a **Universal Audio-to-Word Parity Invariant**: Every single-word option's text must match its audio filename slug (`normalize(text) === normalize(audioSlug)`). Any semantic drift or fallback immediately fails the audit with a hard exit code 1.
    - Added **Lesson 1 Visual Flashcard Invariant**: Enforces that in Lesson 1, all `SELECT` challenge options MUST have a non-null `image_src` pointing to an existing file on disk.
  - **Automated Vitest Integration Test (`tests/integration/curriculum-integrity-all-units.test.ts`):**
    - Authored 6-test suite integrated directly into `npm test` verifying visual flashcards, progressive fading, audio parity, file existence, and intra-challenge artwork uniqueness across all 25 units.
  - **Asset Generation & Database Remediation:**
    - Synthesized 12 authentic neural Croatian audio files (`casa.mp3`, `noz.mp3`, `vecera.mp3`, `baloni.mp3`, `ucenici.mp3`, `pokloni.mp3`, `djecaci.mp3`, `djevojcice.mp3`, `gladan.mp3`, `dobro.mp3`, `oprostite.mp3`, `cipela.mp3`) using Azure `hr-HR-GabrijelaNeural` (-5% rate).
    - Authored 12 missing vector SVG assets (`casa.svg`, `noz.svg`, `soba.svg`, `kuca.svg`, `razred.svg`, `vecera.svg`, `baloni.svg`, `pokloni.svg`, `prijatelji.svg`, `ucenici.svg`, `djecaci.svg`, `djevojcice.svg`, `rijeka.svg`).
    - Remediated all affected `challenge_options` rows in Neon DB and updated `scripts/seed-units-16-20.ts`.
  - **Verification:**
    - `scripts/audit-curriculum-rules.ts`: 0 rule violations across 25 units, 100 lessons, 444 challenges, and 1,776 options.
    - Vitest: 24 test suites passed, 268/268 tests passing (100%).
    - TypeScript: `tsc --noEmit` 0 errors.

---

## [2026-10-28] - Pure Brand Marketing Header & Student Parent Portal Isolation (CR-077)

### Added & Refined
- **[CR-077] ✅ IMPLEMENTED & VERIFIED - Isolate Parent Portal Access & Pure Brand Marketing Header:**
  - **Pure Brand Marketing Header (`app/(marketing)/header.tsx`):**
    - Stripped all extraneous buttons, login controls, and authentication wrappers (`ClerkLoading`, `ClerkLoaded`, `SignInButton`, `UserButton`) from the public header.
    - Preserved a pure, high-contrast brand presentation: Paško the Dalmatian mascot avatar, CroLingo title wordmark, Croatian (*Hrvatski*) coat-of-arms badge, and the symmetrical 2-row Croatian checkerboard ribbon (*Šahovnica*).
    - Unifies 100% of landing page conversion and onboarding paths within the interactive `RoleOnboardingHero` (`🎒 Learner`, `👨‍👩‍👧 Parent`, `🏫 Teacher`), eliminating competing calls to action and cognitive clutter.
  - **Student & Learner Navigation Isolation (`components/sidebar.tsx` & `components/mobile-sidebar.tsx`):**
    - Completely removed `<ParentCenterSidebarItem />` and any adult portal links from the student navigation experience.
    - Conditioned the "Parent Center" link strictly on `isAdmin === true` (`{isAdmin && <SidebarItem label="Parent Center" href="/admin" iconSrc="/shield.svg" />}`).
    - When a student or child learner is signed in (`role === 'learner'`), they never see, encounter, or get prompted with parent portal navigation across desktop sidebar or mobile drawer navigation.
  - **Automated QA Test Suite (`tests/component/sidebar-isolation.test.tsx`):**
    - Authored unit and component tests verifying header pure brand rendering (0 buttons, 0 login controls) and sidebar role isolation (Parent Center omitted when `isAdmin` is false or undefined; Parent Center present and linking to `/admin` when `isAdmin` is true).
    - Expanded Clerk mock (`tests/mocks/clerk.ts`) with `UserButton` mock support.
  - **Quality & Safety Assurance:**
    - Full Vitest suite: 23 passed suites, 262/262 tests passing.
    - TypeScript typecheck (`tsc --noEmit`): 0 errors.
    - Pre-flight curriculum audit (`scripts/audit-curriculum-rules.ts`): 0 violations across 25 units and 100 lessons.
    - Live learner accounts (`Adriana`, `Vanessa`, `Silvia`) 100% preserved.

---

## [2026-10-28] - Level 2 (*Mali Istraživač*) & World 5 (*Istra i Kvarner* — Units 21–25) (CR-076)

### Added & Refined
- **[CR-076] ✅ IMPLEMENTED & VERIFIED - Curriculum Expansion: Level 2 & World 5 (Units 21–25):**
  - **Level 2 Launch & World 5 Theming (`lib/theme-registry.ts`):** Registered `World 5: Istrian Explorer • Ancient Arena & Hilltop Towns` (Stage 5, Units 21–25) with Tuscan terracotta, Roman bronze, and Adriatic turquoise theme tokens (`from-amber-600 via-orange-600 to-teal-700`), ancient arena motif (`🏛️`), and contextual path scenery for Units 21 to 25.
  - **5 New Units & 20 Lessons Seeded to Production (`scripts/seed-units-21-25.ts`):**
    - **Unit 21: Dani u tjednu i kalendar (*Days of the Week & Calendar*):** Days of the week, temporal orientation, *Danas*, *Sutra*, *Vikend*, and 👑 *Super Izazov: Gospodar Vremena*.
    - **Unit 22: U slastičarnici (*At the Ice Cream & Pastry Shop*):** Ordering scoops, ice cream flavors, asking politely, and 👑 *Super Izazov: Majstor Sladoleda*.
    - **Unit 23: Rimska arena i legende (*The Roman Arena & Ancient Legends*):** Roman Pula Amphitheater, ancient stone architecture, shields, knights, and 👑 *Super Izazov: Mladi Arheolog*.
    - **Unit 24: Moj dan i sat (*My Daily Routine & Telling Time*):** Daily routine reflexive verbs, brushing teeth, bedtime, telling time on the clock, and 👑 *Super Izazov: Gospodar Dana*.
    - **Unit 25: Ljetne morske radosti (*Summer Sea Adventures & Diving — Stage 5 Capstone*):** Snorkeling, diving into waves, finding seashells, beach towels, and 👑 *Super Izazov: Morski Ronilac*.
  - **Pedagogical Standard & Deductive Scaffolding:**
    - Strict "3 + 1" Unit Arc across all 5 units (Lesson 1 Discovery, Lesson 2 Recall & Actions, Lesson 3 Modular Sentences, Lesson 4 Super Izazov).
    - Progressive Fading enforced (Lesson 1 images ON; Lessons 2–4 strictly text/audio only).
    - Deductive Elimination guaranteed with 100% of distractors drawn from mastered Units 1–20 vocabulary.
    - Punctuation & option symmetry maintained across all 4 choices per challenge.
  - **14 New Kid-Friendly Vector Visual Assets (`public/*.svg`):**
    - Created distinct SVG artwork for `week.svg`, `weekend.svg`, `morning.svg`, `evening.svg`, `icecream.svg`, `scoop.svg`, `strawberry.svg`, `arena.svg`, `knight.svg`, `clock.svg`, `toothbrush.svg`, `goggles.svg`, `towel.svg`, `wave.svg`.
  - **132 Synthesized Neural Audio Assets (`public/audio/hr/*.mp3`):**
    - Pre-generated via Azure `hr-HR-GabrijelaNeural` (-5% rate) for all single-word vocabulary and multi-word phrases.
  - **Comprehensive Quality & Regression Verification:**
    - Pre-flight curriculum audit (`scripts/audit-curriculum-rules.ts`): 0 rule violations across 25 Units, 100 Lessons, 444 Challenges, and 1,776 Options.
    - Full Vitest suite: 21 test suites passed, 246/246 tests passing (100%).
    - TypeScript typecheck (`tsc --noEmit`): 0 errors.
    - Live learner account preservation: Adriana (3,570 XP), Vanessa (1,750 XP), Silvia (1,325 XP) 100% intact.

---

## [2026-10-28] - Role-Aware Onboarding, `/welcome` Route & Student Join-Code Preservation (CR-075)

### Added & Refined
- **[CR-075] ✅ IMPLEMENTED & VERIFIED - Role-Aware Landing Page, `/welcome` Route & Student Join-Code Preservation:**
  - **3-Way Audience Selector (`components/onboarding/role-onboarding-hero.tsx` & `app/(marketing)/page.tsx`):** Replaced child-only dual action gates on the public landing page with an interactive role chooser catering to `🎒 Learner`, `👨‍👩‍👧 Parent`, and `🏫 Teacher`.
  - **Preserved Student Team Join Codes (`/?join=CODE` & Code Input):** Automatically detects `?join=CODE` query parameters from classroom Smartboard slides or family invites; looks up team names in Neon DB; renders celebratory banner; preserves join codes across Clerk sign-up modals via `afterSignUpUrl`/`afterSignInUrl`; and provides an inline *"Have a code?"* input box on `/`.
  - **Dedicated `/welcome` Onboarding Bridge Route (`app/(main)/welcome/page.tsx`):**
    - `?role=teacher`: Automatically provisions a `classroom` team (`targetXp: 5000`), sets `role = 'parent'`, and routes directly to `/admin?wizard=classroom`.
    - `?role=parent`: Automatically provisions a `family` team (`targetXp: 1000`), sets `role = 'parent'`, and routes directly to `/admin?wizard=family`.
    - Completely eliminates the child lesson-map detour and math challenge for newly registered parents and educators.
  - **Auto-Launch Setup Wizards on First `/admin` Visit (`components/admin/admin-command-center.tsx` & `app/admin/page.tsx`):**
    - Inspects `?wizard=` (or empty team state `learners.length === 0`) to immediately launch `TeacherSetupWizardModal` or `ParentSetupWizardModal`, guiding new adults to add children or paste class lists in under 2 minutes.
    - Cleans `?wizard=` parameter via `window.history.replaceState` to prevent repeated popup on manual page refreshes.
  - **Header & Typography Polish (`app/(marketing)/header.tsx` & `app/(marketing)/page.tsx`):**
    - Standardized navigation CTA to `"Parent & Educator Portal"` linking to `/admin` or `/welcome?role=parent`.
    - Added a 3-step value illustration beneath the hero (*1. Free adult account → 2. Zero child emails → 3. 1-tap student passes*).
    - Enforced strict 12px (`text-xs`) minimum font floor across marketing copy.

---

## [2026-10-28] - Batch Curriculum Integrity, Automated Pre-Flight Guards, Visual Scenery & CI/CD Stability (BUG-028 to BUG-036)

### Fixed & Refined
- **[BUG-028] ✅ RESOLVED & VERIFIED - Overnight Heart Refill CI/CD Stability (`daily-heart-refill.yml` & `scripts/daily-heart-refill.ts`):**
  - Removed redundant `ALTER TABLE user_progress ADD COLUMN IF NOT EXISTS last_heart_refill_date text;` query that attempted an exclusive table lock on every cron run.
  - Upgraded GitHub Actions workflow to Node.js 22 runtime on Ubuntu latest, eliminating deprecation warnings and runner exit code 1 failures.
- **[BUG-029] ✅ RESOLVED & VERIFIED - Dedicated Bakery Storefront Graphic (`public/bakery.svg`):**
  - Authored an authentic vector storefront illustration (`public/bakery.svg`) featuring a red-and-white awning, display window with warm bread loaves, and `PEKARA` sign, resolving duplicate croissant artwork across Card 1 (`Pekara`) and Card 3 (`Kiflica`).
- **[BUG-030] ✅ RESOLVED & VERIFIED - Elimination of Prompt Answer Leak in Challenge 237 (`"Burek (Pastry)"` -> `"Pastry"`):**
  - Updated Challenge 237 question prompt from `"Burek (Pastry)"` to `"Pastry"` across Neon DB and seed files (`scripts/seed.ts`).
- **[BUG-031] ✅ RESOLVED & VERIFIED - Dedicated Soccer Match & Pitch Graphic (`public/soccer.svg`):**
  - Replaced duplicate soccer ball vector with a dedicated match pitch illustration (`public/soccer.svg`) featuring green grass stripes, penalty boxes, center circle, and action ball motion, distinguishing `Nogomet` (sport) from `Lopta` (ball). Also authored dedicated sandcastle artwork for `public/sand.svg` distinct from `beach.svg`.
- **[BUG-032] ✅ RESOLVED & VERIFIED - Elimination of Prompt Answer Leak in Challenge 263 (`"Well done / Bravo!"` -> `"Well done!"`):**
  - Updated Challenge 263 question prompt to `"Well done!"` across Neon DB and seed files (`scripts/seed.ts`), eliminating loanword lexical giveaways.
- **[BUG-033] ✅ RESOLVED & VERIFIED - Thematic Learning Path Scenery & Wildlife Landmark Decor (`app/(main)/learn/unit.tsx` & `lib/theme-registry.ts`):**
  - Implemented `getUnitScenery(unitOrder)` in `lib/theme-registry.ts` and integrated rich, responsive landmark anchors in `app/(main)/learn/unit.tsx`.
  - For Unit 17 (*Priroda i divlje životinje* / World 4), rendered dual wildlife scenery clusters along the progression track: mountain peaks & bear (`/medvjed.svg` + `/planina.svg`) with `🐻 Divlje životinje` badge on the left, and noble deer & forest (`/jelen.svg` + `/suma.svg`) with `🦌 Gorska priroda` badge on the right.
- **[BUG-034] ✅ RESOLVED & VERIFIED - Option "Konj" Audio Mismatch Correction (`/audio/hr/konj.mp3`):**
  - Corrected Option 4495 in Neon DB and `scripts/seed-units-16-20.ts` from `/audio/hr/pas.mp3` to `/audio/hr/konj.mp3`.
- **[BUG-035] ✅ RESOLVED & VERIFIED - Option "Trčimo" Neural Plural Audio (`/audio/hr/trcimo.mp3`):**
  - Synthesized authentic 1st person plural audio token `public/audio/hr/trcimo.mp3` using `hr-HR-GabrijelaNeural` and updated Option 4570 in Neon DB and `scripts/seed-units-16-20.ts`.
- **[BUG-036] ✅ RESOLVED & VERIFIED - Option "Plovimo" Neural Verb Audio (`/audio/hr/plovimo.mp3`):**
  - Synthesized authentic verb audio token `public/audio/hr/plovimo.mp3` using `hr-HR-GabrijelaNeural` and updated Option 4571 in Neon DB and `scripts/seed-units-16-20.ts`.

### Automated Architecture & Pre-Flight Quality Gates
- **Upgraded Curriculum Pre-Flight Audit (`scripts/audit-curriculum-rules.ts`):**
  - **Intra-Challenge Image & Visual Asset Uniqueness:** Validates that no options within a challenge share identical `image_src` or identical SVG file content hashes.
  - **Answer-Prompt Lexical Leakage Guard:** Scans bilingual prompts for parentheses and slashes, flagging any prompt containing the target option text.
  - **Single-Word Audio Semantic Conflict Guard:** Validates semantic alignment between option text and audio file slugs, permanently barring cross-root audio assignments.
  - Verified 0 rule violations across all 20 units, 80 lessons, 359 challenges, and 1,436 options.

---

## [2026-10-25] - `/admin` Scoped Switcher, Team QR Sheet, Join Slide, Bulk Magic Wands & Classroom Team Creation (CR-074)

### Added & Refined
- **[CR-074] ✅ IMPLEMENTED & VERIFIED:**
  - **Scoped roster fix (`app/admin/page.tsx`):** Learners & tricky-words analytics are always scoped to the highlighted team; Super-Admins get an explicit `🌐 All Platform` pill (`?podId=all`).
  - **`📺 Join Slide` (`components/admin/join-slide-modal.tsx`)** in the Hero and **`🖨️ Print Team QR Sheet` + CSV (`components/admin/team-qr-sheet-modal.tsx`, `adminGetTeamQrPasses`)** for existing learners. Generating a sheet resets team passwords (warned in UI).
  - **Bulk Magic Wands** (`adminBulkRefillTeamHearts`, `adminBulkAwardTeamPraiseXp`, pod-owner RBAC) plus roster search & "Needs ❤️" filter; contextual Family/Classroom wizard button; 2×2 mobile action grid.
  - **Team Settings:** Family vs Classroom mode in Create/Edit Team (`createPod(name, type)`), member remove (`×`), "Team" copy & navy buttons. `removePodMember` now enforces owner/Super-Admin and protects the owner.
  - **Polish:** 12px minimum font floor across admin cards; SVG Šahovnica replaces `🇭🇷` in `StudentBadgeModal`.

---
## [2026-10-25] - Streamline `/admin` into 3-Tab Parent & Educator Command Center & "Teams" Standard (CR-073)

### Added & Refined
- **[CR-073] ✅ IMPLEMENTED & VERIFIED - 3-Tab Parent & Educator Command Center, "Teams" Standardization, Heritage Navy Palette & SVG Šahovnica Badges:**
  - **3-Tab Interactive Command Center (`components/admin/admin-command-center.tsx` & `app/admin/page.tsx`):** Replaced the 8-section vertical scroll stack (~3,400px) and the 3 non-clickable "Action Hub Preview" cards with an interactive 3-tab workspace (`🪄 Team Roster & Magic Wand`, `🧠 Tricky Words & Prompts`, `⚙️ Team Settings & Setup Guide`) so `LearnerHealthCard` sits immediately above the fold on load.
  - **Dual-Role Parent + Teacher Team Switcher (`?podId=`):** Added the `Your Teams` switcher bar above the hero when a parent/educator manages multiple teams (e.g., `🏠 Family Team` + `🏫 Classroom Team`), dynamically scoping the KPI strip, learner roster, and tricky words analytics to the active team.
  - **Standardized "Teams" Terminology:** Unified mixed `"Pod"` / `"Circle"` copy across `/admin` and the marketing footer into **"Teams"** (`Family Team`, `Classroom Team`, `Team Code`, `Weekly Team Goal`).
  - **CroLingo Croatian Heritage Navy Palette:** Replaced legacy Duolingo green across `/admin` (`app/admin/page.tsx`, `components/admin/admin-command-center.tsx`, `components/admin/pod-management-card.tsx`, `components/admin/how-to-add-children-card.tsx`, `components/admin/learner-health-card.tsx`, `components/admin/tricky-words-card.tsx`) with National Heritage Navy (`#1E3A8A` / `blue-900`), Croatian Blue (`#2563EB` / `blue-600`), and the 2-row Croatian Šahovnica header ribbon.
  - **Eliminated Windows `"HR"` Flag Emoji Fallbacks:** Replaced raw Unicode `🇭🇷` regional indicator flag emojis across `app/admin/page.tsx`, `app/(marketing)/header.tsx`, `app/(marketing)/page.tsx`, `components/sidebar.tsx`, `components/mobile-header.tsx`, `components/admin/tricky-words-card.tsx`, and `components/admin/learner-health-card.tsx` with crisp inline SVG Croatian Šahovnica checkerboard crests.
  - **Repeatable `/ux-spike` Skill (`.agents/skills/ux-spike/SKILL.md`):** Added reusable workspace skill for performing critical UX/UI webpage audits paired with interactive Generative UI redesign prototypes.

---

## [2026-10-25] - Backlog Clearance Release: Quiz Heart Mechanics, Multi-Word Audio Integrity, Pod-Scoped Analytics & Teacher Classroom Setup Wizard (BUG-025 to BUG-027, CR-066 to CR-072)

### Fixed & Refined
- **[BUG-025] ✅ RESOLVED & VERIFIED - Immediate Practice Prompt When Losing Final Heart (`1 -> 0`):**
  - Updated `reduceHearts` (`actions/user-progress.ts`) to return `{ hearts: newHearts, depleted: newHearts === 0 }` when a wrong answer depletes a learner's final heart.
  - Updated `app/lesson/quiz.tsx` to immediately invoke `openHeartsModal()` when `response?.depleted || nextHearts === 0`, eliminating the extra wasted guess at `0` hearts.
- **[BUG-026] & [CR-068] ✅ IMPLEMENTED & VERIFIED - Deferred Completion Screen Heart Rewards (`+1` Standard Lesson, `+3` Super Izazov):**
  - Updated `upsertChallengeProgress` (`actions/challenge-progress.ts`) to award `+1 Heart` on standard lesson completion (`L1–L3`) and `+3 Hearts` on Unit Boss Quest (`Super Izazov`, `L4`) completion (capped at `5`), strictly when `isLessonCompletingNow` is true.
  - Updated `app/lesson/quiz.tsx` to queue `pendingCompletionReward` on the final challenge and apply `setHearts` + celebratory toast only upon transitioning into the completion screen (`!challenge`).
- **[BUG-027] ✅ RESOLVED & VERIFIED - Multi-Word Croatian Phrase Audio Integrity (`114` New Neural MP3s & `117` DB Mappings):**
  - Created `scripts/fix-multiword-audio.ts` and generated `114` full-phrase Croatian neural `.mp3` files (`hr-HR-GabrijelaNeural` via `edge-tts`), including regenerating `toplo_more.mp3` and adding dedicated audio for phrases like `"Plavo more"`, `"Gledam more"`, `"Toplo sunce"`, `"Crvena jabuka"`, `"Topli kruh"`, etc.
  - Updated `117` distinct multi-word phrase `audio_src` pointers in Neon `challenge_options` and added a permanent multi-word phrase audio slug parity check to `scripts/audit-curriculum-rules.ts`.

### Added
- **[CR-067] ✅ IMPLEMENTED & VERIFIED - Lesson 1 Audio-to-Image Discovery Prompt (`app/lesson/quiz.tsx`):**
  - Passed `lessonOrder={lesson.order}` from `app/lesson/page.tsx` and `app/lesson/[lessonId]/page.tsx` into `<Quiz />`.
  - Added the `"🔊 Poslušaj i poveži (Listen & Connect)"` prompt banner above the challenge cards in Lesson 1 of every unit (`lessonOrder === 1`) to encourage learners to tap and bind Croatian pronunciation to each illustration before visual scaffolding fades in Lessons 2–4.
- **[CR-066] ✅ IMPLEMENTED & VERIFIED - Scope Tricky Words Analytics & Parent Dashboard Metrics by Family Pod:**
  - Updated `getTrickyWordsAnalytics(userIds?: string[])` (`db/queries.ts`) to filter `challengeMistakes` and `challengeProgress` strictly to the learners in the parent's pod(s), returning clean zeroed metrics (`0` mistakes, `0` completed, `Upcoming` units) when a new parent has no learner activity yet.
  - Replaced hardcoded Zgomba family copy (`"All 3 Sisters Practicing"`, `"where the sisters used hearts"`, `"the girls"`, default `740` XP) in `app/admin/page.tsx` and `components/admin/tricky-words-card.tsx` with dynamic pod learner counts and inclusive family copy.
- **[CR-069] to [CR-072] ✅ IMPLEMENTED & VERIFIED - Teacher & Classroom Setup Wizard Epic (`Učionica` Onboarding):**
  - **CR-069:** Updated `updatePodSettings` (`actions/pod.ts`) to support `type: "classroom"` (`50`-learner capacity), added classroom weekly XP goal tiers (`3,000`, `5,000`, `10,000 XP`), and created `lib/classroom-roster.ts` + `tests/unit/classroom-roster.test.ts` with Croatian diacritic-safe bulk roster parsing (`parseBulkClassroomRoster`), collision-free username generation, PIN generation, and round-robin Croatian mascot assignment.
  - **CR-070:** Built `TeacherSetupWizardModal` (`components/admin/teacher-setup-wizard-modal.tsx`, Steps 1 & 2) with Quick Paste Roster textarea, editable 35-student Roster Preview table, chunked batch provisioning (`createMultipleChildAccounts` in batches of 5 with live progress bar), and `"🏫 Classroom Wizard →"` launch button in `components/admin/how-to-add-children-card.tsx`.
  - **CR-071:** Implemented the Teacher Print Kit in Step 3 featuring **8-Up Paginated Lanyard QR Badges** (`2×4` grid per page with `print:break-after-page`), a **1-Page Teacher Master Roster Key** with desk backup QR codes, and 1-click **CSV Gradebook Export** (`formatClassroomRosterCsv`).
  - **CR-072:** Implemented the **Full-Screen Smartboard / Projector Join Slide** and **Shared Classroom iPad Cart Guide** in Step 4.

---

## [2026-10-25] - Symmetrical Croatian Šahovnica Header Ribbon (CR-065)

### Fixed & Refined
- **[CR-065] ✅ IMPLEMENTED & VERIFIED - Symmetrical Croatian Šahovnica Header Ribbon (`app/(marketing)/header.tsx`):**
  - Resolved the vertical asymmetry (`8px` top row vs. `5px` clipped bottom row + bottom border bleed) caused by Tailwind's `box-sizing: border-box` subtracting `3px` of border thickness from the `16px` (`h-4`) checkerboard element.
  - Moved the top/bottom framing borders (`border-y border-slate-200`) to an outer wrapper container and rendered `div[title="Hrvatska Šahovnica"]` as a pure, borderless `16px` (`h-4`) strip backed by a `crispEdges` SVG tile (`8px × 8px` red `#DC2626` and white `#FFFFFF` squares across both rows).

---

## [2026-10-25] - Fix New Parent Sign-Up Client Exception & Modal Portal Collision (CR-064)

### Fixed & Refined
- **[CR-064] ✅ IMPLEMENTED & VERIFIED - Fix New Parent Sign-Up Client Exception & Modal Portal Collision:**
  - **Resolved Clerk vs. Radix Portal Collision (`Blocked aria-hidden` & `removeChild`):** Updated `components/auto-join-pod.tsx` to blur any residual focused element inside `.cl-modalBackdrop` and wait for Clerk's modal portal to unmount before mounting Radix's `ParentalGateModal`, and replaced `router.replace("/learn")` with `window.history.replaceState` to prevent concurrent React tree transitions during modal mount.
  - **Safe Radix Dialog Unmount Before `/admin` Transition:** Updated `components/modals/parental-gate-modal.tsx` and `components/modals/role-onboarding-modal.tsx` to close the Radix dialog first and allow `150ms` for portal cleanup before navigating across layouts (`(main)/layout.tsx` $\rightarrow$ `/admin`).
  - **Safe Initial `user_progress` Provisioning & Query Preservation:** Added `provisionDefaultLearnerProgress` in `actions/user-progress.ts` (avoiding illegal `revalidatePath` calls during Server Component render in `app/(main)/learn/page.tsx`, adding the missing `.where(eq(userProgress.userId, userId))` clause, and preserving `?intent=parent` / `?join=CODE` query parameters).
  - **Automatic Family Pod Provisioning & Parent Routing on `/admin`:** Updated `app/(marketing)/header.tsx` (`afterSignUpUrl="/learn?intent=parent"`) and `app/admin/page.tsx` to redirect signed-in non-admins to `/learn?intent=parent` and auto-provision a Family Circle pod if a verified parent arrives on `/admin` without an owned pod yet.

---

## [2026-10-25] - Landing Page Šahovnica Banner Polish & Blue Primary CTA (CR-063)

### Added & Refined
- **[CR-063] ✅ IMPLEMENTED & VERIFIED - Landing Page Šahovnica Banner Polish & Blue Primary CTA:**
  - Upgraded the Croatian checkerboard (`Šahovnica`) ribbon in `app/(marketing)/header.tsx` from `h-2` (`8px` height with compressed `4px` checks) to a wider, crisp `h-4` (`16px` height with balanced `8px × 8px` red `#DC2626` and white `#FFFFFF` checks across 2 rows), framed with Croatian Heritage Navy bottom border (`border-b-2 border-blue-900/20`).
  - Restyled the primary `"I Already Have an Account"` button (and signed-in `"Continue Learning / Open Parent Center"` CTA) in `app/(marketing)/page.tsx` from green (`bg-green-600`) to Croatian Blue (`bg-blue-600 hover:bg-blue-700 border-b-4 border-blue-800 text-white`) to harmonize with the `CroLingo` wordmark and `Bok!` headline.
  - Updated the header `"Parent Portal →"` hover accent to blue (`hover:text-blue-800 hover:bg-blue-50 hover:border-blue-200`).
  - Fixed the desktop (`lg:flex-row`) hero illustration container in `app/(marketing)/page.tsx` by setting explicit responsive widths (`w-[320px] sm:w-[440px] lg:w-[480px]`) and `width={500} height={450}` on `<Image src="/pasko-hero.jpg" />` so the left hero illustration never collapses to `0px` width.

---

## [2026-10-25] - Automatic Daily Overnight 5-Heart Top-Up (CR-062)

### Added & Refined
- **[CR-062] ✅ IMPLEMENTED & VERIFIED - Automatic Daily Overnight 5-Heart Top-Up:**
  - Added `lastHeartRefillDate` (`last_heart_refill_date`) column to `user_progress` in `db/schema.ts` and migrated Neon production database.
  - Created `evaluateDailyHeartRefill` in `lib/heart-refill.ts` enforcing a strict **once-per-calendar-day** (`YYYY-MM-DD`) 5-heart top-up invariant while preserving Super Izazov bonus hearts (`> 5`) and keeping same-day manual parent refills (`adminRefillHearts`) and Practice-to-Earn (`CR-002`) intact.
  - Wired deterministic lazy morning evaluation into `getUserProgress` (`db/queries.ts`) and the Parent Center roster (`app/admin/page.tsx`).
  - Added overnight batch script `scripts/daily-heart-refill.ts` (`npm run hearts:refill`) and scheduled GitHub Actions cron workflow `.github/workflows/daily-heart-refill.yml` (`06:00 UTC` / `2:00 AM EDT`).
  - Added 6 unit tests in `tests/unit/heart-refill.test.ts` (all passing in `2ms`).

---

## [2026-10-25] - Epic: Automated Testing Suite & CI Quality Gate (CR-057 to CR-061)

### Added & Refined
- **[CR-057] ✅ IMPLEMENTED & VERIFIED - Vitest Test Runner Setup & Core Utility Unit Tests (`tests/unit/`):**
  - Configured `vitest.config.ts` and `vitest.setup.ts` with `@/*` path alias resolution and JSDOM environment.
  - Extracted shared `generateRandomPodCode` into `lib/pod-code.ts` and validated 100% exclusion of ambiguous characters (`0`, `O`, `1`, `I`) across a 100,000-iteration Monte Carlo stress test (`tests/unit/pod-code.test.ts` & `tests/adversarial/m1-stress.test.ts`).
  - Added boundary unit tests for `lib/streak.ts` (consecutive day increments, same-day idempotency, streak reset, DST transitions), `lib/theme-registry.ts` (Worlds 1–4 stage mappings for Units 1–20), `lib/tts.ts`, and `lib/utils.ts`.
- **[CR-058] ✅ IMPLEMENTED & VERIFIED - React Testing Library & Modal/Component State Tests (`tests/component/`):**
  - Implemented JSDOM component tests verifying `Card` 2×2 grid layout and long Croatian string wrapping (`break-words`, zero CSS `truncate` ellipsis).
  - Tested `AddMemberToPodModal` multi-select checkbox state, "Select All" / "Deselect All" filtering, and dynamic button labels (`"Add X Users to Pod"`).
  - Tested `ParentSetupWizardModal` 4-step stepper navigation and `ProfileSwitcherModal` session switching.
- **[CR-059] ✅ IMPLEMENTED & VERIFIED - Server Action RBAC & Transaction Integration Tests (`tests/integration/`):**
  - Implemented mocked Clerk authentication and Drizzle ORM AST query verification across `tests/integration/server-actions-rbac.test.ts` and `tests/integration/batch-account-rollback.test.ts`.
  - Upgraded `createMultipleChildAccounts` in `actions/child-account.ts` with duplicate username detection and atomic rollback (deleting partially created Clerk users and DB rows if any sibling in a batch fails).
  - Verified unauthorized callers receive explicit rejection across admin and pod-owner server actions.
- **[CR-060] ✅ IMPLEMENTED & VERIFIED - Playwright Multi-Viewport E2E Testing (`e2e/` & `playwright.config.ts`):**
  - Configured `playwright.config.ts` targeting 3 device viewports: `Desktop Chrome` ($1280 \times 720$), `iPad Safari (10.2")` ($810 \times 1080$), and `Mobile` ($390 \times 844$).
  - Authored 99 end-to-end tests across `e2e/smoke.spec.ts`, `e2e/qr-login.spec.ts`, `e2e/lesson-quiz.spec.ts`, `e2e/practice-recharge.spec.ts`, and `e2e/real-world-scenarios.spec.ts`.
- **[CR-061] ✅ IMPLEMENTED & VERIFIED - GitHub Actions CI Quality Gate Automation (`.github/workflows/ci.yml`):**
  - Created 4-job GitHub Actions workflow (`audit-and-typecheck`, `unit-and-integration-tests`, `e2e-smoke-tests` with Next.js production build pre-step, and `production-build`) triggered on push and pull requests to `main`.
  - Total test coverage: **312 automated tests** (213 Vitest unit/component/integration + 99 Playwright multi-viewport E2E tests) passing at 100%.

---

## [2026-10-25] - Epic: Seamless Parent Onboarding & Family Fast Pass Walkthrough (CR-053 to CR-056)

### Added & Refined
- **[CR-053] ✅ IMPLEMENTED & VERIFIED - Guided Parent Onboarding Stepper Modal (`ParentSetupWizardModal`):**
  - Created full-screen 4-step wizard container in `components/admin/parent-setup-wizard-modal.tsx` with responsive progress bar, step indicators, and smooth state transitions.
  - Step 1 guides parents in configuring their Family Circle name with weekly 1,000 XP celebration meter target.
  - Added hero launch trigger `"🚀 Launch Setup Wizard →"` in `HowToAddChildrenCard` header.
- **[CR-054] ✅ IMPLEMENTED & VERIFIED - Rapid Sibling Provisioning with Heritage Mascot Avatars:**
  - Implemented Step 2 inline multi-child form allowing parents to add 1 to 5 siblings simultaneously with First Names and auto-generated usernames (`luka10`, `mia_hr`).
  - Added visual 1-click Mascot Avatar picker featuring Paško the Dalmatian, Luka Modrić caricature, Mia the Folk Dancer, Matija the Little Knight, Roko, and Delfi.
  - Integrates with `createMultipleChildAccounts` server action in a single round-trip with zero emails required (COPPA compliant).
- **[CR-055] ✅ IMPLEMENTED & VERIFIED - Unified Multi-Badge "Family Fridge Sheet" with Vector QR Codes:**
  - Implemented Step 3 multi-badge grid formatting all sibling badges side-by-side with Croatian red-white-blue checkerboard top ribbons, mascot avatars, and vector scannable QR codes.
  - Added `@media print` CSS rules in `app/globals.css` ensuring clean multi-badge printing for refrigerator or desk reference.
  - Added one-click `"Copy All Login Links"` to clipboard for air-dropping or messaging credentials.
- **[CR-056] ✅ IMPLEMENTED & VERIFIED - Living Room Tablet Handoff Guide & First-Login Launchpad:**
  - Implemented Step 4 visual tutorial for parents detailing **Method A (Instant Camera QR Scan)** and **Method B (1-Tap Profile Switcher)** for shared home iPads and tablets.
  - Added direct action links into Parent Dashboard and learning path preview.

---

## [2026-10-24] - Student QR Badge Generation & Persistent Fast Pass (BUG-024)

### Fixed & Refined
- **[BUG-024] ✅ RESOLVED & VERIFIED - Student QR Badge Generation, Parent Center Badge Viewer & 1-Tap Login:**
  - **Issue Identified:** Users viewing the "Tko danas uči?" (Who is learning today?) shared tablet switcher modal were prompted with a `"SCAN STUDENT BADGE / QR CODE"` button, but had no way of knowing where to get the badge. Furthermore, `AddChildModal` only displayed text credentials without rendering the actual QR Code, and the Parent Center had no persistent way to view or print student badges for existing learners.
  - **Printable Student Fast Pass in `AddChildModal`:**
    - Integrated `qrcode` engine to dynamically generate crisp base64 QR codes encoding `https://<domain>/qr-login?u=<username>&p=<password>`.
    - Styled the credentials screen into an authentic "CroLingo Fast Pass" student badge featuring the Croatian checkerboard top stripe, student avatar, student name, scannable QR code, and dedicated print action.
    - Added `@media print` CSS rules in `app/globals.css` ensuring clean 380px centered badge card output when printed.
  - **Persistent Student Badges in Parent Center (`StudentBadgeModal` & `LearnerHealthCard`):**
    - Added `"QR Badge 🪪"` action button next to each child in the Parent Center learner roster.
    - Created `components/admin/student-badge-modal.tsx` backed by `adminGetOrResetStudentQrPass(targetUserId)` in `actions/child-account.ts`, allowing parents to view, copy, print, or regenerate student QR badges anytime.
  - **Profile Switcher Guidance & Fast Pass Optimizations:**
    - Added friendly parent callout beneath the scan button in `components/modals/profile-switcher-modal.tsx`: *"Need a badge? Parents can view and print student QR passes anytime in the Parent Center."*
    - Optimized `app/qr-login/page.tsx` with **Smart Session Reuse**: if the learner's session already exists on the shared tablet, it switches instantly (<200ms) without sending redundant network auth requests.
    - Added direct navigation to Parent Center for parents who navigate to `/qr-login` directly without query parameters.

---

## [2026-10-24] - Multi-Select User Assignment in AddMemberToPodModal (BUG-023)

### Fixed & Refined
- **[BUG-023] ✅ RESOLVED & VERIFIED - Multi-Select User Assignment & Batch Enrollment in Pods:**
  - **Issue Identified:** When assigning learners or family members to a pod in the Admin / Pod Management portal, `AddMemberToPodModal` only permitted selecting a single user via circular radio buttons. Administrators onboarding multiple children or students into a classroom or family pod had to reopen the modal repeatedly for each individual user.
  - **Multi-Select State & UI Controls:**
    - Upgraded modal selection state from `selectedUserId: string | null` to `selectedUserIds: string[]`.
    - Replaced radio selection circles with high-contrast squircle checkboxes (`rounded-md`, green with bold checkmark icon when selected, subtle border when unselected).
    - Added "Select All" / "Deselect All" one-click action that automatically filters out existing pod members.
    - Added live counter pill badge (`X selected`) next to available count.
    - Updated modal footer button dynamically: `"Add to Pod"` when 0 or 1 user selected, `"Add X Users to Pod"` when multiple users selected.
    - Replaced generic placeholder avatar fallback with Paško (`/avatars/pasko.png`).
  - **Batch Server Action Engine:**
    - Implemented `adminAddUsersToPod(podId, targetUserIds, role)` in `actions/pod.ts`.
    - Validates caller permissions (pod owner or super-admin), validates target pod existence, loops idempotently over all target users (updating role if already present, inserting into `pod_members` if new), and revalidates `/admin`, `/leaderboard`, and `/learn`.
  - **Interactive Mockup & Previews:**
    - Authored high-fidelity Generative UI widget `add_user_to_pod_multiselect_preview.html`.
    - Rendered pixel-perfect $565\times822\text{ px}$ screenshot mockup `add_user_to_pod_multiselect_mockup.png`.

---

## [2026-10-24] - Purge "ROKO" & "DELFI" Printed Names Inside Avatar Assets (BUG-022)

### Fixed & Refined
- **[BUG-022] ✅ RESOLVED & VERIFIED - Complete Elimination of Name Banners Inside Roko & Delfi Avatars:**
  - **Issue Identified:** While subtitle text was addressed, the bold printed character name banners (*"ROKO"* and *"DELFI"*) on the concept sheet sat directly between $Y = [625, 650]$. Because the previous crop boundary terminated at $Y = 652$, the names were still being drawn right below Roko's feet and Delfi's splash inside their images.
  - **Root Cause & Fix:** Raised the source crop floor strictly to $Y = 590$, which is $35\text{px}$ above the name text and captures 100% of Roko's yellow feet ($Y \le 585$) and Delfi's splash ($Y \le 586$).
  - **Verification:** Pixel-density scan across $Y \in [390, 511]$ confirms **0 black text pixels** in `roko.png` and `delfi.png`.
  - **Updated Previews:** Re-rendered `avatar_centering_comparison.png`, `add_child_modal_mockup_wider.png`, and `add_child_modal_wider_preview.html`.

---

## [2026-10-24] - Purge Residual Bottom Caption Text Under Roko & Delfi (BUG-021)

### Fixed & Refined
- **[BUG-021] ✅ RESOLVED & VERIFIED - Complete Removal of Bottom Caption Text Under Roko and Delfi:**
  - **Issue:** Fine subtitle text from the concept art sheet was faintly captured beneath Roko's yellow feet and Delfi's splash at the base of their circular badges.
  - **Root Cause Analysis:** On the concept art sheet, character illustrations end at $Y = 652$, while subtitle captions are printed between $Y = 665$ and $Y = 690$. The previous bounding box ($Y \le 695$) captured this bottom text strip.
  - **Correction Pipeline:** Hard-clamped the vertical crop window to $Y = 652$ (strictly below feet/splash and above subtitle text). Re-scaled and centered characters with $76\text{px}$ of solid `#FFFFFF` margins top and bottom. Pixel scan confirms 0 non-white pixels below $Y = 437$.
  - **Updated Previews:** Re-rendered `avatar_centering_comparison.png`, `add_child_modal_mockup_wider.png`, and `add_child_modal_wider_preview.html`.

---

## [2026-10-24] - Matija Chin & Lower Jaw Clipping Remediation (BUG-020)

### Fixed & Refined
- **[BUG-020] ✅ RESOLVED & VERIFIED - Chin Clearance & Vertical Balance for Matija, Luka & Mia:**
  - **Matija Chin Preservation:** Diagnosed that Matija's chin sat at $Y = 511$ on the $512\times512$ canvas. Because circular masks curve upward towards the bottom pole, any feature below $Y = 460$ was being clipped. Re-scaled Matija to $385\text{px}$ height, placing his chin at $Y = 400$ ($102\text{px}$ clearance from bottom circular rim) and his feather plume at $Y = 55$ ($50\text{px}+$ clearance from top).
  - **Preventative Adjustments for Luka & Mia:** Proactively adjusted Luka and Mia to ensure their chins end at $Y \approx 424$ with $88\text{px}+$ clearance from the canvas bottom edge, preventing circular clip artifacts.
  - **Updated Previews:** Re-rendered `add_child_modal_mockup_wider.png`, `avatar_centering_comparison.png`, and `add_child_modal_wider_preview.html`.

---

## [2026-10-24] - Complete Headwear Visibility & Full-Body Roko Scaling (BUG-019)

### Fixed & Refined
- **[BUG-019] ✅ RESOLVED & VERIFIED - Full Headwear Visibility for Mia & Matija, Shrunk Roko Avatar:**
  - **Mia Floral Headband (*Vijenac*):** Expanded crop box from $255\text{px}$ to $370\text{px}$, providing $31\text{px}$ of clean headroom so her entire floral garland, ribbons, and sweet smile are completely visible and centered inside the circle.
  - **Matija Alkar Hat (*Kalpak* & Feather Plume):** Expanded crop box to $390\text{px}$, ensuring his iconic tall black Alkar tournament cap and white feather plume are fully framed without any clipping at the top.
  - **Luka Modrić Caricature:** Expanded crop box to $350\text{px}$ with $38\text{px}$ of headroom, framing his blonde hair, black headband, eyes, and Croatian #10 collar.
  - **Full-Body Roko Seagull:** Instead of an aggressive close-up, scaled down the complete full-body illustration of Roko (blue sailor cap, white body, yellow beak, striped scarf, wings, and yellow feet) centered with $74\text{px}$ margins, fitting his entire character neatly inside the circle on a pure `#FFFFFF` background.
  - **Updated Previews:** Re-rendered `add_child_modal_mockup_wider.png`, `avatar_centering_comparison.png`, and `add_child_modal_wider_preview.html`.

---

## [2026-10-24] - Mascot Avatar Optical Centering in Circular Frames (BUG-018)

### Fixed & Refined
- **[BUG-018] ✅ RESOLVED & VERIFIED - Optical Centering of Luka, Mia, Matija, Roko, and Delfi:**
  - **Issue:** Unlike Paško (which was rendered as a dedicated face portrait centered at $(512, 512)$), Luka, Mia, Matija, Roko, and Delfi were noticeably lopsided or riding against the edges in circular frames.
  - **Root Cause Analysis:** Crops were previously centered on full-body centroids or displaced by tall headwear (Matija's feather plume shifted his face down/left by 88px; Luka's golden hair shifted his face up by 27px; Delfi's curved tail shifted his smiling face 24px left).
  - **Correction Pipeline:** Re-calibrated crop coordinate windows directly onto the facial centroid (eyes, nose, smile). Circular centroid offset analysis now confirms:
    - **Luka:** $(-2\text{ px}, -1\text{ px})$ offset (virtually dead center).
    - **Mia:** $(-3\text{ px}, +3\text{ px})$ offset.
    - **Matija:** $(-2\text{ px}, -3\text{ px})$ offset.
    - **Roko:** $(-4\text{ px}, +2\text{ px})$ offset.
    - **Delfi:** $(-6\text{ px}, -2\text{ px})$ offset.
  - **Asset Updates:** Re-exported `public/avatars/luka.png`, `mia.png`, `matija.png`, `roko.png`, `delfi.png` and refreshed the modal preview mockup.

---

## [2026-10-24] - Wider Modal Dimensions & Responsive Avatar Grid for AddChildModal (CR-052)

### Enhanced & Modernized
- **[CR-052] ✅ RESOLVED & VERIFIED - Spacious Modal Design & Responsive Avatar Grid:**
  - **Expanded Modal Width:** Upgraded [`components/admin/add-child-modal.tsx`](file:///c:/Users/phili/Documents/phils_repo/components/admin/add-child-modal.tsx) from narrow `max-w-md` (448px) to roomy `sm:max-w-2xl` (672px / `max-w-[95vw]` on mobile), giving child onboarding a premium, tablet- and desktop-friendly canvas.
  - **9-Column Mascot Selector Grid:** Transformed crowded flex-wrap chips into a structured `grid grid-cols-5 sm:grid-cols-9 gap-2.5` layout with larger 52px avatar circles, character name labels beneath each mascot, and a dynamic "Selected: Mascot Name" pill badge.
  - **Two-Column Form Flow:** Arranged "Child's First Name" and "Username" side-by-side in a balanced 2-column grid (`sm:grid-cols-2`), eliminating vertical scrolling on desktop viewports.
  - **Interactive Mockup & Comparison:** Generated an interactive Generative UI comparison widget and high-resolution composite preview showing both modes.

---

## [2026-10-24] - Mascot Avatar Framing Polish, Text Banner Removal & Modal Mockup (CR-051)

### Fixed & Refined
- **[CR-051] ✅ RESOLVED & VERIFIED - Avatar Tight Portrait Reframing & Asset Polish:**
  - **Text Banner Removal:** Re-cropped `roko.png` and `delfi.png` below the concept sheet heading lines, completely eliminating the stray *"Roko The Adriatic Seagull"* and *"Delfi The Island Dolphin"* text headers.
  - **Uniform 80% Frame Fill:** Re-centered and scaled Luka (golden locks & #10 collar), Mia (floral *vijenac* & braids), and Matija (Alkar *kalpak* & face) so that all character faces fill 78–85% of the circular frame, matching Paško's visual weight.
  - **Pure White Background Normalization:** Remapped the cream background of Roko and Delfi to pure solid white (`#FFFFFF`) to seamlessly blend with the avatar picker container.
  - **High-Fidelity $572\times788$ Mockup:** Generated a pixel-perfect mockup of `AddChildModal` matching the user's exact screen dimensions.

---

## [2026-10-24] - Epic 2: Production Security Hardening & Vulnerability Remediation (CR-045, CR-046, CR-047, CR-048)

### Security & Hardening
- **[CR-045] ✅ IMPLEMENTED & VERIFIED - Restrict Curriculum APIs (`/api/*`) to Super-Admin Only:**
  - Audited all 10 REST API route files (`/api/courses`, `/api/units`, `/api/lessons`, `/api/challenges`, `/api/challengeOptions`).
  - Replaced `isAdmin()` with `isSuperAdmin()` on all endpoints, ensuring parent accounts cannot delete courses, alter challenges, or tamper with curriculum data. Non-super-admins receive `403 Forbidden`.
- **[CR-046] ✅ IMPLEMENTED & VERIFIED - Enforce Pod Ownership in Parent Magic Wand Overrides:**
  - Implemented `verifyParentCanManageLearner()` relational guard in [`actions/admin-overrides.ts`](file:///c:/Users/phili/Documents/phils_repo/actions/admin-overrides.ts).
  - Parents can now only execute heart refills (`adminRefillHearts`), streak protections (`adminProtectStreak`), and praise XP awards (`adminAwardPraiseXp`) for learners enrolled in a pod that the parent explicitly owns. Super-Admins retain platform-wide administrative authority.
- **[CR-047] ✅ IMPLEMENTED & VERIFIED - Remove Wildcard CORS & Enforce Security Headers + Zero Secrets in Git:**
  - Hardened [`next.config.mjs`](file:///c:/Users/phili/Documents/phils_repo/next.config.mjs): removed open `Access-Control-Allow-Origin: *` wildcard from internal APIs; added standard defensive HTTP headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`).
  - Purged hardcoded administrator emails and Clerk user IDs from [`lib/admin.ts`](file:///c:/Users/phili/Documents/phils_repo/lib/admin.ts), sourcing identities dynamically from private environment variables (`SUPER_ADMIN_EMAILS`, `SUPER_ADMIN_USER_IDS`).
- **[CR-048] ✅ IMPLEMENTED & VERIFIED - Classroom-Aware Capacity & Velocity Protection:**
  - Added tiered pod member capacity checks in [`actions/child-account.ts`](file:///c:/Users/phili/Documents/phils_repo/actions/child-account.ts): Family pods capped at 15 learners; Classroom pods accommodate up to 50 students.
  - Implemented hourly creation velocity limits (maximum 60 accounts/hour) to protect Clerk API quotas from automated script loops while supporting real-world classroom onboarding.

---

## [2026-10-24] - Remove Shop from Sidebar Navigation & Codify Anti-Regression Rule (CR-050)

### Fixed & Refined
- **[CR-050] ✅ RESOLVED & VERIFIED - Prune "Shop" Sidebar Link & Establish Safeguards:**
  - **Eliminated Errant Navigation Link (`components/sidebar.tsx`):** Removed the inadvertently committed `<SidebarItem label="Shop" href="/shop" iconSrc="/shop.svg" />`.
  - **Regression Root Cause Audit:** Identified that "Shop" was accidentally reintroduced during commit `7ffa92f` (Epic 1 onboarding refactor) when wiring `ParentCenterSidebarItem` and `SwitchProfileButton`.
  - **Permanent Governance Safeguard (`.agents/rules/governance.md` & `docs/GOVERNANCE.md`):** Formally codified Rule 5 prohibiting developers and AI agents from adding `/shop` to the navigation unless explicitly requested by the user, preserving the integrity of the "Practice to Earn a Heart" active retrieval model.

---

## [2026-10-24] - Croatian Heritage Avatar Collection: Luka Modrić, Mia, Matija, Roko & Delfi (CR-049)

### Added & Refined
- **[CR-049] ✅ IMPLEMENTED & VERIFIED - CroLingo Heritage Avatar Collection:**
  - **Asset Generation & Cropping:** Processed and exported 6 high-resolution 512×512 circular-ready PNG avatars under [`public/avatars/`](file:///c:/Users/phili/Documents/phils_repo/public/avatars):
    - `luka.png`: Young Luka Modrić caricature in #10 *šahovnica* jersey with golden curtain locks and black athletic headband.
    - `mia.png`: Traditional Northern Croatian folk dancer in embroidered puffed blouse, red vest, and floral *vijenac*.
    - `matija.png`: Little *Sinjska Alka* knight in navy velvet vest, golden embroidery, and tall feather plume *kalpak*.
    - `pasko.png`: Lead Dalmatian puppy mascot with checkerboard ear and golden medallion collar.
    - `roko.png`: Adriatic seagull in striped sailor scarf (*mornarska majica*) and captain cap.
    - `delfi.png`: Island dolphin with blushing cheeks and checkerboard neckerchief.
  - **UI Integration in `AddChildModal` (`components/admin/add-child-modal.tsx`):**
    - Expanded `AVATAR_OPTIONS` from 6 to 9 options, enabling parents to choose any of the authentic heritage characters when provisioning child accounts.
    - Upgraded selector container to `flex flex-wrap items-center gap-2.5` with active green ring highlights and hover animations.
  - **Design System Documentation (`docs/5. DESIGN_SYSTEM.md`):** Formalized the Croatian Heritage Avatar Roster in Section 5.2.

---

## [2026-10-24] - Epic 1: Seamless Onboarding, Parent Intent Routing & Shared Tablet Switcher (CR-042, CR-043, CR-044)

### Added & Refined
- **[CR-042] ✅ IMPLEMENTED & VERIFIED - Frictionless "Learner by Default" Onboarding & Parental Gate:**
  - **Direct-to-Lesson Entry:** Updated `actions/user-progress.ts` to assign new signups `role: "learner"` by default (replacing `"unassigned"`), dropping learners directly onto Unit 1, Lesson 1 with 0 blocking modal popups (`initialOpen={false}` in `app/(main)/layout.tsx`).
  - **Child-Proof Parental Gate (`ParentalGateModal`):** Implemented randomized 2-digit multiplication challenges in `components/modals/parental-gate-modal.tsx` backed by `store/use-parental-gate-modal.ts`. Non-admin accounts attempting to access "Parent Center" from the sidebar must pass the gate.
  - **Dynamic Parent Role & Pod Promotion:** Implemented `unlockParentAccess()` server action in `actions/family-onboarding.ts` that promotes authenticated learners to `role: "parent"` and provisions a default Family Pod when they solve the gate.
  - **Auto-Join Pod Link Handler (`AutoJoinPod`):** Implemented client component in `components/auto-join-pod.tsx` detecting `?join=CODE` and `?intent=parent` query parameters to smoothly connect kids to family pods without friction.

- **[CR-043] ✅ IMPLEMENTED & VERIFIED - Parent Intent Routing, Multi-Child Provisioning & Family Cards:**
  - **Parent Intent Marketing Gate:** Added dedicated secondary CTA on landing page (`app/(marketing)/page.tsx`) linking to `/learn?intent=parent`, ensuring parents are directed directly into Family Pod setup.
  - **Batch Child Provisioning Action (`createMultipleChildAccounts`):** Implemented batch account creation in `actions/child-account.ts` allowing parents to provision up to 5 child profiles simultaneously in a single transaction.
  - **Printable Family Passport Card:** Added multi-child creation tab and styled printable credentials card with `window.print()` support in `components/admin/add-child-modal.tsx` so parents can easily print usernames and passwords for refrigerator/desk reference.

- **[CR-044] ✅ IMPLEMENTED & VERIFIED - Shared iPad Profile Switcher ("Netflix for Croatian") & Student QR Logins:**
  - **Multi-Session Tablet Profile Switcher (`ProfileSwitcherModal`):** Created `components/modals/profile-switcher-modal.tsx` utilizing Clerk's client multi-session SDK (`client.sessions`, `setActive`) for instant 1-tap switching between siblings on shared iPads/tablets without entering credentials.
  - **Sidebar Quick Switch Trigger:** Added `SwitchProfileButton` and integrated with `components/sidebar.tsx` footer for immediate access.
  - **Fast Pass QR Badge Login Route (`/qr-login`):** Built instant camera QR badge login page in `app/qr-login/page.tsx` and whitelisted in `middleware.ts` public routes for single-scan automated login on shared classroom and home tablets.

---

## [2026-10-24] - Fix Option Text Truncation in Compact SELECT Tiles (BUG-017)

### Fixed & Refined
- **[BUG-017] ✅ RESOLVED & VERIFIED - Option Text Ellipsis Truncation in SELECT Challenges:**
  - **Dual-Mode Challenge Grid (`app/lesson/challenge.tsx`):** Added `hasImages` detection (`options.some(o => Boolean(o.imageSrc))`).
    - For text-only `SELECT` questions (`hasImages === false`), replaced desktop 4-across packing (`lg:grid-cols-[repeat(auto-fit,minmax(0,1fr))]`) with `grid-cols-1 sm:grid-cols-2`.
    - Restored the balanced **2×2 grid layout** on desktop and tablet, expanding option card width from ~140px to ~294px and providing 186px+ of dedicated text width.
    - Preserved full-width 1-column layout on mobile (`< sm`), preventing cramped text on small phone viewports.
  - **Eliminated CSS `truncate` in Card Labels (`app/lesson/card.tsx`):**
    - Replaced `truncate` with `break-words leading-snug` (and `leading-tight` for image cards).
    - Enabled natural line wrapping so that multi-word Croatian phrases ("Kako si?", "Laku noć", "Dobar dan", "Doviđenja") are 100% visible and never replaced by ellipsis (`...`).
    - Added `flex-1` to text containers in `ASSIST` and compact text `SELECT` cards to allow labels to claim all available space between the keyboard hotkey badge and speaker button.

---

## [2026-10-24] - Standardize Numbered Documentation Structure (1–9 Hierarchy) (CR-041)

### Added & Refined
- **[CR-041] ✅ IMPLEMENTED & VERIFIED - Numbered Documentation Hierarchy (1–9 Structure):**
  - **Standardized 1–9 Documentation Taxonomy:** Reorganized all engineering, pedagogical, design, and operational documents into an unambiguous numbered sequence:
    - `docs/1. DEVELOPMENT_AND_SETUP.md`: Local development, `.env.local` dictionary, seeding lifecycle, and neural audio generation.
    - `docs/2. ARCHITECTURE_AND_DATA.md`: Consolidated system tech stack, dual-domain Mermaid ERD, 12-table Drizzle schema dictionary, operational state machines, sequence synchronization, and Clerk RBAC.
    - `docs/3. CURRICULUM_STANDARDS.md`: Formal pedagogical specification contract ("3 + 1" Unit Arc, Deductive Elimination, Progressive Fading, 2×2 Grid).
    - `docs/4. LESSON_PLANNING_GUIDE.md`: Step-by-step authoring playbook, unit creation templates, and vocabulary rubrics.
    - `docs/5. DESIGN_SYSTEM.md`: Croatian color tokens, regional World progression, Paško mascot guidelines, and 3D tactile UI styles.
    - `docs/6. HEARTS_AND_GAMIFICATION.md`: Practice-to-Earn hearts, Super Izazov rewards, streaks, and family pod leaderboards.
    - `docs/7. SECURITY_AND_COPPA.md`: Child data privacy, COPPA / GDPR-K compliance, closed social loops, and scoped leaderboards.
    - `docs/8. TESTING_AND_QA.md`: 4-tier verification pipeline, 10-point manual release runbook, and Vitest/Playwright roadmap.
    - `docs/9. DEPLOYMENT_AND_DEVOPS.md`: Render Blueprint spec, Neon connection pooling, asynchronous deploy triggers, zero-polling policy, and rollback runbooks.
  - **Consolidation of Architecture & Data:** Merged `docs/ARCHITECTURE.md` and `docs/DATABASE_AND_DATA_MODEL.md` into the all-in-one `docs/2. ARCHITECTURE_AND_DATA.md`, retiring the redundant duplicate source files.
  - **Central Directory Map in `README.md`:** Updated root `README.md` directory tree and documentation library table with direct links and descriptions matching the 1–9 structure.
  - **Cross-Reference Synchronization:** Updated internal markdown links across `docs/`, `GOVERNANCE.md`, `CHANGE_REQUEST_TEMPLATE.md`, `PULL_REQUEST_TEMPLATE.md`, and `.agents/rules/governance.md`.

---

## [2026-10-24] - Author docs/DEPLOYMENT_AND_DEVOPS.md Operational Manual (CR-040)

### Added & Refined
- **[CR-040] ✅ IMPLEMENTED & VERIFIED - Hosting, CI/CD & Operational Manual:**
  - **Comprehensive `docs/DEPLOYMENT_AND_DEVOPS.md`:** Published the complete infrastructure, deployment, and operational runbook for developers, DevOps engineers, and AI agents.
  - **Render Infrastructure Specification:** Codified the `render.yaml` Blueprint, service architecture, Node.js runtime, build/start lifecycle, and port binding.
  - **Neon Serverless PostgreSQL Protocol:** Detailed the PgBouncer pooled connection pipeline (`drizzle-orm/neon-http`) versus direct connections for DDL schema migrations, auto-suspending compute, and branching.
  - **Automated Deployment Trigger Protocol:** Formalized the REST API execution pipeline (`scripts/trigger-render-deploy.js`), Docker layer cache optimization, and HTTP 201/202 response handling.
  - **Zero-Polling Operational Policy:** Formally codified the strict ban on polling loops and busy-waiting; established asynchronous verification via Render dashboards and webhooks.
  - **Disaster Recovery Playbook:** Documented one-click Render dashboard rollbacks, Git revert runbooks, Neon point-in-time restores (PITR), and Postgres sequence resynchronization scripts.

---

## [2026-10-24] - Author docs/TESTING_AND_QA.md Specification & Release Runbook (CR-039)

### Added & Refined
- **[CR-039] ✅ IMPLEMENTED & VERIFIED - Multi-Tier Quality Assurance & Verification Pipeline:**
  - **Comprehensive `docs/TESTING_AND_QA.md`:** Published the complete testing strategy and release runbook for contributors and QA testers.
  - **4-Tier Pipeline Specification:** Codified Tier 1 (Static Curriculum Analysis via `scripts/audit-curriculum-rules.ts`), Tier 2 (Strict TypeScript Compilation via `tsc --noEmit`), Tier 3 (Production Bundle & SSR Build via `npm run build`), and Tier 4 (Structured Manual QA).
  - **10-Point Interactive Manual QA Runbook:** Structured field checklist with clear pass/fail criteria covering landing page action gates, learner auth, 4-World banners, in-lesson quiz loop, heart depletion & precision metrics, practice refill quizzes, Super Izazov milestone bonuses, streak flames, family pod collaboration, and parent magic wand overrides.
  - **Automated Testing Roadmap:** Formulated the technical expansion plan for Vitest unit/algorithm tests and Playwright component visual regression and E2E browser tests.

---

## [2026-10-24] - Author docs/SECURITY_AND_COPPA_COMPLIANCE.md Standards (CR-038)

### Added & Refined
- **[CR-038] ✅ IMPLEMENTED & VERIFIED - Child Safety, Privacy & COPPA/GDPR-K Compliance Guide:**
  - **Comprehensive `docs/SECURITY_AND_COPPA_COMPLIANCE.md`:** Published the authoritative child safety and legal privacy specification covering US COPPA, EU GDPR-K, and Croatian personal data protection standards.
  - **Zero Child PII Architecture:** Formalized the email-less and phone-less child account model; accounts are created by parents via the Clerk Backend API (`actions/child-account.ts`) without collecting online contact information from minors.
  - **Closed Social Loop:** Documented the restriction of peer interactions to pre-set, positive canned reactions only (`high_five`, `star`, `flame`), completely prohibiting free-text chat, DMs, media uploads, or public profile pages.
  - **Scoped Leaderboards:** Codified relational scoping (`getTopTenUsers`) that protects young learners from exposure to public internet strangers.
  - **Role-Based Access Control (RBAC):** Codified permission matrices across `super_admin`, `parent`, `learner`, and `unassigned`.

---

## [2026-10-24] - Author docs/DATABASE_AND_DATA_MODEL.md Data Architecture (CR-037)

### Added & Refined
- **[CR-037] ✅ IMPLEMENTED & VERIFIED - Dedicated Database Architecture & State Machine Specification:**
  - **Dual-Domain Mermaid ERD (`docs/DATABASE_AND_DATA_MODEL.md`):** Modeled the complete entity relationships across the **Curriculum Domain** (`courses` → `units` → `lessons` → `challenges` → `challenge_options`) and the **User & Social Domain** (`user_progress` ↔ `pods` ↔ `pod_members` ↔ `challenge_progress` ↔ `challenge_mistakes` ↔ `pod_reactions` ↔ `user_subscription`).
  - **Schema Dictionary:** Documented field-level specifications across all 12 tables, detailing primary keys, foreign key cascades, nullability, and default values.
  - **Operational State Machines:** Visualized state transitions for challenge submission and scoring, heart energy and practice refills, daily streak habits, and weekly pod celebration meters.
  - **Drizzle Migration & Sequence Protocols:** Formalized `npm run db:push` workflows and sequence synchronization (`SELECT setval(...)`).
  - **Strict Zero Data Loss Invariant:** Codified policies protecting live production learner records and XP during curriculum re-seeding.

---

## [2026-10-24] - Author docs/DEVELOPMENT_AND_SETUP.md Developer Guide (CR-036)

### Added & Refined
- **[CR-036] ✅ IMPLEMENTED & VERIFIED - Dedicated Developer Setup & Environment Playbook:**
  - **Comprehensive `docs/DEVELOPMENT_AND_SETUP.md`:** Published the complete local onboarding manual for developers, contractors, and AI agents.
  - **Complete `.env.local` Dictionary:** Field-by-field reference explaining the purpose, source dashboard, and default local values for every key (`DATABASE_URL`, Clerk publishable & secret keys, redirection URLs, `NEXT_PUBLIC_APP_URL`, `ADMIN_EMAILS`, `SUPER_ADMIN_USER_IDS`, `STRIPE_API_KEY`, `RENDER_API_KEY`, `RENDER_SERVICE_ID`).
  - **Database Lifecycle:** Step-by-step guidance on running `npm run db:push`, `npm run db:seed`, and `npm run db:studio`, with explicit protocols safeguarding live production learner progress.
  - **Super-Admin & Test Pod Provisioning:** Detailed instructions for configuring administrative credentials, accessing `/admin`, creating family circles, and provisioning test young learners via `AddChildModal`.
  - **Croatian Neural Audio Pipeline:** Guide on setting up `edge-tts` and executing `scripts/generate_croatian_audio.py` using `hr-HR-GabrijelaNeural` at `-5%` rate.

---

## [2026-10-24] - Centralize Architecture Specification & Streamline Gamification (CR-035)

### Added & Refined
- **[CR-035] ✅ IMPLEMENTED & VERIFIED - Data Modeling & System Architecture Centralization:**
  - **Comprehensive `docs/ARCHITECTURE.md`:** Expanded from a 33-line outline into the definitive engineering architecture document. Features a complete 12-table Mermaid ERD, detailed database schema dictionary, Clerk user and role hierarchy models (Super-Admin, Parent, Learner, and email-less child provisioning), pod authorization and scoping mechanics, and typed server action mutation pipelines.
  - **Streamlined `docs/HEARTS_AND_GAMIFICATION.md`:** Stripped out database schema definitions and query implementations; focused strictly on game mechanics, precision tracking (`hearts_used`), Practice-to-Earn sandboxes, Super Izazov milestone bonuses, streak habits, team celebration meters, peer high-fives, and parent magic wand praise.
  - **Brand Synchronization:** Updated naming from legacy "2lingo" to "CroLingo".

---

## [2026-10-24] - Repurpose README.md as Developer Guide & Streamline GOVERNANCE.md (CR-034)

### Added & Refined
- **[CR-034] ✅ IMPLEMENTED & VERIFIED - Developer Onboarding & Governance Separation:**
  - **Repurposed `README.md` as Developer Guide:** Replaced the brief duplicate governance checklist with a comprehensive developer onboarding manual featuring tech stack highlights, quick start instructions, environment variable definitions (`.env.local`), directory structure map, common development and database commands, and a complete documentation library sitemap.
  - **Focused `docs/GOVERNANCE.md`:** Maintained as the dedicated pre-merge engineering and PR review protocol enforcing the 4-point quality checklist and automated CI/CD curriculum validations.
  - **Brand Synchronization:** Updated naming from legacy "2lingo" to "CroLingo".

---

## [2026-10-24] - Consolidate Curriculum Standards & Lesson Planning Guide (CR-033)

### Added & Refined
- **[CR-033] ✅ IMPLEMENTED & VERIFIED - Separation of Concerns in Core Pedagogical Documentation:**
  - **`docs/CURRICULUM_STANDARDS.md` (The Invariant Specification Contract):** Refactored into a concise, declarative, and formal specification defining what constitutes a valid unit. Directly maps each specification rule to the automated CI/CD validator (`scripts/audit-curriculum-rules.ts`).
  - **`docs/LESSON_PLANNING_GUIDE.md` (The Authoring Playbook & How-To Tutorial):** Stripped out duplicate specification tables and verbatim copy; converted into a dedicated instructional playbook for authors and educators with step-by-step authoring workflows, templates, cognitive scaffolding rubrics, and the complete Unit 14 walkthrough.
  - **Cross-Referenced Architecture:** Linked the Authoring Playbook directly to the Invariant Specification Contract, eliminating risk of documentation drift.
  - **Brand Synchronization:** Updated legacy branding from "2lingo" to "CroLingo".

---

## [2026-10-24] - Rename World 4 to King's Landing & Span Top Badge Across Banner (CR-032)

### Added & Refined
- **[CR-032] ✅ IMPLEMENTED & VERIFIED - King's Landing Renaming & UnitBanner Layout Refactoring:**
  - **Renamed World 4 to King's Landing (`lib/theme-registry.ts`):** Celebrated Dubrovnik's iconic cultural standing as the real-world filming location for King's Landing:
    - Updated badge label: `👑 World 4: King's Landing • Ancient Dubrovnik`
    - Updated stage name: `King's Landing`
  - **Full-Width Top Badge Clearance (`app/(main)/learn/unit-banner.tsx`):** Restructured the unit banner layout to dedicate a full-width top row for the world pill badge (`w-full flex items-center`). This completely eliminates awkward text wrapping inside the badge when names are long.
  - **Pushed Nastavi Button Lower:** Aligned the `Nastavi` button with the bottom content row alongside the unit description (`flex sm:items-end justify-between`), giving both the header badge and the call-to-action button generous spacing and visual harmony.

---

## [2026-10-24] - Fix Speaker Icon & Number Collision on Compact Challenge Tiles (BUG-016)

### Fixed
- **[BUG-016] ✅ RESOLVED & VERIFIED - Dual-Mode Layout for SELECT Challenge Cards:**
  - **In-Flow Layout for Text-Only / Compact Tiles (`app/lesson/card.tsx`):** When `SELECT` challenges feature options without images (e.g. *"Sorry / Excuse me"*), cards now render as an in-flow horizontal flex row: `[Number Key (1)]  [Option Text]  --------  [Speaker Icon (🔊)]`.
  - **Eliminated Overlap Glitch:** Replaced absolute positioning on compact tiles with sequential in-flow flex children, mathematically preventing the hotkey badge from ever colliding with or obscuring the speaker icon.
  - **Diagonal Separation for Image Cards:** For tall cards with images, the hotkey badge is positioned in the **top-left corner** (`absolute top-2.5 left-2.5`), ensuring full diagonal separation from the bottom-right speaker icon.

---

## [2026-10-24] - Fix Keyboard Shortcut Number Overflow & Corner Placement (BUG-015)

### Fixed
- **[BUG-015] ✅ RESOLVED & VERIFIED - Challenge Choice Card Number Positioning & Overflow Prevention:**
  - **Relocated Shortcut Numbers to Top-Right Corner (`app/lesson/card.tsx`):** On `SELECT` (image-based) challenge cards, moved keyboard shortcut indicators (`1`, `2`, `3`, `4`) from the bottom text row to a dedicated, absolute hotkey badge in the top-right corner (`absolute top-2.5 right-2.5 bg-white/90 shadow-2xs`).
  - **Eliminated Horizontal Card Overflow:** Previously, long words like *"Doviđenja"* pushed the audio icon and number box beyond the card's right border, making the number float between cards. By separating the hotkey into the corner, the bottom row has ample room for full text and audio button with `min-w-0 truncate` protection.
  - **Standardized `ASSIST` Card Alignment:** Formatted text-only assist cards with clean Duolingo-style ordering: `[Key Badge] [Option Text] -------- [Audio Button]`.
  - **Fortified Card Container:** Added `relative overflow-hidden rounded-2xl` to ensure no internal child elements can ever escape the card frame.

---

## [2026-10-24] - Upgrade Learning Path Progression from "Phase" to "World" (CR-031)

### Added & Refined
- **[CR-031] ✅ IMPLEMENTED & VERIFIED - Gaming-Style "World" Progression:**
  - **Replaced "Phase" with "World" (`lib/theme-registry.ts`):** Transitioned away from academic/clinical "Phase" terminology in favor of vibrant, video-game style "World" progression (reminiscent of Mario, Pokémon, and classic platformers):
    - **World 1:** `🏰 World 1: Capital Adventure • Zagreb & Castles` (Units 1–5)
    - **World 2:** `🌊 World 2: Coastal Explorer • Adriatic Sea & Islands` (Units 6–10)
    - **World 3:** `🌲 World 3: Nature Quest • Plitvice Lakes & Golden Fields` (Units 11–15)
    - **World 4:** `👑 World 4: Crown Citadel • Ancient Dubrovnik (Capstone)` (Units 16–20)
  - **Kid-Friendly Engagement:** Creates immediate excitement and clear gamified milestone targets for young learners and families advancing down the path.

---

## [2026-10-24] - Replace Hardcoded 2lingo.net URL with Dynamic Origin in Parent Center (BUG-014)

### Fixed
- **[BUG-014] ✅ RESOLVED & VERIFIED - Dynamic Origin & Domain Resolution in Family Pod Invites:**
  - **Dynamic Host & Origin Resolution (`components/admin/how-to-add-children-card.tsx`):** Replaced hardcoded `2lingo.net` with dynamic `window.location.host` and `window.location.origin` (defaulting cleanly to `twolingo.onrender.com`).
  - **Accurate Copy Link Action:** Clicking "Copy Invite Link" now generates `${origin}/?join=${inviteCode}`, properly routing invited family members directly to the actual running instance (e.g. `https://twolingo.onrender.com/?join=B9SHUF` or custom domain) rather than a dead or third-party web address.
  - **Dynamic Child Provisioning Modal (`components/admin/add-child-modal.tsx`):** Replaced hardcoded `https://2lingo.net` in credentials clipboard text with `${origin}`, and updated login instructions from `"2lingo.net"` to `"CroLingo at {domain}"`.
  - **Branding Consistency:** Replaced leftover legacy "2lingo" text in modal copy with official **CroLingo** brand identity.

---

## [2026-10-24] - Learning Path Phase Color Sync & Engaging Adventure Phase Titles (CR-030)

### Added & Refined
- **[CR-030] ✅ IMPLEMENTED & VERIFIED - Phase Node Theming & Storybook Adventure Titles:**
  - **Learning Path Node Color Synchronization (`lib/theme-registry.ts`, `app/(main)/learn/lesson-button.tsx`, `app/(main)/learn/unit.tsx`):** Circular stepping stone buttons on `/learn` now dynamically inherit the visual identity of their regional phase rather than hardcoded lime green:
    - Phase 1 (Units 1–5): Continental Red buttons (`bg-red-500 border-red-600`), crimson progress rings (`#ef4444`), and red Start badges.
    - Phase 2 (Units 6–10): Adriatic Azure buttons (`bg-sky-500 border-sky-600`), azure progress rings (`#0284c7`), and sky-blue Start badges.
    - Phase 3 (Units 11–15): Emerald Pine buttons (`bg-emerald-500 border-emerald-600`), green progress rings (`#10b981`), and emerald Start badges.
    - Phase 4 (Units 16–20): Royal Navy buttons (`bg-blue-800 border-blue-950`), navy progress rings (`#1e3a8a`), and deep blue Start badges.
  - **English "Phase" Labeling:** Replaced Croatian `"1. Faza"`, `"2. Faza"`, etc. with clear English `"Phase 1"`, `"Phase 2"`, etc. across all unit banners.
  - **High-Engagement Storybook Adventure Titles:** Upgraded textbook titles into exciting, quest-driven adventure milestones:
    - Phase 1: `🏰 Phase 1: Capital Adventure • Zagreb & Castles`
    - Phase 2: `🌊 Phase 2: Coastal Explorer • Adriatic Sea & Islands`
    - Phase 3: `🌲 Phase 3: Nature Quest • Plitvice Lakes & Golden Fields`
    - Phase 4: `👑 Phase 4: Crown Citadel • Ancient Dubrovnik (Capstone)`
  - **Unit Banner Component Integration (`app/(main)/learn/unit-banner.tsx`):** Updated regional pill badge to display the new engaging adventure titles.

---

## [2026-10-24] - Super Izazov Milestone Heart Reward Engine (CR-029)

### Added & Refined
- **[CR-029] ✅ IMPLEMENTED & VERIFIED - Super Izazov Heart Reward:**
  - **Milestone Heart Replenishment (`actions/challenge-progress.ts`):** Completing Lesson 4 of any unit (**Super Izazov / Boss Quest**) now automatically awards the learner **+1 Heart** (`Math.min(hearts + 1, 5)`), celebrating cumulative retention and mitigating fatigue from previous lesson mistakes.
  - **Client UI & Toast Celebration (`app/lesson/quiz.tsx`):** Added instant celebratory toast notifications (`"👑 Super Izazov riješio! Zaradio si +1 novo srce! ❤️"`) and updated the in-lesson heart counter dynamically.
  - **Finish Screen Victory Banner:** Overhauled the quiz completion screen for Super Izazovs with golden crown + heart messaging: *"Svaka čast! 🌟 Osvojio si zlatnu krunu i zaradio novo srce! 🏆❤️"* alongside an animated reward badge (*"❤️ Super Izazov Nagrada: +1 Novo Srce zarađeno!"*).
  - **Gamification Specification (`docs/HEARTS_AND_GAMIFICATION.md`):** Formally codified Section 3 defining the Super Izazov heart reward rules in both first-time and replay modes.

---

## [2026-10-24] - Mobile Heritage Blue Header & Responsive Leaderboard Viewport (CR-028)

### Added & Refined
- **[CR-028] ✅ IMPLEMENTED & VERIFIED - Mobile Brand Header & Responsive Viewport Alignment:**
  - **National Heritage Navy Mobile Header (`components/mobile-header.tsx`):** Transformed the bare green mobile bar into an authentic Croatian blue navbar (`bg-blue-900 border-b border-blue-950 shadow-xs`) featuring the white hamburger menu, circular Paško mascot avatar, crisp `"CroLingo"` typography, and `"Hrvatski 🇭🇷"` badge.
  - **Zero Horizontal Overflow on Mobile (`components/feed-wrapper.tsx`, `app/(main)/leaderboard/page.tsx`):** Added `min-w-0 w-full max-w-full` to `FeedWrapper` and adjusted outer padding to `px-3 sm:px-6`, eliminating the horizontal clipping that caused the Leaderboard to appear left-justified and cut off on mobile devices.
  - **Responsive Leaderboard Rows:** Removed rigid hardcoded margins (`ml-3 mr-6`), introduced responsive avatar sizing (`h-10 w-10 sm:h-12 sm:w-12`), and applied `flex-1 min-w-0 truncate` to guarantee all 5 elements (rank, avatar, name/metrics, cheer button, XP) fit cleanly on narrow mobile screens (320px–390px).
  - **Responsive Pod Cards (`components/pod-celebration-meter.tsx`, `components/pod-switcher.tsx`, `components/pod-header.tsx`):** Added responsive column wrapping (`flex-col sm:flex-row`) and overflow boundaries, preventing cards from bursting viewport bounds.

---

## [2026-10-24] - Standardize Action Gate Button Heights & 3D Depth (BUG-013)

### Fixed
- **[BUG-013] ✅ RESOLVED & VERIFIED - Landing Action Gate Sizing & Visual Harmony:**
  - **Height Standardization (`app/(marketing)/page.tsx`):** Eliminated the invalid Tailwind `h-13` class and standardized both action buttons to an identical, generous, touch-friendly height (`h-14` / 56px).
  - **Tactile 3D Depth Symmetry:** Harmonized 3D tactile buttons:
    - Primary Gate (`"I Already Have an Account"`): `h-14 text-base font-black bg-green-600 border-b-4 border-green-700 active:border-b-0 active:translate-y-0.5`.
    - Secondary Gate (`"I'm New Here! Start Learning"`): `h-14 text-base font-black bg-white border-2 border-b-4 border-slate-300 hover:border-slate-400 active:border-b-2 active:translate-y-0.5`.
  - **Typography & Icon Polish:** Equalized icon dimensions (`h-5 w-5`), standardized `text-base font-black tracking-normal`, widened container to `max-w-[360px]`, and centered the top Croatian badge (`px-3.5 py-1.5 leading-none`).

---

## [2026-10-24] - Rebrand to CroLingo & National Heritage Navy Logo Typography (CR-027)

### Added & Refined
- **[CR-027] ✅ IMPLEMENTED & VERIFIED - Official Brand Name "CroLingo" & Heritage Navy Palette:**
  - **Brand Name Elevation:** Replaced generic Duolingo-derivative "2lingo" with **CroLingo**, emphasizing dedicated focus on Croatian language and heritage education.
  - **National Heritage Navy Typography (`#1E3A8A` / `text-blue-900`):** Replaced legacy Duolingo green (`text-green-600`) with authentic Croatian tricolor blue (*Trobojnica*) across the marketing header (`app/(marketing)/header.tsx`), main navigation sidebar (`components/sidebar.tsx`), and hero headline (`app/(marketing)/page.tsx`).
  - **SEO & App Metadata (`app/layout.tsx`):** Upgraded root layout metadata from starter boilerplate to `"CroLingo — Learn Croatian the Playful Way"`.
  - **Admin & Onboarding Copy:** Updated parent portal header (`app/admin/page.tsx`), onboarding greetings (`components/modals/role-onboarding-modal.tsx`), and family code cards (`components/admin/how-to-add-children-card.tsx`).
  - **Living Design System Alignment (`docs/DESIGN_SYSTEM.md`):** Updated token catalog assigning `cro-blue-deep` (`#1E3A8A` / `blue-900`) as the primary brand typography token.

---

## [2026-10-24] - Display English Translations for All Quest Stages (BUG-012)

### Fixed
- **[BUG-012] ✅ RESOLVED & VERIFIED - Bilingual Quest Milestone Stages:**
  - **Data Model & Translations (`constants.ts`):** Augmented `quests` definition with explicit `stageCroatian` and `stageEnglish` fields, translating all 8 milestone stages:
    - 50 XP: *Mali Početnik* • "Little Beginner"
    - 100 XP: *Mali Istraživač* • "Little Explorer"
    - 250 XP: *Prijatelj Riječi* • "Friend of Words"
    - 500 XP: *Jadranski Mornar* • "Adriatic Sailor"
    - 1,000 XP: *Vitez Znanja* • "Knight of Knowledge"
    - 2,500 XP: *Sokol Velebita* • "Falcon of Velebit"
    - 5,000 XP: *Majstor Jezika* • "Language Master"
    - 10,000 XP: *Hrvatska Legenda* • "Croatian Legend"
  - **Quests Right-Rail Widget (`components/quests.tsx`):** Rendered clean bilingual row layout with `Earn {X} XP` header, fraction points counter (`points/value`), and clear Croatian title with English translation (`Mali Početnik • "Little Beginner"`).
  - **Quests Page (`app/(main)/quests/page.tsx`):** Updated milestone cards with full bilingual stage subtitle, total XP progress, and completion badge.

---

## [2026-10-24] - Replace Primitive Mascot SVG with Approved Paško Artwork Across App (BUG-011)

### Fixed
- **[BUG-011] ✅ RESOLVED & VERIFIED - Paško Mascot Version Mismatch in Sidebar & Modals:**
  - **Sidebar Logo Avatar (`components/sidebar.tsx`):** Replaced primitive hand-coded `mascot.svg` with the approved, high-resolution circular Paško avatar (`/mascot.png`) matching the marketing header styling (`border-2 border-slate-200/90 shadow-2xs group-hover:scale-105`), paired with crisp "2lingo" branding and "Hrvatski 🇭🇷" subtitle.
  - **In-Lesson Prompts & Modals (`app/lesson/question-bubble.tsx`, `app/lesson/header.tsx`):** Upgraded question speech bubble tap mascot and in-lesson heart recharge dialog to the circular Paško portrait avatar.
  - **User Progress & Celebration Modals (`components/user-progress.tsx`, `components/modals/hearts-modal.tsx`, `components/pod-celebration-meter.tsx`):** Standardized heart recharge prompts and family pod XP celebration dialogs on the official Paško artwork.
  - **Onboarding & Admin Avatars (`components/modals/child-onboarding-modal.tsx`, `components/modals/role-onboarding-modal.tsx`, `components/admin/add-child-modal.tsx`, `components/admin/add-member-to-pod-modal.tsx`):** Replaced all remaining `/mascot.svg` fallbacks with `/mascot.png`.
  - **SVG Asset Compatibility (`public/mascot.svg`, `public/pasko.svg`):** Embedded the approved high-resolution Paško artwork directly into the SVG files with circular clipping, guaranteeing any legacy or database references automatically render the official Dalmatian pup character.
  - **Schema & Action Defaults (`db/schema.ts`, `actions/`):** Updated default `userImageSrc` across database schema and user progress creation actions to `/mascot.png`.

---

## [2026-10-24] - Fix Learning Path Unit Banner Purged Gradient & Icon Size (BUG-010)

### Fixed
- **[BUG-010] ✅ RESOLVED & VERIFIED - Unit Banner Background Purge & Iconography Polish:**
  - **Tailwind Config Content Extension:** Added `'./lib/**/*.{ts,tsx}'` to `tailwind.config.ts`, ensuring Tailwind compiler scans `lib/theme-registry.ts` and preserves all regional gradient color stop utilities in production bundles.
  - **Solid Background Fallback:** Added explicit solid background classes (`bg-red-600`, `bg-sky-600`, `bg-emerald-600`, `bg-blue-900`) to `lib/theme-registry.ts` and `app/(main)/learn/unit-banner.tsx` so banners never collapse to transparent white.
  - **Enlarged Iconography & Pill Badge:** Scaled regional stage badge to `text-xs font-black px-3.5 py-1` with `text-base` emoji (`🏰`, `🌊`, `🌲`, `👑`) and high-contrast translucent background (`bg-black/25 text-white border-white/40`).

---

## [2026-10-24] - 4-Stage Regional Croatian Curriculum Unit Banners (CR-023 to CR-026)

### Added & Refined
- **[CR-023 to CR-026] ✅ IMPLEMENTED & VERIFIED - 4-Stage Regional Croatian Unit Theming:**
  - **Declarative Theme Registry (`lib/theme-registry.ts`):** Established scalable theme engine mapping units to Croatia's 4 distinct cultural and geographic regions with zero hardcoded styling logic.
  - **[CR-023] Stage 1 (Units 1–5 - Zagreb & Central Croatia):** Continental red and hearth amber gradient (`from-red-600 via-rose-600 to-amber-600`), `🏰 1. Faza • Zagreb i Središnja Hrvatska` badge, white 3D continue button with rose accents.
  - **[CR-024] Stage 2 (Units 6–10 - Kvarner & Dalmatian Coast):** Adriatic azure and coastal cyan gradient (`from-sky-500 via-blue-600 to-cyan-600`), `🌊 2. Faza • Kvarner i Dalmatinska Obala` badge, white 3D continue button with sky-blue accents.
  - **[CR-025] Stage 3 (Units 11–15 - Plitvice Lakes & Slavonia):** Emerald pine and golden sunflower wheat gradient (`from-emerald-600 via-teal-600 to-amber-600`), `🌲 3. Faza • Plitvička Jezera i Slavonija` badge, white 3D continue button with emerald accents.
  - **[CR-026] Stage 4 (Units 16–20 - Dubrovnik & Island Heritage):** Royal Adriatic navy and fortress indigo gradient (`from-blue-900 via-indigo-900 to-amber-700`), `👑 4. Faza • Dubrovnik i Otoci (Level 1 Capstone)` badge, royal golden 3D continue button.
  - **Banner Component Polish (`app/(main)/learn/unit-banner.tsx`):** Added dynamic regional badges, responsive layout, decorative radial lighting, and bilingual continue action (`"Nastavi"`).

---

## [2026-10-24] - Landing Page High-Fidelity Artwork & Šahovnica Ribbon Polish (CR-022)

### Added & Refined
- **[CR-022] ✅ IMPLEMENTED & VERIFIED - High-Fidelity Artwork & Šahovnica Ribbon Polish:**
  - **High-Resolution Paško Hero Artwork (`public/pasko-hero.jpg`):** Overhauled landing page hero illustration with dedicated digital cartoon artwork featuring Paško the Dalmatian Pup, the red *licitarsko srce*, coastal island ferry (*trajekt*), golden sun, and authentic speech bubbles.
  - **Paško Mascot Navigation Avatar (`public/mascot.png`):** Integrated Paško's high-res circular avatar into the header navigation brand logo.
  - **Authentic Croatian Checkerboard (*Šahovnica*) Ribbon (`app/(marketing)/header.tsx`):** Fixed dashed gradient line with an authentic framed dual-row alternating red-and-white conic checkerboard pattern (`bg-[repeating-conic-gradient(#DC2626_0%_25%,#FFFFFF_0%_50%)]`).
  - **Action Gate Typography & Depth (`app/(marketing)/page.tsx`):** Upgraded "I Already Have an Account" and "I'm New Here! Start Learning" to clean title casing with 3D drop depth and active button scale transitions.

---

## [2026-10-24] - Croatian Landing Page Redesign & "Paško the Dalmatian" Mascot (CR-021)

### Added & Refined
- **[CR-021] ✅ IMPLEMENTED & VERIFIED - Croatian Cultural Landing Page & Paško Mascot:**
  - **New Official Mascot ("Paško the Dalmatian Pup"):** Replaced Duolingo-derivative green cube with an authentic Croatian mascot: Paško, an adorable Dalmatian puppy with Dalmatian black spots, a red-and-white Croatian checkerboard (*šahovnica*) ear spot, and a red bandana collar (`public/pasko.svg` & updated `public/mascot.svg`).
  - **Rich Croatian Hero Illustration (`public/hero-croatian.svg` & `public/hero.svg`):** Built a vector hero scene featuring Paško, Mediterranean kids Luka and Mia, the Adriatic coastal island ferry (*trajekt*), the golden sun, a traditional folk gingerbread *licitarsko srce*, and Croatian speech bubbles (*"Bok!"*, *"Hvala!"*, *"Idemo!"*).
  - **Two Child-Friendly Action Gates (`app/(marketing)/page.tsx`):** Eliminated the ambiguous "Get Started" button in favor of two purpose-driven gates:
    - 🔑 **"I Already Have an Account"** (Primary Green 3D Button) — direct sign-in for returning kids and parents.
    - ✨ **"I'm New Here! Start Learning"** (High-Contrast Clean 3D Button) — sign-up for new families.
  - **Parent Portal Navigation (`app/(marketing)/header.tsx`):** Added dedicated "Parent Portal →" header action directing parents straight to `/admin` upon authentication, paired with a subtle Croatian checkerboard ribbon accent along the header base.

---

## [2026-10-24] - Parent Center Navigation Label Standardization (BUG-009)

### Fixed
- **[BUG-009] ✅ RESOLVED & VERIFIED - Standardized Header Return Button Label ("Back to Learning Path"):**
  - **Symptom:** The return button in the Parent Center (`/admin`) header was inconsistently labeled `Back to Croatian Map`, clashing with platform-standard terminology.
  - **Fix:** Updated button label in `app/admin/page.tsx` to `Back to Learning Path`, matching the Parent Center welcome banner (`View Learning Path`) and the Parent Mode banner (`browsing the Learning Path as a parent`).

---

## [2026-10-24] - Super-Admin User-to-Pod Assignment & Roster Management (CR-020)

### Added & Refined
- **[CR-020] ✅ IMPLEMENTED & VERIFIED - Super-Admin User-to-Pod Assignment & Roster Management:**
  - **Server Action (`actions/pod.ts` - `adminAddUserToPod`):** Implemented secure server action enabling Super-Administrators (or pod owners) to assign any existing learner or parent to any pod. Handles idempotent duplicate membership checks, dynamically updating role (`member` vs `admin`) if already present. Revalidates `/admin`, `/leaderboard`, and `/learn`.
  - **Add Member Modal (`components/admin/add-member-to-pod-modal.tsx`):** Built interactive modal with real-time user search, user avatar/name/ID preview, member collision prevention (greying out users already in the pod), and dual-role picker (`Learner` vs `Pod Admin`).
  - **Pod Management Card Integration (`components/admin/pod-management-card.tsx`):** Rendered clean "+ Add User" action button next to the member count header on each pod card and wired it to the modal.
  - **Admin Page Data Wiring (`app/admin/page.tsx`):** Passed system-wide learner roster (`allLearners`) and `isSuperAdmin` authorization flag into `PodManagementCard`.

---

## [2026-10-24] - Sidebar Navigation Deduplication & Parent-First Ordering (CR-019)

### Added & Refined
- **[CR-019] ✅ IMPLEMENTED & VERIFIED - Sidebar Navigation Deduplication & Parent-First Hierarchy:**
  - **Removed Redundancy:** Removed the duplicate bottom "Parent Center" button from `components/sidebar.tsx`.
  - **Parent-First Ordering:** When an administrator or parent logs in, **"Parent Center"** is automatically prioritized as the top navigation item right below the 2Lingo logo, followed by Learn, Leaderboard, and Quests.
  - **Student View Unaltered:** Learner accounts continue to see clean, distraction-free student navigation (Learn, Leaderboard, Quests) with zero administrative elements.

---

## [2026-10-24] - Parent Mode Banner Layout & Clipping Fix (BUG-008)

### Fixed
- **[BUG-008] ✅ RESOLVED & VERIFIED - Parent Mode Banner Bottom Edge Trimmed by Sticky Header:**
  - **Symptom:** On `/learn`, the green "Parent Account" banner had its bottom 28px trimmed and sliced off, obscuring its bottom rounded corners and button shadow.
  - **Root Cause:** In `app/(main)/learn/page.tsx`, `ParentModeBanner` was placed before `<Header />`. Because `<Header />` has `sticky top-0 bg-white lg:mt-[-28px]`, its solid white background overlaid and clipped the bottom of the banner.
  - **Fix:** Reordered feed elements to anchor `<Header />` at the top of the feed with `ParentModeBanner` positioned cleanly below it. Refined button styling and padding to ensure complete border-radius geometry.

---

## [2026-10-24] - Parent Learning Path Access & Seamless Dual-Mode Navigation (CR-018)

### Added & Fixed
- **[CR-018] ✅ IMPLEMENTED & VERIFIED - Eliminated `/learn` Redirect Trap & Enabled Seamless Parent Learning:**
  - **Unrestricted Learning Path Access:** Removed the forced redirect loop in `app/(main)/learn/page.tsx` so parents can freely take lessons, play Croatian challenges, and inspect units alongside their children without getting pushed to `/admin`.
  - **Parent Mode Banner (`components/parent-mode-banner.tsx`):** Added a discreet, stylish top banner on `/learn` for parent accounts with a 1-click **"Parent Center →"** button for instant return.
  - **Parent Center Shortcut:** Added **"View Learning Path"** button directly inside the Parent Center welcome header (`app/admin/page.tsx`).
  - **Sidebar Streamlining:** Preserved standard `/learn` navigation across all user roles while keeping the discrete "Parent Center" button permanently accessible for authorized admins and parents.

---

## [2026-10-24] - Avatar Skin Tone Refinement & Croatian Example Names (CR-017)

### Added & Refined
- **[CR-017] ✅ IMPLEMENTED & VERIFIED - Avatar Skin Tone Harmonization & Croatian Example Names:**
  - **Lighter Skin Tone Avatars:**
    - Replaced pixelated low-res dark assets (`woman.svg`, `man.svg`, `girl.svg`, `boy.svg`) with modern, clean, scalable vector illustrations.
    - Updated skin complexion across all human avatars to a natural, warm, Mediterranean/Croatian light tone (`#FBD38D` / `#FDDEC9`) that seamlessly matches the Grandma and Grandpa avatars.
    - Switched `AddChildModal` avatar selector to point directly to dedicated kid avatars (`/girl.svg` and `/boy.svg`).
  - **Authentic Croatian Example Names:**
    - Updated "Add Child Learner" dialog placeholders from Valentina to Croatia's two most popular children's names: one girl and one boy:
      - Child's First Name: `e.g. Luka or Mia`
      - Username: `e.g. luka or mia`
    - Harmonized helper text in `actions/child-account.ts` to `(e.g. luka_z or mia12)`.

---

## [2026-10-24] - Parent Direct Child Provisioning, Onboarding Guide & Parent Default Landing (CR-016)

### Added
- **[CR-016] ✅ IMPLEMENTED & VERIFIED - Direct Child Account Creation & Parent Default Navigation:**
  - Parents can now provision learner accounts for their children (e.g. Valentina) directly from the Parent Center without requiring an email address.
  - Automatically provisions a kid-friendly Clerk username and password with avatar selection, assigns `role: 'learner'`, and enrolls them into the family pod with `role: 'member'`.
  - Confirmation dialog provides one-click copyable credentials so children can immediately log in on any device.
- **Parent Center Helper Card (`components/admin/how-to-add-children-card.tsx`):**
  - Prominent onboarding card displayed directly under the welcome banner detailing both setup options:
    - Option 1: Direct Account Creation (no email required).
    - Option 2: Self-Join on Child's Device using the 6-character Family Code or 1-click invite link.
- **Parent Center Default Landing:**
  - When parents log in, they automatically land on `/admin` (Parent Center) instead of the learner map.
  - Sidebar dynamically displays "Curriculum" linking to `/learn?preview=true` so parents can inspect learning progress and challenges without being redirected.
  - Home landing page button automatically updates to "Open Parent Center" when a parent account is signed in.

---

## [2026-10-24] - Child Onboarding Experience & Multi-Pod Leaderboard Switcher (CR-015)

### Added
- **[CR-015] ✅ IMPLEMENTED & VERIFIED - Child Onboarding Screen & Multi-Pod Leaderboard Switcher:**
  - **Kid-Friendly Join Screen (`components/modals/child-onboarding-modal.tsx`):**
    - First-time child onboarding prompt: *"🇭🇷 Join Your Pod! Do you have a Family or School Pod code from your parent or teacher?"*
    - Interactive 6-slot letter tile input with automatic focus progression, backspace navigation, and paste support (e.g. typing or pasting `ZGOMBA`).
    - Enrolls learners with `role: 'member'` (strictly kid-safe learner permissions).
    - Includes *"I'll join later"* skip option with local dismissal persistence so unlinked students can immediately enjoy the curriculum map without friction.
  - **Multi-Pod Leaderboard Switcher (`components/pod-switcher.tsx`):**
    - Built interactive pill switcher on `/leaderboard` allowing students and parents in multiple pods (e.g. Family Pod vs School Classroom) to toggle seamlessly between pod leaderboards and celebration meters.
    - Added dedicated **"➕ Join a Pod"** button on the leaderboard answering user query *"HOW DO I JOIN A POD?"* with one-click access to the letter tile prompt.
  - **Relational Multi-Pod Queries (`db/queries.ts`):**
    - Updated `getTopTenUsers(activePodId?: number)` to scope rankings dynamically to any active pod while continuing to exclude adult owners from child leaderboards.
    - Added `getUserPods()` to return all pods a user belongs to.
    - Enhanced `getUserPod(activePodId?: number)` with fallback to the user's primary pod.
  - **Zustand Store (`store/use-child-onboarding-modal.ts`):**
    - Modal state management enabling join pod prompts from header, switcher, or first-time layout detection.

---

## [2026-10-23] - Multi-Family Role Schema & Parent Onboarding Wizard (CR-014)

### Added
- **[CR-014] ✅ IMPLEMENTED & VERIFIED - Multi-Family Role Schema & Parent Onboarding Wizard:**
  - **Schema Evolution:** Added `role: text("role").default("learner").notNull()` to `user_progress` table in `db/schema.ts` and Neon Postgres.
  - **Account Role Migration:** Marked existing sister learners (Adriana, Vanessa, Silvia) as `learner` and Philip as `parent`.
  - **Role Selection Dialog (`components/modals/role-onboarding-modal.tsx`):**
    - First-time role onboarding wizard: *"Dobrodošli! Are you joining as a: [ 👨‍👩‍👧‍👦 Parent / Educator ] or [ 🎒 Young Learner ]?"*
    - For Young Learners: Automatically initializes learner mode and preserves the learning map.
    - For Parents: Multi-step setup wizard prompting for Family Circle Name (e.g. *"The Horvat Family"*), weekly celebration target (500 XP, 1,000 XP ⭐, or 2,000 XP), and optional custom invite code (e.g. `HORVAT`).
  - **Server Actions (`actions/family-onboarding.ts`):**
    - `createFamilyOnboarding`: Dynamically generates or validates unique invite codes, inserts the new pod with `owner_id = userId`, grants the parent `owner` status in `pod_members`, and sets their role to `parent`.
    - `selectLearnerRole`: Configures learner status cleanly without disruption.
  - **Multi-Tenant Isolation in Parent Center (`app/admin/page.tsx`):**
    - Strictly isolates regular family admins to pods they own (`p.ownerId === userId`), with 0 cross-access to other families.
    - Retains Super-Admin platform oversight for Phil (`philip.zgomba@gmail.com`).
  - **Parent Center Pod Management Updates (`components/admin/pod-management-card.tsx`):**
    - Enhanced role pills to display "Parent" for pod owners and "Admin" for co-admins.
    - Added one-click copy button for family invite codes.
  - **Zustand Store (`store/use-role-modal.ts`) & UI Components (`components/ui/input.tsx`):**
    - Centralized role modal state management.

---

## [2026-10-23] - Parent Center Welcome Banner Gradient Syntax & Readability (BUG-007)

### Fixed
- **[BUG-007] ✅ RESOLVED & VERIFIED - White-on-White Unreadable Text in Parent Center Welcome Banner:**
  - **Symptom:** In `/admin`, the Welcome Banner ("Dobrodošli, Philip! 🇭🇷", subtitle, and active family code) rendered with white text on an unstyled white background, making the text nearly invisible.
  - **Root Cause:** The container used the invalid experimental class `bg-linear-to-r` instead of Tailwind v3's standard `bg-gradient-to-r`.
  - **Fix:** Corrected `bg-linear-to-*` to `bg-gradient-to-*` across `app/admin/page.tsx`, `components/admin/tricky-words-card.tsx`, `components/cheer-banner.tsx`, and `components/pod-celebration-meter.tsx`. Added `bg-green-600` solid color fallback to ensure rich emerald gradient contrast and crisp white text.

---

## [2026-10-23] - Email Super-Admin & Scoped Parent Center Access (CR-013)

### Added
- **[CR-013] Email Super-Admin & Scoped Parent Center Access:**
  - Modernized `lib/admin.ts` with email-based authorization checking Clerk's `currentUser()` and `auth()`.
  - Configured `philip.zgomba@gmail.com` as permanent platform **Super-Admin** and Owner of the Zgomba Family Pod (`pods.id = 1`).
  - Added support for `ADMIN_EMAILS` and `SUPER_ADMIN_USER_IDS` environment variables.
  - Implemented dynamic pod and learner scoping in `app/admin/page.tsx`:
    - Regular family admins/parents are strictly scoped to pods they own (`ownerId === userId`) and members of their family circle.
    - Super-Admin (`philip.zgomba@gmail.com`) is granted complete platform oversight and can view all active family pods.
    - Displayed Super-Admin badge with Crown indicator.
  - Added discrete **"🛡️ Parent Center"** button in `components/sidebar.tsx` (and `components/mobile-sidebar.tsx`) that appears dynamically only when an authorized administrator or parent account is logged in.

---

## [2026-10-23] - Practice Session Quality: Number Alignment & Visual Collision Resolving (BUG-005, BUG-006)

### Fixed
- **[BUG-005] ✅ RESOLVED & VERIFIED - Challenge 43 ("Five (5)") Incorrectly Requiring "Četiri":**
  - **Symptom:** In practice review (`/lesson/practice`) and Unit 4 Lesson 1, selecting **`Pet`** (Five) was marked incorrect (red highlight), while **`Četiri`** (Four) was accepted.
  - **Root Cause:** In `challenge_options` for Challenge 43, Option 2680 (`Četiri`) had `correct: true` while Option 2681 (`Pet`) had `correct: false`.
  - **Fix:** Flipped the boolean flags in Neon Postgres so `Pet` (ID: 2681) is `true` and `Četiri` (ID: 2680) is `false`. Verified 100% precision.
- **[BUG-006] ✅ RESOLVED & VERIFIED - Duplicate Slide SVG Used for "Swing" (`Ljuljačka` vs `Tobogan`):**
  - **Symptom:** In Unit 12 Lesson 1 (Challenge 199), both **`Ljuljačka`** (Swing) and **`Tobogan`** (Slide) displayed the exact same orange slide illustration.
  - **Root Cause:** File inspection revealed `public/swing.svg` was a binary copy of `public/slide.svg`.
  - **Fix:** Replaced `public/swing.svg` with a dedicated, authentic vector SVG of a playground A-frame swing set with chains, seat, and crossbars.
- **Practice Session Deep Audit & Additional Visual Collisions Resolved:**
  - Ran automated curriculum audit across all 359 challenges.
  - Identified and resolved 4 additional image collisions:
    - Challenge 1 & 3: `Molim` (Please) re-routed from `/mascot.svg` to `/heart.svg`, leaving `/mascot.svg` exclusive to `Bok` (Hello).
    - Challenge 13: `Baka` (Grandma) assigned new dedicated `/grandma.svg`, distinguishing it from `Mama` (`/woman.svg`).
    - Challenge 14: `Djed` (Grandpa) assigned new dedicated `/grandpa.svg`, distinguishing it from `Tata` (`/man.svg`).
  - Full audit confirms **0 semantic number mismatches, 0 option cardinality errors, and 0 duplicate image collisions** across all 359 challenges.

---

## [2026-10-22] - Tricky Words & Mistake Heatmap Analytics (CR-012)

### Added
- **[CR-012] Tricky Words & Mistake Heatmap Analytics:**
  - Created `challenge_mistakes` telemetry table in Neon Postgres and wired into `reduceHearts()` in `actions/user-progress.ts` and `app/lesson/quiz.tsx` to automatically capture error selections, distractors, and timestamps.
  - Implemented `getTrickyWordsAnalytics()` in `db/queries.ts` computing top tricky vocabulary items, distractor confusion frequencies, and completion accuracy across Units 1–20.
  - Built interactive `<TrickyWordsCard />` inside the Parent Portal at `/admin` featuring:
    - **Top 10 Tricky Words:** Ranked breakdown of words requiring repetition (e.g. `Laku noć` vs `Dobar dan`, `Molim` vs `Hvala`), accuracy percentages, and specific distractor confusions.
    - **Unit Heatmap:** 20-unit visual matrix showing mastery status chips (Mastered 90%+, Solid 75-89%, Needs Review, and Upcoming) with completion counters and precision progress bars.
    - **Offline Family Conversation Starters:** 3 actionable Croatian prompts for breakfast, dinner, and car rides giving parents practical phrases to reinforce tricky concepts away from screens.
  - Integrated into the Parent & Educator Center shell at `/admin`.

---

## [2026-10-22] - Learner Health & Parent Magic Wand Overrides (CR-011)

### Added
- **[CR-011] Learner Health Card & Parent Magic Wand Overrides:**
  - Implemented server actions `adminRefillHearts()`, `adminProtectStreak()`, and `adminAwardPraiseXp()` in `actions/admin-overrides.ts`.
  - Built interactive `<LearnerHealthCard />` inside the Parent Portal at `/admin` displaying active status, heart meters, flame counts, and real-time override tools for each sister.
  - **Instant Heart Refill:** One-click magic wand replenishment to 5/5 hearts, dissolving frustration after difficult lessons without waiting.
  - **Streak Grace Protection:** One-click streak flame boost for busy school days, recitals, or weekend trips so hard-earned flames are never lost.
  - **Real-Life Croatian Praise Award:** Dialog allowing parents to award +25, +50, or custom XP presets (e.g. "Spoke Croatian at dinner! 🇭🇷", "Helped sister practice vocabulary! 🌟") that instantly reflect in both individual learner XP and the family pod celebration meter.

---

## [2026-10-22] - Pod & Family Circle Management Hub (CR-010)

### Added
- **[CR-010] Pod & Family Circle Management Hub:**
  - Built interactive `<PodManagementCard />` inside the Parent Portal at `/admin` showing all active pods, custom invite codes, member counts, and weekly goal progress.
  - Implemented server actions `updatePodSettings()`, `createPod()`, and `deletePod()` in `actions/pod.ts` allowing parents to edit pod names, assign custom invite codes (e.g. `ZGOMBA`, `BAKA`), and adjust weekly celebration goals (500–2,000 XP).
  - Enhanced student-facing `<PodHeader />` dialog on the Leaderboard with a two-tab interface allowing family members to either join an existing pod with a code or create a brand new pod with 1 click.
  - Full relational integrity: deleting non-default pods safely cascades memberships while preserving individual learner XP.

---

## [2026-10-22] - Parent & Admin Access Governance (CR-009)

### Added
- **[CR-009] Parent & Admin Access Governance & Portal Shell:**
  - Modernized `lib/admin.ts` with role-based authorization supporting administrator accounts and `ADMIN_USER_IDS` environment variable, eliminating the obsolete legacy hardcoded gate.
  - Built a dedicated, responsive **Parent & Educator Center** dashboard at `/admin`.
  - Created key metric KPI cards for the Zgomba Family Pod, weekly team XP goal progress, and family streak status.
  - Implemented real-time Learner Health Roster tracking live stats (XP, streaks, hearts, accuracy) for Adriana, Vanessa, and Silvia.
  - Scaffolded modular launch points for upcoming Pod Management (CR-010), Magic Wand Overrides (CR-011), and Tricky Words Analytics (CR-012).
  - Maintained strict child isolation with zero access leaks and seamless back-navigation to the Croatian course map.

---

## [2026-10-22] - Family Pod Name Correction: Zgomba Family (BUG-004)

### Fixed
- **[BUG-004] ✅ RESOLVED & VERIFIED - Family Pod Name and Invite Code Correction:**
  - Renamed the default sister learning circle in Neon Postgres database from "Zubac Family" to **"Zgomba Family"** (`pods.id = 1`).
  - Updated the official family invite code from `ZUBAC6` to **`ZGOMBA`**.
  - Aligned default component props and placeholders across `components/pod-header.tsx` and `components/pod-celebration-meter.tsx`.

---

## [2026-10-22] - Landing Page Course Alignment & Uncovered Flags Removal (CR-008)

### Changed
- **[CR-008] Landing Page Course Alignment & Uncovered Flags Removal:**
  - Removed placeholder buttons and flags for uncovered languages (Spanish, French, Italian, and Japanese) from `app/(marketing)/footer.tsx`.
  - Aligned the public marketing footer to celebrate 2lingo's bespoke Croatian language features:
    - 🇭🇷 **Hrvatski (Croatian)** — Authentic 20-unit curriculum
    - 🔥 **Daily Streaks** — Habit flame retention engine
    - ❤️ **Practice for Hearts** — Low-stress heart practice mini-game
    - 🏡 **Family Pods & Teams** — Collaborative sister learning circles
  - Ensures 100% truth in advertising for parents and young learners.

---

## [2026-10-22] - Peer High-Fives & Social Cheer Engine (CR-007)

### Added
- **[CR-007] Peer High-Fives & Social Cheer Engine (Phase 3):**
  - Added relational `pod_reactions` table to Postgres schema in `db/schema.ts` with migration.
  - Built server actions `sendPodCheer(receiverId, type)` and `claimCheer(cheerId)` in `actions/cheer.ts` with rate-limiting (1 cheer per recipient per calendar day).
  - Built interactive `<CheerButton />` component integrated on the Leaderboard next to each sister's card.
  - Built `<CheerBanner />` notification banner displayed on both `/learn` and `/leaderboard` when unread cheers are waiting.
  - Claiming a high-five awards a micro-bonus of +5 XP to the recipient and propagates +5 XP to active family pods.
  - Child safety and COPPA compliant: pre-set positive reactions only (no open text messaging).

---

## [2026-10-22] - Collaborative Team Celebration Meter (CR-006)

### Added
- **[CR-006] Collaborative Team Celebration Meter (Knowledgehook Engine):**
  - Added `current_xp`, `celebration_unlocked`, and `week_number` columns to the `pods` table in Postgres schema.
  - Implemented `awardPodXp(userId, xp)` action in `actions/pod.ts` ensuring that whenever a child completes a lesson or practice quiz, their earned XP simultaneously boosts all family/class pods they belong to.
  - Wired collaborative XP accumulation into `actions/challenge-progress.ts` and `actions/user-progress.ts`.
  - Built interactive `<PodCelebrationMeter />` component featuring a dynamic progress thermometer, percentage tracker, remaining XP countdown, and a full-screen Confetti Party celebration modal.
  - Initialized Zubac Family pod to 740 / 1,000 XP (74%) to give Adriana, Vanessa, and Silvia an exciting, achievable collaborative milestone.
  - Zero disruption to individual learner accounts; fully compliant with all curriculum and architectural standards.

---

## [2026-10-22] - Learning Pods & Family Circles Engine (CR-005)

### Added
- **[CR-005] Learning Pods & Family Circles Engine (Phase 1):**
  - Added relational `pods` and `pod_members` tables to Postgres schema in `db/schema.ts`.
  - Created initial `"Zubac Family"` pod (ID: 1, Invite Code: `ZUBAC6`) with Adriana as admin, and Vanessa and Silvia as members.
  - Replaced hardcoded username matching in `getTopTenUsers` with dynamic relational pod scoping, permanently securing kid privacy while enabling dynamic multi-pod participation.
  - Created server actions `joinPodByCode()` and `createPod()` in `actions/pod.ts`.
  - Added `<PodHeader />` component to the Leaderboard showing pod name, member count badge, copyable invite code, and interactive "Join Pod" modal dialog.
  - Zero disruption to existing learner data; preserved all XP, streaks, and hearts.

---

## [2026-10-22] - Daily Streak Counter & Habit Flame Engine (CR-004)

### Added
- **[CR-004] Daily Streak Counter & Habit Flame Engine:**
  - Added `streak` (integer, default 0) and `last_active_date` (text `YYYY-MM-DD`) columns to `user_progress` with automated migration.
  - Implemented consecutive calendar day streak calculation algorithm in `lib/streak.ts` (`calculateStreak`).
  - Wired streak tracking into lesson completion (`upsertChallengeProgress`) and practice sessions (`awardPracticeSessionHeart`).
  - Designed custom flame badge asset (`public/streak.svg`) and integrated it into the `UserProgress` header bar across `/learn`, `/leaderboard`, and `/quests`.
  - Added interactive Daily Streak Modal with celebratory animations and habit guidance when clicking the flame icon.
  - Integrated streak metrics into the Leaderboard (`🔥 [N] day(s) • 💔 [N] hearts used`).
  - Baseline initialization safely preserved all existing XP, hearts, and progress for Adriana, Vanessa, and Silvia with zero disruption.

---

## [2026-10-22] - Pedagogical Upgrades: Deductive Elimination, Practice-to-Earn & Accuracy Leaderboard (CR-001, CR-002, CR-003)

### Added
- **[CR-001] Deductive Elimination ("Aha!" Discovery Standard):**
  - Updated Unit 7 Lesson 3 ("Jump!" / "Skoči" and "Run!" / "Trči") to use mastered words from earlier units as distractors (*Jabuka*, *Kuća*, *Pas*).
  - Eliminates blind 25% guessing in text-only challenges; children deduce the answer via process-of-elimination.
  - Codified as the pedagogical rule in `docs/CURRICULUM_STANDARDS.md` underpinning all 20 units.
- **[CR-003] Hearts-Used Metric on Leaderboard:**
  - Added `hearts_used` column to `user_progress` and migrated Neon DB.
  - Increment counter automatically on `reduceHearts()` when mistakes occur.
  - Displayed `💔 [N] hearts used` alongside XP under each learner's name on the leaderboard.
  - Seeded initial baseline accuracy: Adriana (4 hearts used), Vanessa (7 hearts used), Silvia (15 hearts used).
- **[CR-002] Practice-to-Earn-a-Heart Engine (Concept A) & Voluntary Practice:**
  - Replaced unmetered "Free Refill" button with "💪 Practice to Earn a Heart (+1 ❤️)".
  - Built dedicated `/lesson/practice` review route with interactive `PracticeQuiz`.
  - Questions dynamically sourced from completed review challenges via `getPracticeLesson()`.
  - Mistakes in practice mode never deduct hearts.
  - Completing the 3 questions awards +1 Heart (capped at 5) and +10 XP via `awardPracticeSessionHeart()`.
  - Enabled voluntary practice: clicking the Heart counter in `UserProgress` anytime when hearts < 5 opens a recharge dialog without requiring the child to fail first.
  - Archived Concepts B and C into `docs/HEARTS_AND_GAMIFICATION.md` roadmap backlog.

### Fixed
- **[BUG-001] ✅ RESOLVED & VERIFIED - Heart Click Inactivity in Lesson Header & Production Deploy Sync:**
  - Resolved issue where clicking the Heart icon at top-right inside an active lesson (`app/lesson/header.tsx`) was a non-interactive static `div`. Converted to an interactive button that displays the Practice Recharge modal (`Need a Heart? Current: X/5 ❤️`) with one-click routing to `/lesson/practice`.
  - Triggered Render deployment synchronization (`dep-dbd315vavr4c73998im0`) so all voluntary practice triggers in `components/user-progress.tsx` and `app/lesson/header.tsx` are live in production.
  - Verified and passed end-to-end testing with active learner Silvia (4 hearts).
- **[BUG-002] ✅ RESOLVED & VERIFIED - Incorrect Option Mapping in Unit 3 Lesson 4 ("Little cat" -> "Konj"):**
  - **Symptom:** In the Practice Review mini-game (`/lesson/practice`), the question `"Little cat"` required the incorrect answer `"Konj"` (Horse) instead of `"Mala mačka"`.
  - **Root Cause:** In Unit 3 Lesson 4 (Boss Quest), challenges 3 through 6 had their option sets circularly offset during initial coordinate assignment in `scripts/refine-units-1-5.ts`, misaligning questions for "Horse", "Big dog", "Little cat", and "Good dog".
  - **Fix:** Realigned challenges 3, 4, 5, and 6 in the database (`scripts/fix-bug-u3l4.ts`) and seed script (`scripts/refine-units-1-5.ts`):
    - Ch 3: `"Which one of these is 'Horse'?"` -> `Konj` (T)
    - Ch 4: `""Big dog""` -> `Veliki pas` (T)
    - Ch 5: `""Little cat""` -> `Mala mačka` (T)
    - Ch 6: `""Good dog""` -> `Dobar pas` (T)
  - Verified with 0 violations in curriculum audit tool.
- **[BUG-003] ✅ RESOLVED & VERIFIED - Bread Question Incorrectly Requiring "Čokolada" & Unit 3/4 Alignment:**
  - **Symptom:** In Unit 5 Lesson 2 Challenge 4, the question `"Bread"` marked `"Čokolada"` (Chocolate) as correct instead of `"Kruh"` (Bread).
  - **Root Cause:** Coordinate assignment in `scripts/refine-units-1-5.ts` assigned `correct: true` to option 1 (`Čokolada`) instead of option 3 (`Kruh`). Semantic dictionary audit also identified and corrected question-option offsets in Unit 3 Lesson 2 (Duck / Pig) and Unit 4 Lesson 4 (Blue / One / Ten).
  - **Fix:** Realigned options across Unit 5 L2, Unit 3 L2, and Unit 4 L4 in Neon database (`scripts/fix-all-mismatched-challenges.ts`) and updated `scripts/refine-units-1-5.ts`:
    - Unit 5 L2 Ch 4: `"Bread"` -> `Kruh` (T) vs `Čokolada`, `Sladoled`, `Jabuka`
    - Unit 3 L2 Ch 3: `"the duck"` -> `Patka` (T)
    - Unit 3 L2 Ch 4: `"Pig"` -> `Svinja` (T)
    - Unit 4 L4 Ch 4: `"Blue"` -> `Plava` (T)
    - Unit 4 L4 Ch 5: `"One"` -> `Jedan` (T)
    - Unit 4 L4 Ch 6: `"Ten"` -> `Deset` (T)
  - Full automated semantic scan across all 359 challenges confirms 0 remaining semantic mismatches.

---

## [2026-10-22] - Stage 4 Deployment, Visual Scaffolding & Leaderboard Governance

### Added
- **Stage 4 Curriculum (Units 16–20):**
  - Unit 16: *U školi i učionici* (School & Learning)
  - Unit 17: *Priroda i divlje životinje* (Wild Nature & Animals)
  - Unit 18: *Putovanje i prijevoz* (Travel, Ferries & Adventure)
  - Unit 19: *U kuhinji: Kuhanje i obitelj* (Cooking & Family Kitchen)
  - Unit 20: *Hrvatski blagdani i rođendan* (Birthdays & Celebrations)
  - 20 new lessons (including 5 new Boss Quests with Golden Trophy Crown).
  - 90 new challenges (all 4-option 2×2 grid).
- **144 High-Resolution Vector Illustrations:**
  - Added clean open-source vector SVGs in `public/*.svg` covering toys, animals, food, vehicles, nature, clothes, and body parts.
- **76 New Croatian Neural MP3s:**
  - Full voiceover with `hr-HR-GabrijelaNeural` for all Stage 4 phrases.
- **Progressive Scaffolding Fading Standard:**
  - Enforced image presence on Lesson 1 discoveries only; removed images from Lessons 2, 3, and 4 (Super Izazov) to test true retention.
- **Kids-Only Leaderboard Privacy:**
  - Filtered test accounts (`phil`, `J`) from the leaderboard.
  - Positioned Silvia (890 XP) in 3rd place behind Vanessa (910 XP) and Adriana (930 XP).
- **Living Documentation & Governance Suite (`docs/`):**
  - Added `docs/GOVERNANCE.md`, `docs/CURRICULUM_STANDARDS.md`, `docs/HEARTS_AND_GAMIFICATION.md`, `docs/ARCHITECTURE.md`, and `docs/CHANGELOG.md`.

---

## [2026-10-21] - Stage 3 Curriculum & Quality Standards Refinement

### Added
- **Stage 3 Curriculum (Units 11–15):** Daily Verbs, Town/Park, Prepositions, Bakery/Store, Sports/Celebrations.
- **Automated Option Auditor:** `scripts/audit-options.ts` checking for symmetry and 4 options.
- **Viewport Auto-Scroll:** Smooth scrolling to active lesson node `#current-lesson`.
- **Sliding-Scale Quests:** Milestone goals up to 10,000 XP with 3-tier sliding window.

---

## [2026-10-20] - Platform Launch & Base Architecture

### Added
- Dedicated Croatian-first platform deployment on Render (`twolingo.onrender.com`).
- Initial Units 1–10 (Greetings, Family, Animals, Numbers/Colors, Food, House, Body, Summer, Clothes, Weather).
- Neon Postgres schema setup with Drizzle ORM.
- Clerk authentication with kid profiles.
