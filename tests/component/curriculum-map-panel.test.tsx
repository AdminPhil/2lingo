/**
 * @vitest-environment jsdom
 */
import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";

// Mock Clerk server so db/queries.ts can be imported safely in jsdom
vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn().mockResolvedValue({ userId: "admin_1" }),
}));

// In-memory relational fixture store for getLearnersActiveUnitOrders tests
const mockDbFixtures = vi.hoisted(() => ({
  userProgress: [] as Array<{ userId: string; activeCourseId: number | null }>,
  units: [] as Array<{ id: number; courseId: number; order: number }>,
  lessons: [] as Array<{ id: number; unitId: number; order: number }>,
  challenges: [] as Array<{ id: number; lessonId: number; order: number }>,
  challengeProgress: [] as Array<{
    userId: string;
    challengeId: number;
    completed: boolean;
  }>,
  selectCalls: [] as Array<{ table: string }>,
}));

function unwrapDrizzleParam(val: any): any {
  if (val && typeof val === "object" && "value" in val && !Array.isArray(val)) {
    return unwrapDrizzleParam(val.value);
  }
  return val;
}

function unwrapDrizzleValue(val: any): any {
  const unwrapped = unwrapDrizzleParam(val);
  if (Array.isArray(unwrapped)) {
    return unwrapped.map((item) => unwrapDrizzleValue(item));
  }
  return unwrapped;
}

function extractInArrayValues(condition: any): any[] | null {
  if (!condition || !Array.isArray(condition.queryChunks)) return null;
  const chunks = condition.queryChunks;
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (
      chunk?.value &&
      Array.isArray(chunk.value) &&
      typeof chunk.value[0] === "string" &&
      chunk.value[0].trim() === "in"
    ) {
      const val = unwrapDrizzleValue(chunks[i + 1]);
      return Array.isArray(val) ? val : null;
    }
    if (chunk?.queryChunks) {
      const nested = extractInArrayValues(chunk);
      if (nested) return nested;
    }
  }
  return null;
}

function getDrizzleTableName(table: any): string {
  if (!table) return "unknown";
  return (
    table[Symbol.for("drizzle:Name")] ||
    table[Symbol.for("drizzle:OriginalName")] ||
    table._?.name ||
    table.name ||
    "unknown"
  );
}

vi.mock("@/db/drizzle", () => {
  return {
    __esModule: true,
    default: {
      select: vi.fn(() => ({
        from: vi.fn((table: any) => {
          const rawName = getDrizzleTableName(table);
          const tableName =
            rawName === "user_progress"
              ? "userProgress"
              : rawName === "units"
              ? "units"
              : rawName === "challenge_progress"
              ? "challengeProgress"
              : "unknown";

          mockDbFixtures.selectCalls.push({ table: tableName });

          const executeQuery = (whereClause?: any) => {
            const filterIds = extractInArrayValues(whereClause);

            if (tableName === "userProgress") {
              const rows = filterIds
                ? mockDbFixtures.userProgress.filter((r) =>
                    filterIds.includes(r.userId)
                  )
                : mockDbFixtures.userProgress;
              return rows.map((r) => ({ ...r }));
            }

            if (tableName === "challengeProgress") {
              const rows = filterIds
                ? mockDbFixtures.challengeProgress.filter((r) =>
                    filterIds.includes(r.userId)
                  )
                : mockDbFixtures.challengeProgress;
              return rows.map((r) => ({ ...r }));
            }

            if (tableName === "units") {
              // Inner-join units -> lessons -> challenges (skips 0-challenge lessons)
              const joined: Array<{
                courseId: number;
                unitOrder: number;
                lessonId: number;
                lessonOrder: number;
                challengeId: number;
              }> = [];

              const matchingUnits = filterIds
                ? mockDbFixtures.units.filter((u) =>
                    filterIds.includes(u.courseId)
                  )
                : mockDbFixtures.units;

              for (const unit of matchingUnits) {
                const unitLessons = mockDbFixtures.lessons.filter(
                  (l) => l.unitId === unit.id
                );
                for (const lesson of unitLessons) {
                  const lessonChallenges = mockDbFixtures.challenges.filter(
                    (c) => c.lessonId === lesson.id
                  );
                  for (const challenge of lessonChallenges) {
                    joined.push({
                      courseId: unit.courseId,
                      unitOrder: unit.order,
                      lessonId: lesson.id,
                      lessonOrder: lesson.order,
                      challengeId: challenge.id,
                    });
                  }
                }
              }

              joined.sort(
                (a, b) =>
                  a.courseId - b.courseId ||
                  a.unitOrder - b.unitOrder ||
                  a.lessonOrder - b.lessonOrder ||
                  a.challengeId - b.challengeId
              );

              return joined;
            }

            return [];
          };

          const chain: any = {
            innerJoin: vi.fn(() => chain),
            where: vi.fn((whereClause: any) => {
              const rows = executeQuery(whereClause);
              const resultPromise = Promise.resolve(rows) as Promise<any> & {
                orderBy: (...args: any[]) => Promise<any>;
              };
              resultPromise.orderBy = vi.fn(() => Promise.resolve(rows));
              return resultPromise;
            }),
          };

          return chain;
        }),
      })),
    },
  };
});

// Mock unrelated AdminCommandCenter child modals/cards so we test real AdminCommandCenter + real CurriculumMapPanel
vi.mock("@/components/admin/parent-setup-wizard-modal", () => ({
  ParentSetupWizardModal: () => null,
}));
vi.mock("@/components/admin/teacher-setup-wizard-modal", () => ({
  TeacherSetupWizardModal: () => null,
}));
vi.mock("@/components/admin/add-child-modal", () => ({
  AddChildModal: () => null,
}));
vi.mock("@/components/admin/join-slide-modal", () => ({
  JoinSlideModal: () => null,
}));
vi.mock("@/components/admin/pod-management-card", () => ({
  PodManagementCard: () => null,
}));
vi.mock("@/components/admin/how-to-add-children-card", () => ({
  HowToAddChildrenCard: () => null,
}));
vi.mock("@/components/admin/learner-health-card", () => ({
  LearnerHealthCard: () => <div data-testid="learner-health-card" />,
}));
vi.mock("@/components/admin/tricky-words-card", () => ({
  TrickyWordsCard: () => <div data-testid="tricky-words-card" />,
}));

import {
  CurriculumMapPanel,
  type CurriculumMapLearner,
} from "@/components/admin/curriculum-map-panel";
import { AdminCommandCenter } from "@/components/admin/admin-command-center";
import { WORLDS_METADATA } from "@/lib/v2/journey-metadata";
import { getLearnersActiveUnitOrders } from "@/db/queries";

describe("CurriculumMapPanel", () => {
  beforeEach(() => {
    document.body.style.overflow = "";
    document.body.removeAttribute("data-scroll-locked");
  });

  it("renders all 3 Levels and all 12 Worlds with regional badges, unit ranges, CEFR band, and grammar focus", () => {
    render(<CurriculumMapPanel learners={[]} teamName="Zgomba Family" />);

    expect(screen.getByText(/Level 1: First Steps/i)).toBeInTheDocument();
    expect(screen.getByText(/Level 2: Young Explorer/i)).toBeInTheDocument();
    expect(screen.getByText(/Level 3: Grand Adventurer/i)).toBeInTheDocument();

    expect(screen.getByText("W1–W4")).toBeInTheDocument();
    expect(screen.getByText("W5–W8")).toBeInTheDocument();
    expect(screen.getByText("W9–W12")).toBeInTheDocument();

    for (const world of WORLDS_METADATA) {
      const card = screen.getByTestId(`world-card-${world.worldNumber}`);
      expect(card).toBeInTheDocument();
      expect(within(card).getByText(`World ${world.worldNumber}: ${world.stageName}`)).toBeInTheDocument();
      expect(within(card).getByText(world.regionTheme)).toBeInTheDocument();
      expect(within(card).getByText(world.unitRangeLabel)).toBeInTheDocument();
      expect(within(card).getByText(world.cefrBand)).toBeInTheDocument();
      for (const topic of world.grammarFocus) {
        expect(within(card).getByText(topic)).toBeInTheDocument();
      }
    }

    expect(screen.getByText("U1–U5")).toBeInTheDocument();
    expect(screen.getByText("U56–U60")).toBeInTheDocument();
  });

  it("pins learner avatars onto their exact active World with tooltips, fallback avatar, and parent role distinction", () => {
    const learners: CurriculumMapLearner[] = [
      {
        userId: "u_unit1",
        userName: "Luka",
        userImageSrc: "/avatars/luka.png",
        activeUnitOrder: 1,
      },
      {
        userId: "u_unit5",
        userName: "Mia",
        userImageSrc: "/avatars/mia.png",
        activeUnitOrder: 5,
      },
      {
        userId: "u_unit6",
        userName: "Roko",
        userImageSrc: "/avatars/roko.png",
        activeUnitOrder: 6,
      },
      {
        userId: "u_unit13",
        userName: "Ana",
        userImageSrc: "/avatars/ana.png",
        activeUnitOrder: 13,
        role: "learner",
      },
      {
        userId: "u_unit60",
        userName: "Marko",
        userImageSrc: "/avatars/matija.png",
        activeUnitOrder: 60,
      },
      {
        userId: "u_undef",
        userName: "Phil",
        userImageSrc: "",
        activeUnitOrder: undefined,
        role: "parent",
      },
    ];

    render(<CurriculumMapPanel learners={learners} teamName="Zgomba Family" />);

    // W1: Luka (U1), Mia (U5), Phil (undefined -> U1, parent)
    const w1Pins = screen.getByTestId("world-pins-1");
    expect(within(w1Pins).getByTestId("learner-pin-u_unit1")).toBeInTheDocument();
    expect(within(w1Pins).getByTestId("learner-pin-u_unit5")).toBeInTheDocument();
    expect(within(w1Pins).getByTestId("learner-pin-u_undef")).toBeInTheDocument();

    // W2: Roko (U6)
    const w2Pins = screen.getByTestId("world-pins-2");
    expect(within(w2Pins).getByTestId("learner-pin-u_unit6")).toBeInTheDocument();

    // W3: Ana (U13, role: "learner")
    const w3Pins = screen.getByTestId("world-pins-3");
    expect(within(w3Pins).getByTestId("learner-pin-u_unit13")).toBeInTheDocument();

    // W12: Marko (U60)
    const w12Pins = screen.getByTestId("world-pins-12");
    expect(within(w12Pins).getByTestId("learner-pin-u_unit60")).toBeInTheDocument();

    // Verify img src, alt, and title tooltips
    const lukaImg = screen.getByAltText("Luka") as HTMLImageElement;
    expect(lukaImg.getAttribute("src")).toBe("/avatars/luka.png");
    expect(screen.getByTestId("learner-pin-u_unit1")).toHaveAttribute(
      "title",
      "Luka • Unit 1"
    );

    expect(screen.getByTestId("learner-pin-u_unit13")).toHaveAttribute(
      "title",
      "Ana • Unit 13"
    );

    // Fallback mascot.png when userImageSrc is empty + (Parent) distinction
    const philImg = screen.getByAltText("Phil") as HTMLImageElement;
    expect(philImg.getAttribute("src")).toBe("/mascot.png");
    const philPin = screen.getByTestId("learner-pin-u_undef");
    expect(philPin).toHaveAttribute("title", "Phil (Parent) • Unit 1");
    expect(within(philPin).getByText("(Parent)")).toBeInTheDocument();
  });

  it("handles empty learners array gracefully while still displaying all 12 Worlds", () => {
    render(<CurriculumMapPanel learners={[]} teamName="Empty Team" />);

    expect(screen.getByTestId("curriculum-map-empty-state")).toBeInTheDocument();
    expect(screen.getByText("0 Active Learners")).toBeInTheDocument();

    for (let w = 1; w <= 12; w++) {
      expect(screen.getByTestId(`world-card-${w}`)).toBeInTheDocument();
    }
  });

  it("updates pinned avatars when re-rendered with Pod Switcher filtered learners", () => {
    const pod1Learners: CurriculumMapLearner[] = [
      {
        userId: "pod1_child",
        userName: "Luka",
        userImageSrc: "/avatars/luka.png",
        activeUnitOrder: 2,
      },
    ];

    const pod2Learners: CurriculumMapLearner[] = [
      {
        userId: "pod2_child",
        userName: "Delfi",
        userImageSrc: "/avatars/delfi.png",
        activeUnitOrder: 27,
      },
    ];

    const { rerender } = render(
      <CurriculumMapPanel learners={pod1Learners} teamName="Family Pod" />
    );

    expect(
      within(screen.getByTestId("world-pins-1")).getByTestId("learner-pin-pod1_child")
    ).toBeInTheDocument();
    expect(screen.queryByTestId("learner-pin-pod2_child")).not.toBeInTheDocument();

    rerender(
      <CurriculumMapPanel learners={pod2Learners} teamName="Classroom Pod" />
    );

    expect(screen.queryByTestId("learner-pin-pod1_child")).not.toBeInTheDocument();
    // Unit 27 -> ceil(27/5) = World 6
    expect(
      within(screen.getByTestId("world-pins-6")).getByTestId("learner-pin-pod2_child")
    ).toBeInTheDocument();
  });

  it("expands and collapses a World card inline with 5 units and dinner-table prompt without scroll-lock or mutating lesson links", () => {
    const { container } = render(
      <CurriculumMapPanel
        learners={[
          {
            userId: "u1",
            userName: "Luka",
            userImageSrc: "/avatars/luka.png",
            activeUnitOrder: 13,
          },
        ]}
      />
    );

    const world3Card = screen.getByTestId("world-card-3");
    const triggerButton = within(world3Card).getByRole("button");
    expect(triggerButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("world-accordion-3")).not.toBeInTheDocument();

    // Expand World 3
    fireEvent.click(triggerButton);
    expect(triggerButton).toHaveAttribute("aria-expanded", "true");

    const accordion = screen.getByTestId("world-accordion-3");
    const world3 = WORLDS_METADATA[2];
    for (const unit of world3.units) {
      expect(
        within(accordion).getByText(`Unit ${unit.order}: ${unit.croatianTitle}`)
      ).toBeInTheDocument();
      expect(within(accordion).getByText(unit.englishTitle)).toBeInTheDocument();
      expect(within(accordion).getByText(unit.grammarTopic)).toBeInTheDocument();
    }

    expect(within(accordion).getByText(/Ask at the dinner table/i)).toBeInTheDocument();
    expect(within(accordion).getByText(world3.dinnerTablePrompt)).toBeInTheDocument();

    // CR-087 scroll-lock check: body must not be scroll-locked
    expect(document.body.style.overflow).not.toBe("hidden");
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);

    // Zero mutating /lesson/ links
    expect(container.querySelectorAll('a[href*="/lesson"]').length).toBe(0);

    // Collapse World 3
    fireEvent.click(triggerButton);
    expect(triggerButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("world-accordion-3")).not.toBeInTheDocument();
    expect(document.body.style.overflow).not.toBe("hidden");
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);
  });
});

describe("AdminCommandCenter Curriculum Map Tab", () => {
  const baseProps = {
    parentName: "Phil",
    superAdmin: true,
    activePodId: 1,
    podName: "Zgomba Family",
    podType: "family",
    inviteCode: "ZGOMBA",
    currentXp: 450,
    targetXp: 1000,
    progressPercent: 45,
    activeStreakCount: 1,
    formattedPods: [
      {
        id: 1,
        name: "Zgomba Family",
        type: "family",
        inviteCode: "ZGOMBA",
        targetXp: 1000,
        currentXp: 450,
        celebrationUnlocked: false,
        memberCount: 2,
        members: [],
      },
    ],
    availableUsers: [],
    analyticsData: {
      topTrickyWords: [],
      unitMasteries: [],
      conversationPrompts: [],
      totalMistakes: 0,
      totalCompleted: 0,
      overallAccuracyRate: 100,
    },
  };

  it("switches to the Curriculum Map tab and reflects pod-filtered learners", () => {
    const podLearners = [
      {
        userId: "luka_1",
        userName: "Luka",
        userImageSrc: "/avatars/luka.png",
        points: 120,
        hearts: 5,
        heartsUsed: 0,
        streak: 3,
        lastActiveDate: "2026-11-30",
        activeUnitOrder: 13,
      },
    ];

    const { rerender } = render(
      <AdminCommandCenter {...baseProps} learners={podLearners} />
    );

    const mapTabBtn = screen.getByRole("button", { name: /Curriculum Map/i });
    expect(mapTabBtn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(mapTabBtn);
    expect(mapTabBtn).toHaveAttribute("aria-pressed", "true");

    expect(screen.getByText("12-World Croatian Curriculum Map")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("world-pins-3")).getByTestId("learner-pin-luka_1")
    ).toBeInTheDocument();

    // Simulate Pod Switcher update
    const classroomLearners = [
      {
        userId: "mia_2",
        userName: "Mia",
        userImageSrc: "/avatars/mia.png",
        points: 300,
        hearts: 5,
        heartsUsed: 0,
        streak: 5,
        lastActiveDate: "2026-11-30",
        activeUnitOrder: 34,
      },
    ];

    rerender(
      <AdminCommandCenter
        {...baseProps}
        activePodId={2}
        podName="Saturday Heritage School"
        podType="classroom"
        learners={classroomLearners}
      />
    );

    expect(screen.queryByTestId("learner-pin-luka_1")).not.toBeInTheDocument();
    // Unit 34 -> ceil(34/5) = World 7
    expect(
      within(screen.getByTestId("world-pins-7")).getByTestId("learner-pin-mia_2")
    ).toBeInTheDocument();
  });
});

describe("getLearnersActiveUnitOrders", () => {
  beforeEach(() => {
    mockDbFixtures.userProgress = [];
    mockDbFixtures.units = [];
    mockDbFixtures.lessons = [];
    mockDbFixtures.challenges = [];
    mockDbFixtures.challengeProgress = [];
    mockDbFixtures.selectCalls = [];
  });

  it("returns empty object without querying DB when userIds is empty", async () => {
    const res = await getLearnersActiveUnitOrders([]);
    expect(res).toEqual({});
    expect(mockDbFixtures.selectCalls).toHaveLength(0);

    const resBlank = await getLearnersActiveUnitOrders([""]);
    expect(resBlank).toEqual({});
    expect(mockDbFixtures.selectCalls).toHaveLength(0);
  });

  it("deduplicates duplicate userIds and defaults to 1 when no activeCourseId", async () => {
    mockDbFixtures.userProgress = [
      { userId: "u1", activeCourseId: null },
    ];

    const res = await getLearnersActiveUnitOrders(["u1", "u1", "u_missing"]);
    expect(res).toEqual({
      u1: 1,
      u_missing: 1,
    });
    // Only 1 query (userProgress) when there are no activeCourseIds
    expect(mockDbFixtures.selectCalls).toHaveLength(1);
  });

  it("computes 0 completed challenges -> 1, mid-course -> unitOrder, duplicate challengeProgress, and all completed -> maxUnitOrder", async () => {
    mockDbFixtures.userProgress = [
      { userId: "u_zero", activeCourseId: 1 },
      { userId: "u_mid", activeCourseId: 1 },
      { userId: "u_dup", activeCourseId: 1 },
      { userId: "u_done", activeCourseId: 1 },
    ];

    mockDbFixtures.units = [
      { id: 10, courseId: 1, order: 1 },
      { id: 20, courseId: 1, order: 3 },
      { id: 30, courseId: 1, order: 12 },
    ];
    mockDbFixtures.lessons = [
      { id: 100, unitId: 10, order: 1 },
      { id: 200, unitId: 20, order: 1 },
      { id: 300, unitId: 30, order: 1 },
    ];
    mockDbFixtures.challenges = [
      { id: 1001, lessonId: 100, order: 1 },
      { id: 2001, lessonId: 200, order: 1 },
      { id: 3001, lessonId: 300, order: 1 },
    ];

    mockDbFixtures.challengeProgress = [
      // u_mid finished unit 1, not unit 3
      { userId: "u_mid", challengeId: 1001, completed: true },
      // u_dup has both completed=true and completed=false for unit 1 challenge 1001 -> stays on unit 1
      { userId: "u_dup", challengeId: 1001, completed: true },
      { userId: "u_dup", challengeId: 1001, completed: false },
      // u_done finished all challenges -> pins at maxUnitOrder (12)
      { userId: "u_done", challengeId: 1001, completed: true },
      { userId: "u_done", challengeId: 2001, completed: true },
      { userId: "u_done", challengeId: 3001, completed: true },
    ];

    const res = await getLearnersActiveUnitOrders([
      "u_zero",
      "u_mid",
      "u_dup",
      "u_done",
      "u_mid",
    ]);

    expect(res).toEqual({
      u_zero: 1,
      u_mid: 3,
      u_dup: 1,
      u_done: 12,
    });
    expect(mockDbFixtures.selectCalls.map((c) => c.table)).toEqual([
      "userProgress",
      "units",
      "challengeProgress",
    ]);
  });

  it("skips 0-challenge lessons and handles multiple courses independently", async () => {
    mockDbFixtures.userProgress = [
      { userId: "u_c1", activeCourseId: 1 },
      { userId: "u_c2", activeCourseId: 2 },
    ];

    mockDbFixtures.units = [
      { id: 1, courseId: 1, order: 1 },
      { id: 2, courseId: 1, order: 2 }, // 0-challenge lesson in unit 2
      { id: 3, courseId: 1, order: 4 },
      { id: 4, courseId: 2, order: 1 },
      { id: 5, courseId: 2, order: 7 },
    ];

    mockDbFixtures.lessons = [
      { id: 11, unitId: 1, order: 1 },
      { id: 21, unitId: 2, order: 1 }, // has 0 challenges!
      { id: 31, unitId: 3, order: 1 },
      { id: 41, unitId: 4, order: 1 },
      { id: 51, unitId: 5, order: 1 },
    ];

    mockDbFixtures.challenges = [
      { id: 111, lessonId: 11, order: 1 },
      // lesson 21 intentionally has 0 challenges
      { id: 311, lessonId: 31, order: 1 },
      { id: 411, lessonId: 41, order: 1 },
      { id: 511, lessonId: 51, order: 1 },
    ];

    mockDbFixtures.challengeProgress = [
      // u_c1 completed unit 1 -> should skip 0-challenge unit 2 and land on unit 4
      { userId: "u_c1", challengeId: 111, completed: true },
      // u_c2 completed unit 1 and unit 7 in course 2 -> maxUnitOrder = 7
      { userId: "u_c2", challengeId: 411, completed: true },
      { userId: "u_c2", challengeId: 511, completed: true },
    ];

    const res = await getLearnersActiveUnitOrders(["u_c1", "u_c2"]);
    expect(res).toEqual({
      u_c1: 4,
      u_c2: 7,
    });
  });
});
