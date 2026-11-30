import { describe, it, expect } from "vitest";
import { ALL_STAGES } from "@/lib/theme-registry";
import { getLevelForUnitOrder, getUnitRangeForLevel } from "@/lib/v2/lesson-helpers";
import {
  JOURNEY_LEVELS,
  WORLDS_METADATA,
  FIVE_LESSON_RHYTHM,
  getWorldsByLevel,
  getWorldForUnitOrder,
  getActiveWorldNumber,
  computeJourneyProgress,
} from "@/lib/v2/journey-metadata";

describe("lib/v2/journey-metadata.ts - Shared Journey Metadata & Progress Helpers", () => {
  describe("JOURNEY_LEVELS & getWorldsByLevel()", () => {
    it("defines exactly 3 Levels (First Steps, Young Explorer, Grand Adventurer) matching lesson-helpers", () => {
      expect(JOURNEY_LEVELS).toHaveLength(3);
      expect(JOURNEY_LEVELS.map((l) => l.level)).toEqual([1, 2, 3]);

      expect(JOURNEY_LEVELS[0]).toMatchObject({
        level: 1,
        title: "Level 1",
        name: "First Steps",
        croatianName: "Prvi koraci",
        cefrBand: "Pre-A1 → A1.1",
        unitRange: getUnitRangeForLevel(1),
        unitLabel: "Units 1–20",
        worldRangeLabel: "W1–W4",
        emoji: "🌱",
        summary: "Greetings, family, food, colors & everyday Croatian basics",
      });

      expect(JOURNEY_LEVELS[1]).toMatchObject({
        level: 2,
        title: "Level 2",
        name: "Young Explorer",
        croatianName: "Mali istraživač",
        cefrBand: "A1.2 → A2.1",
        unitRange: getUnitRangeForLevel(2),
        unitLabel: "Units 21–40",
        worldRangeLabel: "W5–W8",
        emoji: "🧭",
        summary: "Travel, castles, science, past & future sentences",
      });

      expect(JOURNEY_LEVELS[2]).toMatchObject({
        level: 3,
        title: "Level 3",
        name: "Grand Adventurer",
        croatianName: "Veliki pustolov",
        cefrBand: "A2.2",
        unitRange: getUnitRangeForLevel(3),
        unitLabel: "Units 41–60",
        worldRangeLabel: "W9–W12",
        emoji: "🏔️",
        summary: "Croatian heritage, nature, music & real conversations",
      });
    });

    it("groups all 12 Worlds evenly into 3 Level groups (4 Worlds per Level)", () => {
      const grouped = getWorldsByLevel();
      expect(grouped).toHaveLength(3);

      expect(grouped[0].levelMeta).toEqual(JOURNEY_LEVELS[0]);
      expect(grouped[0].worlds.map((w) => w.worldNumber)).toEqual([1, 2, 3, 4]);

      expect(grouped[1].levelMeta).toEqual(JOURNEY_LEVELS[1]);
      expect(grouped[1].worlds.map((w) => w.worldNumber)).toEqual([5, 6, 7, 8]);

      expect(grouped[2].levelMeta).toEqual(JOURNEY_LEVELS[2]);
      expect(grouped[2].worlds.map((w) => w.worldNumber)).toEqual([9, 10, 11, 12]);
    });
  });

  describe("FIVE_LESSON_RHYTHM", () => {
    it("defines the 5 sequential lesson rhythm steps with exact CR-101 names", () => {
      expect(FIVE_LESSON_RHYTHM).toHaveLength(5);
      expect(FIVE_LESSON_RHYTHM.map((s) => s.step)).toEqual([1, 2, 3, 4, 5]);
      expect(FIVE_LESSON_RHYTHM.map((s) => s.name)).toEqual([
        "See & Hear",
        "Listen",
        "Build Sentences",
        "Spiral Review",
        "Super Izazov",
      ]);

      for (const step of FIVE_LESSON_RHYTHM) {
        expect(step.subtitle.trim().length).toBeGreaterThan(0);
        expect(step.description.trim().length).toBeGreaterThan(0);
        expect(step.emoji.trim().length).toBeGreaterThan(0);
      }
    });
  });

  describe("WORLDS_METADATA & 60-Unit Parity with ALL_STAGES", () => {
    it("derives all 12 Worlds directly from ALL_STAGES with full field parity", () => {
      expect(WORLDS_METADATA).toHaveLength(ALL_STAGES.length);
      expect(WORLDS_METADATA).toHaveLength(12);

      WORLDS_METADATA.forEach((world, index) => {
        const stage = ALL_STAGES[index];
        expect(world.id).toBe(stage.id);
        expect(world.worldNumber).toBe(stage.stage);
        expect(world.level).toBe(getLevelForUnitOrder(stage.unitRange[0]));
        expect(world.stageName).toBe(stage.stageName);
        expect(world.stageCroatianName).toBe(stage.stageCroatianName);
        expect(world.stageBadgeLabel).toBe(stage.stageBadgeLabel);
        expect(world.accentEmoji).toBe(stage.accentEmoji);
        expect(world.unitRange).toEqual(stage.unitRange);
        expect(world.unitRangeLabel).toBe(`U${stage.unitRange[0]}–U${stage.unitRange[1]}`);
        expect(world.regionTheme.trim().length).toBeGreaterThan(0);
        expect(world.regionTheme).not.toContain("World ");
        expect(world.theme).toBe(stage);
        expect(world.cefrBand.trim().length).toBeGreaterThan(0);
        expect(world.grammarFocus.length).toBeGreaterThan(0);
        for (const focus of world.grammarFocus) {
          expect(focus.trim().length).toBeGreaterThan(0);
        }
        expect(world.dinnerTablePrompt.trim().length).toBeGreaterThan(0);
      });

      // Verify canonical CEFR band on World 9 per grammar-ladder.yaml
      expect(WORLDS_METADATA[8].cefrBand).toBe("A2.2");
    });

    it("contains all 60 contiguous units U1–U60 with non-empty bilingual titles and grammar topics", () => {
      const allUnits = WORLDS_METADATA.flatMap((w) => w.units);
      expect(allUnits).toHaveLength(60);
      expect(allUnits.map((u) => u.order)).toEqual(
        Array.from({ length: 60 }, (_, idx) => idx + 1)
      );

      for (const world of WORLDS_METADATA) {
        expect(world.units).toHaveLength(5);
        const [start, end] = world.unitRange;
        world.units.forEach((unit, idx) => {
          const expectedOrder = start + idx;
          expect(unit.order).toBe(expectedOrder);
          expect(unit.order).toBeLessThanOrEqual(end);
          expect(unit.title).toBe(`Unit ${expectedOrder}`);
          expect(unit.croatianTitle.trim().length).toBeGreaterThan(0);
          expect(unit.englishTitle.trim().length).toBeGreaterThan(0);
          expect(unit.grammarTopic.trim().length).toBeGreaterThan(0);
        });
      }

      // Spot-check canonical curriculum unit entries
      const unit1 = allUnits[0];
      expect(unit1.croatianTitle).toBe("Prve riječi i pozdravi");
      expect(unit1.englishTitle).toBe("First Words & Greetings");

      const unit13 = allUnits[12];
      expect(unit13.croatianTitle).toBe("Gdje je to? Prostor i smjer");
      expect(unit13.englishTitle).toBe("Where is it? Positions & Prepositions");
      expect(unit13.grammarTopic.toLowerCase()).toContain("spatial prepositions");

      const unit60 = allUnits[59];
      expect(unit60.croatianTitle).toBe("Lička baština i gorštaci");
      expect(unit60.englishTitle).toBe("Lika Highlander Heritage Capstone");
    });
  });

  describe("getWorldForUnitOrder & getActiveWorldNumber", () => {
    it("maps every unit order 1..60 to the exact World 1..12", () => {
      for (let unitOrder = 1; unitOrder <= 60; unitOrder++) {
        const expectedWorld = Math.ceil(unitOrder / 5);
        expect(getActiveWorldNumber(unitOrder)).toBe(expectedWorld);

        const worldMeta = getWorldForUnitOrder(unitOrder);
        expect(worldMeta.worldNumber).toBe(expectedWorld);
        expect(unitOrder).toBeGreaterThanOrEqual(worldMeta.unitRange[0]);
        expect(unitOrder).toBeLessThanOrEqual(worldMeta.unitRange[1]);
      }
    });

    it("handles world and level boundary transitions accurately", () => {
      expect(getWorldForUnitOrder(5).worldNumber).toBe(1);
      expect(getWorldForUnitOrder(6).worldNumber).toBe(2);
      expect(getWorldForUnitOrder(20).worldNumber).toBe(4);
      expect(getWorldForUnitOrder(21).worldNumber).toBe(5);
      expect(getWorldForUnitOrder(40).worldNumber).toBe(8);
      expect(getWorldForUnitOrder(41).worldNumber).toBe(9);
      expect(getWorldForUnitOrder(60).worldNumber).toBe(12);
      expect(getWorldForUnitOrder(61).worldNumber).toBe(12);

      expect(getActiveWorldNumber(5)).toBe(1);
      expect(getActiveWorldNumber(6)).toBe(2);
      expect(getActiveWorldNumber(20)).toBe(4);
      expect(getActiveWorldNumber(21)).toBe(5);
      expect(getActiveWorldNumber(40)).toBe(8);
      expect(getActiveWorldNumber(41)).toBe(9);
      expect(getActiveWorldNumber(60)).toBe(12);
      expect(getActiveWorldNumber(61)).toBe(12);
    });

    it("clamps invalid, null, undefined, and out-of-bounds unit orders safely", () => {
      // Lower & non-finite fallback to World 1
      for (const badValue of [0, -1, -5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
        expect(getWorldForUnitOrder(badValue).worldNumber).toBe(1);
        expect(getActiveWorldNumber(badValue)).toBe(1);
      }

      expect(getActiveWorldNumber(null)).toBe(1);
      expect(getActiveWorldNumber(undefined)).toBe(1);

      // Finite > 60 clamps to World 12
      expect(getWorldForUnitOrder(100).worldNumber).toBe(12);
      expect(getActiveWorldNumber(100)).toBe(12);
    });
  });

  describe("computeJourneyProgress", () => {
    it("computes fresh-learner progress at Unit 1", () => {
      const progress = computeJourneyProgress(1);
      expect(progress).toHaveLength(12);

      expect(progress[0]).toMatchObject({
        status: "current",
        completedUnitsInWorld: 0,
        totalUnitsInWorld: 5,
        progressPercent: 0,
        href: "/learn?level=1#unit-1",
      });

      for (let i = 1; i < 12; i++) {
        expect(progress[i]).toMatchObject({
          status: "upcoming",
          completedUnitsInWorld: 0,
          totalUnitsInWorld: 5,
          progressPercent: 0,
          href: null,
        });
      }
    });

    it("computes mid-journey progress at Unit 8 both with and without explicit completedUnitOrders", () => {
      const withCompleted = computeJourneyProgress(8, [1, 2, 3, 4, 5, 6, 7]);
      const withoutCompleted = computeJourneyProgress(8);

      for (const result of [withCompleted, withoutCompleted]) {
        expect(result[0]).toMatchObject({
          status: "completed",
          completedUnitsInWorld: 5,
          totalUnitsInWorld: 5,
          progressPercent: 100,
          href: "/learn?level=1#unit-1",
        });

        expect(result[1]).toMatchObject({
          status: "current",
          completedUnitsInWorld: 2,
          totalUnitsInWorld: 5,
          progressPercent: 40,
          href: "/learn?level=1#unit-6",
        });

        for (let i = 2; i < 12; i++) {
          expect(result[i]).toMatchObject({
            status: "upcoming",
            completedUnitsInWorld: 0,
            totalUnitsInWorld: 5,
            progressPercent: 0,
            href: null,
          });
        }
      }
    });

    it("computes Level 2 (Unit 21) and Level 3 (Unit 41) boundary progress accurately", () => {
      const level2Start = computeJourneyProgress(21, Array.from({ length: 20 }, (_, i) => i + 1));
      expect(level2Start.slice(0, 4).every((p) => p.status === "completed" && p.progressPercent === 100)).toBe(true);
      expect(level2Start[4]).toMatchObject({
        status: "current",
        completedUnitsInWorld: 0,
        progressPercent: 0,
        href: "/learn?level=2#unit-21",
      });
      expect(level2Start.slice(5).every((p) => p.status === "upcoming" && p.href === null)).toBe(true);

      const level3Start = computeJourneyProgress(41, Array.from({ length: 40 }, (_, i) => i + 1));
      expect(level3Start.slice(0, 8).every((p) => p.status === "completed" && p.progressPercent === 100)).toBe(true);
      expect(level3Start[8]).toMatchObject({
        status: "current",
        completedUnitsInWorld: 0,
        progressPercent: 0,
        href: "/learn?level=3#unit-41",
      });
      expect(level3Start.slice(9).every((p) => p.status === "upcoming" && p.href === null)).toBe(true);
    });

    it("marks all 12 Worlds completed when activeUnitOrder > 60 or all 60 units are in completedUnitOrders", () => {
      const allSixty = Array.from({ length: 60 }, (_, i) => i + 1);
      const beyond60 = computeJourneyProgress(61);
      const fallbackActiveWithAllCompleted = computeJourneyProgress(1, allSixty);

      for (const result of [beyond60, fallbackActiveWithAllCompleted]) {
        expect(result).toHaveLength(12);
        for (const item of result) {
          expect(item.status).toBe("completed");
          expect(item.completedUnitsInWorld).toBe(5);
          expect(item.totalUnitsInWorld).toBe(5);
          expect(item.progressPercent).toBe(100);
          expect(item.href).toBe(`/learn?level=${item.world.level}#unit-${item.world.unitRange[0]}`);
        }
      }
    });

    it("handles partial completedUnitOrders fallback when activeUnitOrder defaults to 1", () => {
      const w1Done = computeJourneyProgress(1, [1, 2, 3, 4, 5]);
      expect(w1Done[0]).toMatchObject({
        status: "completed",
        completedUnitsInWorld: 5,
        progressPercent: 100,
        href: "/learn?level=1#unit-1",
      });
      expect(w1Done[1].status).toBe("upcoming");
      expect(w1Done[1].href).toBeNull();
    });

    it("consistently reports 5/5 (100%) for all completed prior worlds even when completedUnitOrders is empty or sparse", () => {
      // Case 1: activeUnitOrder in Level 2 (Unit 21, World 5) with empty completedUnitOrders []
      const emptyAt21 = computeJourneyProgress(21, []);
      for (let i = 0; i < 4; i++) {
        expect(emptyAt21[i]).toMatchObject({
          status: "completed",
          completedUnitsInWorld: 5,
          totalUnitsInWorld: 5,
          progressPercent: 100,
          href: `/learn?level=${emptyAt21[i].world.level}#unit-${emptyAt21[i].world.unitRange[0]}`,
        });
      }
      expect(emptyAt21[4]).toMatchObject({
        status: "current",
        completedUnitsInWorld: 0,
        totalUnitsInWorld: 5,
        progressPercent: 0,
        href: "/learn?level=2#unit-21",
      });
      expect(emptyAt21.slice(5).every((p) => p.status === "upcoming" && p.href === null)).toBe(true);

      // Case 2: activeUnitOrder at Unit 8 (World 2) with sparse completedUnitOrders [1, 2]
      const sparseAt8 = computeJourneyProgress(8, [1, 2]);
      expect(sparseAt8[0]).toMatchObject({
        status: "completed",
        completedUnitsInWorld: 5,
        totalUnitsInWorld: 5,
        progressPercent: 100,
        href: "/learn?level=1#unit-1",
      });
      expect(sparseAt8[1]).toMatchObject({
        status: "current",
        completedUnitsInWorld: 0,
        totalUnitsInWorld: 5,
        progressPercent: 0,
        href: "/learn?level=1#unit-6",
      });

      // Case 3: activeUnitOrder at Unit 8 (World 2) with completedUnitOrders [6] (only current world has 1 unit)
      const currentOnlyAt8 = computeJourneyProgress(8, [6]);
      expect(currentOnlyAt8[0]).toMatchObject({
        status: "completed",
        completedUnitsInWorld: 5,
        totalUnitsInWorld: 5,
        progressPercent: 100,
        href: "/learn?level=1#unit-1",
      });
      expect(currentOnlyAt8[1]).toMatchObject({
        status: "current",
        completedUnitsInWorld: 1,
        totalUnitsInWorld: 5,
        progressPercent: 20,
        href: "/learn?level=1#unit-6",
      });
      expect(currentOnlyAt8.slice(2).every((p) => p.status === "upcoming" && p.href === null)).toBe(true);
    });

    it("handles invalid activeUnitOrder inputs gracefully without throwing", () => {
      for (const badActive of [0, -10, Number.NaN, Number.POSITIVE_INFINITY]) {
        const result = computeJourneyProgress(badActive);
        expect(result[0].status).toBe("current");
        expect(result[0].href).toBe("/learn?level=1#unit-1");
        expect(result[1].status).toBe("upcoming");
        expect(result[1].href).toBeNull();
      }
    });
  });
});
