"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  QrCode,
  Users,
} from "lucide-react";
import { SignUpButton, SignedIn, SignedOut } from "@clerk/nextjs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  FIVE_LESSON_RHYTHM,
  getWorldsByLevel,
} from "@/lib/v2/journey-metadata";

export type HowItWorksModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  learnerRedirectUrl?: string;
  isParent?: boolean;
  onStartLearning?: () => void;
};

function resetBodyScrollLockIfNoOtherDialog() {
  if (typeof document === "undefined") return;
  const hasOtherOpenDialog = Array.from(
    document.querySelectorAll('[role="dialog"]')
  ).some((el) => el.getAttribute("data-how-it-works-dialog") !== "true");
  if (hasOtherOpenDialog) return;
  document.body.style.overflow = "";
  document.body.style.pointerEvents = "";
  document.body.removeAttribute("data-scroll-locked");
}

export const HowItWorksModal = ({
  open,
  onOpenChange,
  learnerRedirectUrl = "/learn",
  isParent = false,
  onStartLearning,
}: HowItWorksModalProps) => {
  const worldsByLevel = getWorldsByLevel();
  const wasOpenRef = useRef(open);
  const scrollCleanupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // CR-087: Defensive cleanup of Radix Dialog body scroll-lock only on true -> false transitions
  useEffect(() => {
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = open;

    if (scrollCleanupTimerRef.current) {
      clearTimeout(scrollCleanupTimerRef.current);
      scrollCleanupTimerRef.current = null;
    }

    if (wasOpen && !open && typeof document !== "undefined") {
      scrollCleanupTimerRef.current = setTimeout(() => {
        scrollCleanupTimerRef.current = null;
        resetBodyScrollLockIfNoOtherDialog();
      }, 150);
    }
  }, [open]);

  // Clear pending timers on unmount and clean up body scroll-lock if unmounted while open
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      const hadPendingScrollCleanup = scrollCleanupTimerRef.current !== null;
      if (scrollCleanupTimerRef.current) {
        clearTimeout(scrollCleanupTimerRef.current);
        scrollCleanupTimerRef.current = null;
      }
      if (
        (wasOpenRef.current || hadPendingScrollCleanup) &&
        typeof document !== "undefined"
      ) {
        resetBodyScrollLockIfNoOtherDialog();
      }
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-how-it-works-dialog="true"
        className="w-[calc(100vw-2rem)] sm:max-w-3xl lg:max-w-4xl max-h-[85vh] flex flex-col overflow-hidden p-0 gap-0 rounded-[28px] sm:rounded-[28px] border border-slate-200 bg-white shadow-2xl [&>button]:top-5 [&>button]:right-5 [&>button]:text-slate-500 [&>button]:hover:text-slate-900"
      >
        {/* Pinned Header */}
        <div className="shrink-0 px-5 sm:px-6 pt-5 sm:pt-6 pb-4 pr-12 border-b border-slate-100 bg-white">
          <DialogHeader className="text-left space-y-1">
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-blue-700">
              ✨ How CroLingo Works
            </span>
            <DialogTitle className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              How CroLingo Teaches Croatian
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-slate-600 font-medium">
              A playful, structured journey across 12 Croatian regions and 60 units — 100% free and kid-safe.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 px-5 sm:px-6 py-5 space-y-6">
          {/* Section 1: 5-Lesson Unit Rhythm */}
          <section aria-labelledby="how-it-works-rhythm-heading" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="how-it-works-rhythm-heading"
                className="text-sm sm:text-base font-black text-slate-900"
              >
                1. The 5-Lesson Unit Rhythm
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                Unit Trophy &amp; +3 ❤️ Heart Bonus
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {FIVE_LESSON_RHYTHM.map((step) => {
                const isCapstone = step.step === 5;
                return (
                  <div
                    key={step.step}
                    className={
                      isCapstone
                        ? "rounded-2xl border border-amber-300 bg-amber-50/90 p-3 flex flex-col gap-1.5"
                        : "rounded-2xl border border-slate-200 bg-slate-50/90 p-3 flex flex-col gap-1.5"
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={
                          isCapstone
                            ? "inline-flex items-center justify-center rounded-full bg-amber-500 text-white text-[11px] font-black px-2 py-0.5"
                            : "inline-flex items-center justify-center rounded-full bg-blue-600 text-white text-[11px] font-black px-2 py-0.5"
                        }
                      >
                        Step {step.step}
                      </span>
                      <span className="text-lg leading-none" aria-hidden="true">
                        {step.emoji}
                      </span>
                    </div>
                    <div className="text-xs font-black text-slate-900">
                      {step.step}. {step.name}
                    </div>
                    <div
                      className={
                        isCapstone
                          ? "text-[11px] font-extrabold text-amber-800"
                          : "text-[11px] font-bold text-blue-700"
                      }
                    >
                      {step.subtitle}
                    </div>
                    <p className="text-[11px] font-medium text-slate-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 2: 12-World Croatian Journey across Levels 1-3 */}
          <section aria-labelledby="how-it-works-worlds-heading" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="how-it-works-worlds-heading"
                className="text-sm sm:text-base font-black text-slate-900"
              >
                2. 12-World Croatian Journey (Levels 1–3)
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                60 Units • Zagreb to Velebit
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {worldsByLevel.map(({ levelMeta, worlds }) => (
                <div
                  key={levelMeta.level}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5 min-w-0"
                >
                  <div className="space-y-1 border-b border-slate-200/80 pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-base shrink-0" aria-hidden="true">
                          {levelMeta.emoji}
                        </span>
                        <span className="text-xs font-black text-slate-900 truncate">
                          {levelMeta.title}: {levelMeta.name}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-blue-100 text-blue-900 px-2 py-0.5 text-[10px] font-black">
                        {levelMeta.worldRangeLabel}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {levelMeta.unitLabel} • {levelMeta.cefrBand}
                    </p>
                  </div>

                  <ul className="space-y-2">
                    {worlds.map((world) => (
                      <li
                        key={world.id}
                        className="rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 flex items-center gap-2.5 min-w-0"
                      >
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-black text-white ${world.theme.solidBg}`}
                        >
                          <span aria-hidden="true">{world.accentEmoji}</span>
                          <span>W{world.worldNumber}</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black text-slate-900 truncate">
                            {world.stageName}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-500 truncate">
                            {world.regionTheme}
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] font-bold text-slate-500">
                          {world.unitRangeLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: 100% Free & Kid-Safe / COPPA-Safe Promise */}
          <section aria-labelledby="how-it-works-safety-heading" className="space-y-3">
            <h3
              id="how-it-works-safety-heading"
              className="text-sm sm:text-base font-black text-slate-900"
            >
              3. 100% Free &amp; Kid-Safe / COPPA-Safe Promise
            </h3>

            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-black text-slate-900">
                    Zero Ads &amp; Zero Subscriptions
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 leading-relaxed">
                    100% free forever for diaspora families and heritage schools — COPPA-safe with zero ads or paywalls.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <QrCode className="h-4 w-4" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-black text-slate-900">
                    Passwordless iPad QR Fast-Pass
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 leading-relaxed">
                    Kids scan printable QR Fast-Pass badges on iPads or laptops with zero child emails or typing.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Users className="h-4 w-4" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-black text-slate-900">
                    Family &amp; Classroom Pods
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 leading-relaxed">
                    Private Family &amp; Classroom Pods let parents and teachers refill hearts and track progress.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Pinned Footer CTA */}
        <div className="shrink-0 px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto h-11 sm:h-12 px-5 rounded-full text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer"
          >
            Close
          </button>

          <SignedOut>
            <SignUpButton
              mode="modal"
              forceRedirectUrl={learnerRedirectUrl}
              signInForceRedirectUrl={learnerRedirectUrl}
            >
              <button
                type="button"
                onClick={() => {
                  onStartLearning?.();
                  if (closeTimerRef.current) {
                    clearTimeout(closeTimerRef.current);
                  }
                  closeTimerRef.current = setTimeout(() => {
                    closeTimerRef.current = null;
                    onOpenChange(false);
                  }, 50);
                }}
                className="w-full sm:w-auto h-12 px-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
                <span>Start Learning (Free)</span>
              </button>
            </SignUpButton>
          </SignedOut>

          <SignedIn>
            <Link
              href={isParent ? "/admin" : "/learn"}
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto h-12 px-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition cursor-pointer"
            >
              <span>
                {isParent ? "Open Parent & Educator Center" : "Continue Learning"}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </SignedIn>
        </div>
      </DialogContent>
    </Dialog>
  );
};
