/**
 * @vitest-environment jsdom
 */
import React, { useState } from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, waitFor, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@clerk/nextjs", async () => {
  const mockClerk = await import("@/tests/mocks/clerk");
  return {
    ...mockClerk,
  };
});

import { setMockAuth, resetMockClerk } from "@/tests/mocks/clerk";
import { ALL_STAGES } from "@/lib/theme-registry";
import {
  FIVE_LESSON_RHYTHM,
  JOURNEY_LEVELS,
  WORLDS_METADATA,
} from "@/lib/v2/journey-metadata";
import { HowItWorksModal } from "@/components/marketing/how-it-works-modal";
import { M3RoleHero } from "@/components/onboarding/m3-role-hero";

function ControlledModalHarness({
  initialOpen = true,
  learnerRedirectUrl = "/learn",
  isParent = false,
  onOpenChangeSpy,
  onStartLearningSpy,
}: {
  initialOpen?: boolean;
  learnerRedirectUrl?: string;
  isParent?: boolean;
  onOpenChangeSpy?: (open: boolean) => void;
  onStartLearningSpy?: () => void;
}) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <HowItWorksModal
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChangeSpy?.(nextOpen);
        setOpen(nextOpen);
      }}
      learnerRedirectUrl={learnerRedirectUrl}
      isParent={isParent}
      onStartLearning={onStartLearningSpy}
    />
  );
}

describe("CR-101: Welcome Page 'How Does It Work?' Pill & <HowItWorksModal />", () => {
  beforeEach(() => {
    resetMockClerk();
    setMockAuth(null);
    document.body.style.overflow = "";
    document.body.style.pointerEvents = "";
    document.body.removeAttribute("data-scroll-locked");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("<M3RoleHero /> Pill Integration & Smoke Parity", () => {
    it("renders the 'How does CroLingo work?' pill with modal closed by default and keeps strictly one 'Start Learning (Free)' button", () => {
      render(<M3RoleHero isParent={false} />);

      // Existing smoke selectors remain intact
      expect(
        screen.getByRole("button", { name: /Already have an account\?/i })
      ).toHaveClass("rounded-full");
      expect(
        screen.getAllByRole("button", { name: /Start Learning \(Free\)/i })
      ).toHaveLength(1);
      expect(
        screen.getByRole("button", { name: /I'm a Parent/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /I'm a Teacher/i })
      ).toBeInTheDocument();
      expect(
        screen.getByText("100% Free • COPPA Compliant • No Ads")
      ).toBeInTheDocument();

      // Pill is visible and modal is closed on initial load
      const pill = screen.getByRole("button", {
        name: /How does CroLingo work\?/i,
      });
      expect(pill).toBeInTheDocument();
      expect(pill).toHaveAttribute("type", "button");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("opens the HowItWorksModal when clicking the pill and preserves join redirect URL", async () => {
      render(<M3RoleHero isParent={false} initialJoinCode="HRVAT3" />);

      const pill = screen.getByRole("button", {
        name: /How does CroLingo work\?/i,
      });
      await userEvent.click(pill);

      const dialog = await screen.findByRole("dialog");
      expect(dialog).toBeInTheDocument();

      const modalStartBtn = within(dialog).getByRole("button", {
        name: /Start Learning \(Free\)/i,
      });
      const signUpWrapper = modalStartBtn.closest(
        "[data-testid='clerk-sign-up-btn']"
      );
      expect(signUpWrapper).toHaveAttribute(
        "data-after-sign-up",
        "/learn?join=HRVAT3"
      );
    });

    it("renders the 'How does CroLingo work?' pill for signed-in users as well", async () => {
      setMockAuth("user_learner_1", { id: "user_learner_1", firstName: "Ana" });
      render(<M3RoleHero isParent={false} />);

      const pill = screen.getByRole("button", {
        name: /How does CroLingo work\?/i,
      });
      await userEvent.click(pill);

      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByRole("link", { name: /Continue Learning/i })
      ).toHaveAttribute("href", "/learn");
    });
  });

  describe("<HowItWorksModal /> Curriculum & Safety Content", () => {
    it("renders all 5 lesson rhythm steps from FIVE_LESSON_RHYTHM including Unit Trophy & +3 ❤️", () => {
      render(<HowItWorksModal open={true} onOpenChange={vi.fn()} />);

      const dialog = screen.getByRole("dialog");

      for (const step of FIVE_LESSON_RHYTHM) {
        expect(
          within(dialog).getByText(`${step.step}. ${step.name}`)
        ).toBeInTheDocument();
        expect(within(dialog).getByText(step.subtitle)).toBeInTheDocument();
        expect(within(dialog).getByText(step.description)).toBeInTheDocument();
      }

      expect(within(dialog).getByText("Unit Trophy & +3 ❤️")).toBeInTheDocument();
    });

    it("renders all 3 Levels and all 12 regional worlds dynamically matching WORLDS_METADATA & ALL_STAGES", () => {
      render(<HowItWorksModal open={true} onOpenChange={vi.fn()} />);

      const dialog = screen.getByRole("dialog");

      expect(JOURNEY_LEVELS).toHaveLength(3);
      for (const levelMeta of JOURNEY_LEVELS) {
        expect(
          within(dialog).getByText(`${levelMeta.title}: ${levelMeta.name}`)
        ).toBeInTheDocument();
        expect(
          within(dialog).getByText(levelMeta.worldRangeLabel)
        ).toBeInTheDocument();
      }

      expect(WORLDS_METADATA).toHaveLength(ALL_STAGES.length);
      expect(WORLDS_METADATA).toHaveLength(12);

      for (const world of WORLDS_METADATA) {
        const stageEl = within(dialog).getByText(world.stageName);
        const worldRow = stageEl.closest("li");
        expect(worldRow).not.toBeNull();
        expect(within(worldRow!).getByText(world.regionTheme)).toBeInTheDocument();
        expect(within(worldRow!).getByText(world.accentEmoji)).toBeInTheDocument();
        expect(within(worldRow!).getByText(`W${world.worldNumber}`)).toBeInTheDocument();
        expect(within(worldRow!).getByText(world.unitRangeLabel)).toBeInTheDocument();
      }
    });

    it("renders 100% Free & Kid-Safe / COPPA-Safe highlights", () => {
      render(<HowItWorksModal open={true} onOpenChange={vi.fn()} />);

      const dialog = screen.getByRole("dialog");
      expect(
        within(dialog).getByText("Zero Ads & Zero Subscriptions")
      ).toBeInTheDocument();
      expect(
        within(dialog).getByText(/COPPA-safe with zero ads or paywalls/i)
      ).toBeInTheDocument();
      expect(
        within(dialog).getByText("Passwordless iPad QR Fast-Pass")
      ).toBeInTheDocument();
      expect(
        within(dialog).getByText(/printable QR Fast-Pass badges/i)
      ).toBeInTheDocument();
      expect(
        within(dialog).getByText("Family & Classroom Pods")
      ).toBeInTheDocument();
    });
  });

  describe("Footer CTAs & Auth Branches", () => {
    it("renders 'Start Learning (Free)' inside <SignUpButton> when signed out and closes modal on click", async () => {
      const onOpenChangeSpy = vi.fn();
      const onStartLearningSpy = vi.fn();

      render(
        <ControlledModalHarness
          initialOpen={true}
          learnerRedirectUrl="/learn"
          onOpenChangeSpy={onOpenChangeSpy}
          onStartLearningSpy={onStartLearningSpy}
        />
      );

      const dialog = screen.getByRole("dialog");
      const startBtn = within(dialog).getByRole("button", {
        name: /Start Learning \(Free\)/i,
      });
      const signUpWrapper = startBtn.closest(
        "[data-testid='clerk-sign-up-btn']"
      );
      expect(signUpWrapper).toHaveAttribute("data-after-sign-up", "/learn");
      expect(signUpWrapper).toHaveAttribute("data-after-sign-in", "/learn");

      await userEvent.click(startBtn);

      expect(onStartLearningSpy).toHaveBeenCalledTimes(1);
      await waitFor(() => {
        expect(onOpenChangeSpy).toHaveBeenCalledWith(false);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
    });

    it("renders 'Continue Learning' link to /learn when signed in as learner", () => {
      setMockAuth("user_student_1", { id: "user_student_1", firstName: "Luka" });
      render(
        <HowItWorksModal open={true} onOpenChange={vi.fn()} isParent={false} />
      );

      const dialog = screen.getByRole("dialog");
      const link = within(dialog).getByRole("link", {
        name: /Continue Learning/i,
      });
      expect(link).toHaveAttribute("href", "/learn");
      expect(
        within(dialog).queryByRole("button", { name: /Start Learning \(Free\)/i })
      ).not.toBeInTheDocument();
    });

    it("renders 'Open Parent & Educator Center' link to /admin when signed in as parent", () => {
      setMockAuth("user_parent_1", { id: "user_parent_1", firstName: "Ana" });
      render(
        <HowItWorksModal open={true} onOpenChange={vi.fn()} isParent={true} />
      );

      const dialog = screen.getByRole("dialog");
      const link = within(dialog).getByRole("link", {
        name: /Open Parent & Educator Center/i,
      });
      expect(link).toHaveAttribute("href", "/admin");
    });
  });

  describe("Accessible Dismissal (Close Button, Escape, Backdrop)", () => {
    it("dismisses via Radix built-in Close button and footer Close button", async () => {
      const onOpenChangeSpy = vi.fn();

      const { rerender } = render(
        <ControlledModalHarness
          initialOpen={true}
          onOpenChangeSpy={onOpenChangeSpy}
        />
      );

      const dialog = screen.getByRole("dialog");
      const closeButtons = within(dialog).getAllByRole("button", {
        name: /close/i,
      });
      expect(closeButtons.length).toBeGreaterThanOrEqual(2);

      // Click the Radix built-in X close button (the one with sr-only "Close" inside DialogPrimitive.Close)
      const radixCloseBtn = closeButtons.find((btn) =>
        btn.querySelector("span.sr-only")
      );
      expect(radixCloseBtn).toBeDefined();
      await userEvent.click(radixCloseBtn!);

      await waitFor(() => {
        expect(onOpenChangeSpy).toHaveBeenCalledWith(false);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });

      // Also verify footer "Close" button works
      onOpenChangeSpy.mockClear();
      rerender(
        <ControlledModalHarness
          key="reopen-footer"
          initialOpen={true}
          onOpenChangeSpy={onOpenChangeSpy}
        />
      );
      const reopenedDialog = screen.getByRole("dialog");
      const footerCloseBtn = within(reopenedDialog)
        .getAllByRole("button", { name: /close/i })
        .find((btn) => !btn.querySelector("span.sr-only"));
      expect(footerCloseBtn).toBeDefined();
      await userEvent.click(footerCloseBtn!);

      await waitFor(() => {
        expect(onOpenChangeSpy).toHaveBeenCalledWith(false);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
    });

    it("dismisses via Escape key", async () => {
      const onOpenChangeSpy = vi.fn();

      render(
        <ControlledModalHarness
          initialOpen={true}
          onOpenChangeSpy={onOpenChangeSpy}
        />
      );

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      await userEvent.keyboard("{Escape}");

      await waitFor(() => {
        expect(onOpenChangeSpy).toHaveBeenCalledWith(false);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
    });

    it("dismisses via backdrop/overlay click", async () => {
      const onOpenChangeSpy = vi.fn();

      render(
        <ControlledModalHarness
          initialOpen={true}
          onOpenChangeSpy={onOpenChangeSpy}
        />
      );

      const dialogEl = await screen.findByRole("dialog");
      const overlayEl = dialogEl.previousElementSibling as HTMLElement | null;
      expect(overlayEl).not.toBeNull();

      await userEvent.click(overlayEl!);

      await waitFor(() => {
        expect(onOpenChangeSpy).toHaveBeenCalledWith(false);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
    });

    it("cleans up Radix body scroll-lock attributes after closing (CR-087)", async () => {
      render(<ControlledModalHarness initialOpen={true} />);

      document.body.style.overflow = "hidden";
      document.body.style.pointerEvents = "none";
      document.body.setAttribute("data-scroll-locked", "1");

      await userEvent.keyboard("{Escape}");

      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });

      await waitFor(
        () => {
          expect(document.body.style.overflow).toBe("");
          expect(document.body.style.pointerEvents).toBe("");
          expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);
        },
        { timeout: 500 }
      );
    });
  });

  describe("Timer & Sibling Scroll-Lock Regression Guards", () => {
    it("does not strip sibling dialog scroll-lock when mounted closed (open={false})", () => {
      vi.useFakeTimers();
      render(<M3RoleHero isParent={false} />);

      // Open sibling Family Setup dialog within 150ms of page load
      vi.advanceTimersByTime(50);
      fireEvent.click(screen.getByRole("button", { name: /I'm a Parent/i }));
      expect(
        screen.getByRole("dialog", { name: /Family Setup/i })
      ).toBeInTheDocument();

      // Ensure sibling dialog scroll-lock attributes are present on body
      document.body.style.overflow = "hidden";
      document.body.style.pointerEvents = "none";
      document.body.setAttribute("data-scroll-locked", "1");

      // Advance past the 150ms CR-087 cleanup window
      vi.advanceTimersByTime(200);

      expect(document.body.style.overflow).toBe("hidden");
      expect(document.body.style.pointerEvents).toBe("none");
      expect(document.body.getAttribute("data-scroll-locked")).toBe("1");
    });

    it("performs the 150ms CR-087 body scroll-lock cleanup on open -> close transition", () => {
      vi.useFakeTimers();
      const { rerender } = render(
        <HowItWorksModal open={false} onOpenChange={vi.fn()} />
      );

      rerender(<HowItWorksModal open={true} onOpenChange={vi.fn()} />);
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      rerender(<HowItWorksModal open={false} onOpenChange={vi.fn()} />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      // Simulate orphaned Radix RemoveScroll body attributes remaining after close
      document.body.style.overflow = "hidden";
      document.body.style.pointerEvents = "none";
      document.body.setAttribute("data-scroll-locked", "1");

      vi.advanceTimersByTime(100);
      expect(document.body.getAttribute("data-scroll-locked")).toBe("1");

      vi.advanceTimersByTime(60);
      expect(document.body.style.overflow).toBe("");
      expect(document.body.style.pointerEvents).toBe("");
      expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);
    });

    it("does not invoke onOpenChange(false) after unmount when Start Learning (Free) is clicked within 50ms", () => {
      vi.useFakeTimers();
      const onOpenChangeSpy = vi.fn();
      const onStartLearningSpy = vi.fn();

      const { unmount } = render(
        <HowItWorksModal
          open={true}
          onOpenChange={onOpenChangeSpy}
          onStartLearning={onStartLearningSpy}
        />
      );

      const dialog = screen.getByRole("dialog");
      const startBtn = within(dialog).getByRole("button", {
        name: /Start Learning \(Free\)/i,
      });

      fireEvent.click(startBtn);
      expect(onStartLearningSpy).toHaveBeenCalledTimes(1);
      expect(onOpenChangeSpy).not.toHaveBeenCalled();

      vi.advanceTimersByTime(10);
      unmount();

      vi.advanceTimersByTime(100);
      expect(onOpenChangeSpy).not.toHaveBeenCalled();
    });

    it("does not strip Family Setup scroll-lock when HowItWorksModal closes and Family Setup opens within 50ms (3D-1)", () => {
      vi.useFakeTimers();
      render(<M3RoleHero isParent={false} />);

      fireEvent.click(
        screen.getByRole("button", { name: /How does CroLingo work\?/i })
      );
      const howItWorksDialog = screen.getByRole("dialog", {
        name: /How CroLingo Teaches Croatian/i,
      });
      expect(howItWorksDialog).toHaveAttribute(
        "data-how-it-works-dialog",
        "true"
      );

      // Dismiss via Escape (triggers true -> false and schedules 150ms scrollCleanupTimerRef)
      fireEvent.keyDown(howItWorksDialog, { key: "Escape", code: "Escape" });
      expect(
        screen.queryByRole("dialog", {
          name: /How CroLingo Teaches Croatian/i,
        })
      ).not.toBeInTheDocument();

      // Open Family Setup within 50ms of closing HowItWorksModal
      vi.advanceTimersByTime(50);
      fireEvent.click(screen.getByRole("button", { name: /I'm a Parent/i }));
      const familyDialog = screen.getByRole("dialog", {
        name: /Family Setup/i,
      });
      expect(familyDialog).toBeInTheDocument();

      document.body.style.overflow = "hidden";
      document.body.style.pointerEvents = "none";
      document.body.setAttribute("data-scroll-locked", "1");

      // Advance past the 150ms cleanup timer window
      vi.advanceTimersByTime(200);

      expect(document.body.style.overflow).toBe("hidden");
      expect(document.body.style.pointerEvents).toBe("none");
      expect(document.body.getAttribute("data-scroll-locked")).toBe("1");
    });

    it("does not strip sibling dialog scroll-lock on unmount while scrollCleanupTimerRef is pending (3D-2)", () => {
      vi.useFakeTimers();
      const { rerender, unmount } = render(
        <HowItWorksModal open={true} onOpenChange={vi.fn()} />
      );
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      rerender(<HowItWorksModal open={false} onOpenChange={vi.fn()} />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      vi.advanceTimersByTime(50);

      // Mount an independent sibling dialog while the 150ms cleanup timer is still pending
      render(
        <div role="dialog" aria-label="Sibling Modal">
          Sibling Dialog
        </div>
      );
      expect(
        screen.getByRole("dialog", { name: /Sibling Modal/i })
      ).toBeInTheDocument();

      document.body.style.overflow = "hidden";
      document.body.style.pointerEvents = "none";
      document.body.setAttribute("data-scroll-locked", "1");

      unmount();

      expect(document.body.style.overflow).toBe("hidden");
      expect(document.body.style.pointerEvents).toBe("none");
      expect(document.body.getAttribute("data-scroll-locked")).toBe("1");
    });

    it("cleans up document.body scroll-lock synchronously on unmount when open={true} and no sibling dialog is open (3E)", () => {
      const { unmount } = render(
        <HowItWorksModal open={true} onOpenChange={vi.fn()} />
      );
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("data-how-it-works-dialog", "true");

      document.body.style.overflow = "hidden";
      document.body.style.pointerEvents = "none";
      document.body.setAttribute("data-scroll-locked", "1");

      unmount();

      expect(document.body.style.overflow).toBe("");
      expect(document.body.style.pointerEvents).toBe("");
      expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);
    });
  });
});
