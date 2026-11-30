// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";

import { Header } from "@/app/(main)/learn/header";
import { LessonButton } from "@/app/(main)/learn/lesson-button";

describe("CR-100: Decluttered /learn Header & LessonButton hash-scroll guard", () => {
  const originalScrollIntoView = Element.prototype.scrollIntoView;

  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
    window.history.replaceState(null, "", "/learn");
  });

  afterEach(() => {
    vi.useRealTimers();
    Element.prototype.scrollIntoView = originalScrollIntoView;
    window.history.replaceState(null, "", "/");
    vi.restoreAllMocks();
  });

  describe("<Header />", () => {
    it("renders flag, title, Hrvatski label, and compact Journey link to /quests#journey without WorldNavigator clutter", () => {
      render(<Header title="Croatian" />);

      expect(screen.getByAltText("Hrvatska")).toBeInTheDocument();
      expect(screen.getByText("Hrvatski")).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 1, name: "Croatian" })
      ).toBeInTheDocument();

      const journeyLink = screen.getByRole("link", { name: /Journey/i });
      expect(journeyLink).toHaveAttribute("href", "/quests#journey");

      expect(screen.queryByText(/Jump to World/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Unlocked Levels/i)).not.toBeInTheDocument();
      expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    });

    it("clears the fixed 50px MobileHeader on mobile while staying sticky at top-0 on lg viewports", () => {
      const { container } = render(<Header title="Croatian" />);
      const wrapper = container.firstElementChild as HTMLElement;

      expect(wrapper.className).toContain("sticky");
      expect(wrapper.className).toContain("top-[50px]");
      expect(wrapper.className).toContain("lg:top-0");
      expect(wrapper.className).toContain("z-40");
      expect(wrapper.className).toContain("lg:z-50");
    });
  });

  describe("<LessonButton /> hash-scroll guard", () => {
    it("auto-scrolls to #current-lesson after 150ms when no #unit- hash is present", () => {
      render(
        <LessonButton
          id={101}
          index={0}
          totalCount={4}
          current
          percentage={25}
          unitOrder={1}
        />
      );

      expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(150);
      });

      expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
      expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
        behavior: "smooth",
        block: "center",
      });
    });

    it("skips scrollIntoView when window.location.hash targets #unit-6", () => {
      window.history.replaceState(null, "", "/learn?level=1#unit-6");

      render(
        <LessonButton
          id={102}
          index={1}
          totalCount={4}
          current
          percentage={50}
          unitOrder={12}
        />
      );

      act(() => {
        vi.advanceTimersByTime(250);
      });

      expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });

    it("skips scrollIntoView when window.location.hash changes to #unit-1 within the 150ms timer window", () => {
      render(
        <LessonButton
          id={103}
          index={2}
          totalCount={4}
          current
          percentage={50}
          unitOrder={12}
        />
      );

      act(() => {
        vi.advanceTimersByTime(50);
      });
      window.history.replaceState(null, "", "/learn?level=1#unit-1");
      act(() => {
        vi.advanceTimersByTime(150);
      });

      expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });

    it("does not call scrollIntoView for non-current lessons", () => {
      render(
        <LessonButton
          id={104}
          index={3}
          totalCount={4}
          current={false}
          percentage={100}
          unitOrder={1}
        />
      );

      act(() => {
        vi.advanceTimersByTime(250);
      });

      expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });
  });
});
