// @vitest-environment jsdom
import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";

import {
  CroatianJourneyPassport,
  deriveJourneyInputs,
} from "@/components/quests/croatian-journey-passport";
import { JOURNEY_LEVELS, WORLDS_METADATA } from "@/lib/v2/journey-metadata";

function buildUnitRange(start: number, end: number, completedUpTo: number) {
  const units = [];
  for (let order = start; order <= end; order++) {
    const isCompleted = order <= completedUpTo;
    units.push({
      order,
      lessons: [
        { completed: isCompleted },
        { completed: isCompleted },
        { completed: isCompleted },
      ],
    });
  }
  return units;
}

describe("CR-100: Croatian Journey Passport on /quests", () => {
  it("renders #journey anchor and groups all 12 Croatian Worlds into Levels 1–3", () => {
    const { container } = render(
      <CroatianJourneyPassport activeUnitOrder={1} completedUnitOrders={[]} />
    );

    const section = container.querySelector("#journey");
    expect(section).toBeInTheDocument();
    expect(section?.tagName).toBe("SECTION");

    for (const level of JOURNEY_LEVELS) {
      expect(
        screen.getByRole("heading", {
          level: 3,
          name: `${level.title}: ${level.name}`,
        })
      ).toBeInTheDocument();
    }

    for (const world of WORLDS_METADATA) {
      expect(
        screen.getByRole("heading", {
          level: 4,
          name: `W${world.worldNumber}: ${world.stageName}`,
        })
      ).toBeInTheDocument();
      expect(screen.getByText(world.regionTheme)).toBeInTheDocument();
      expect(screen.getByText(world.unitRangeLabel)).toBeInTheDocument();
      expect(
        screen.getAllByText(world.accentEmoji).length
      ).toBeGreaterThanOrEqual(1);
    }
  });

  it("renders World 1 as active with 0/5 units progressbar and Worlds 2–12 as non-clickable upcoming cards for a fresh learner", () => {
    render(
      <CroatianJourneyPassport activeUnitOrder={1} completedUnitOrders={[]} />
    );

    expect(screen.getByText("0/12 Worlds Stamped")).toBeInTheDocument();
    expect(screen.getByText("📍 You Are Here")).toBeInTheDocument();
    expect(screen.getByText("0/5 units")).toBeInTheDocument();

    const progressBar = screen.getByRole("progressbar", {
      name: /World 1 unit progress/i,
    });
    expect(progressBar).toBeInTheDocument();

    // Only World 1 is clickable
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/learn?level=1#unit-1");

    // Worlds 2–12 are locked/upcoming with zero dead-end links
    const upcomingBadges = screen.getAllByText("🔒 Upcoming");
    expect(upcomingBadges).toHaveLength(11);
    expect(screen.getByText("Unlocks at Unit 6")).toBeInTheDocument();
    expect(screen.getByText("Unlocks at Unit 56")).toBeInTheDocument();

    const disabledArticles = document.querySelectorAll(
      'article[aria-disabled="true"]'
    );
    expect(disabledArticles).toHaveLength(11);
    disabledArticles.forEach((article) => {
      expect(within(article as HTMLElement).queryAllByRole("link")).toHaveLength(
        0
      );
    });
  });

  it("renders Worlds 1–4 completed, World 5 current (2/5 units), and Worlds 6–12 upcoming for a mid-course learner at Unit 23", () => {
    const completed = Array.from({ length: 22 }, (_, i) => i + 1);
    render(
      <CroatianJourneyPassport
        activeUnitOrder={23}
        completedUnitOrders={completed}
      />
    );

    expect(screen.getByText("4/12 Worlds Stamped")).toBeInTheDocument();
    expect(screen.getAllByText("✅ Completed")).toHaveLength(4);
    expect(screen.getAllByText("📍 You Are Here")).toHaveLength(1);
    expect(screen.getAllByText("🔒 Upcoming")).toHaveLength(7);

    expect(screen.getAllByText("5/5 units")).toHaveLength(4);
    expect(screen.getByText("2/5 units")).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(5);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/learn?level=1#unit-1",
      "/learn?level=1#unit-6",
      "/learn?level=1#unit-11",
      "/learn?level=1#unit-16",
      "/learn?level=2#unit-21",
    ]);
  });

  it("marks all 12 worlds completed with 12 clickable links and zero upcoming cards when all 60 units are completed", () => {
    const allUnits = buildUnitRange(1, 60, 60);
    const derived = deriveJourneyInputs({ activeLesson: undefined }, allUnits);

    expect(derived.activeUnitOrder).toBe(61);
    expect(derived.completedUnitOrders).toHaveLength(60);

    render(
      <CroatianJourneyPassport
        activeUnitOrder={derived.activeUnitOrder}
        completedUnitOrders={derived.completedUnitOrders}
      />
    );

    expect(screen.getByText("12/12 Worlds Stamped")).toBeInTheDocument();
    expect(screen.getByText(/All 12 Worlds Completed!/i)).toBeInTheDocument();
    expect(screen.getAllByText("✅ Completed")).toHaveLength(12);
    expect(screen.queryByText("🔒 Upcoming")).not.toBeInTheDocument();
    expect(screen.queryByText("📍 You Are Here")).not.toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(12);
    expect(links[0]).toHaveAttribute("href", "/learn?level=1#unit-1");
    expect(links[11]).toHaveAttribute("href", "/learn?level=3#unit-56");
  });

  it("derives 0-progress and mid-course inputs accurately from courseProgress and units", () => {
    const freshUnits = buildUnitRange(1, 60, 0);
    expect(
      deriveJourneyInputs({ activeLesson: { unit: { order: 1 } } }, freshUnits)
    ).toEqual({
      activeUnitOrder: 1,
      completedUnitOrders: [],
    });

    const midUnits = buildUnitRange(1, 60, 22);
    expect(
      deriveJourneyInputs({ activeLesson: { unit: { order: 23 } } }, midUnits)
    ).toEqual({
      activeUnitOrder: 23,
      completedUnitOrders: Array.from({ length: 22 }, (_, i) => i + 1),
    });
  });
});
