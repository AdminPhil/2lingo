"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Compass, MapPin, Sparkles } from "lucide-react";

import { ALL_STAGES } from "@/lib/theme-registry";
import { getLevelForUnitOrder } from "@/lib/v2/lesson-helpers";
import { cn } from "@/lib/utils";

type Props = {
  activeUnitOrder: number;
  selectedLevel: number;
};

type LevelMeta = {
  title: string;
  name: string;
  difficulty: string;
  unitLabel: string;
  summary: string;
  emoji: string;
};

const LEVEL_LABELS: Record<number, LevelMeta> = {
  1: {
    title: "Level 1",
    name: "First Steps",
    difficulty: "Beginner",
    unitLabel: "Units 1–20",
    summary: "Greetings, family, food, colors & everyday Croatian basics",
    emoji: "🌱",
  },
  2: {
    title: "Level 2",
    name: "Young Explorer",
    difficulty: "Growing",
    unitLabel: "Units 21–40",
    summary: "Travel, castles, science, past & future sentences",
    emoji: "🧭",
  },
  3: {
    title: "Level 3",
    name: "Grand Adventurer",
    difficulty: "Confident",
    unitLabel: "Units 41–60",
    summary: "Croatian heritage, nature, music & real conversations",
    emoji: "🏔️",
  },
  4: {
    title: "Level 4",
    name: "Storyteller",
    difficulty: "Conversational",
    unitLabel: "Units 61–80",
    summary: "Everyday dialogue, storytelling & opinions",
    emoji: "📖",
  },
  5: {
    title: "Level 5",
    name: "Heritage Master",
    difficulty: "Fluent",
    unitLabel: "Units 81–100",
    summary: "Confident conversations with family & friends",
    emoji: "🏆",
  },
};

export const WorldNavigator = ({ activeUnitOrder, selectedLevel }: Props) => {
  const activeLevel = getLevelForUnitOrder(activeUnitOrder);

  // Dynamically derive available Levels & Worlds from ALL_STAGES (auto-scales to Worlds 13-20!)
  const levelsAvailable = Array.from(
    new Set(ALL_STAGES.map((s) => getLevelForUnitOrder(s.unitRange[0])))
  ).sort((a, b) => a - b);

  const visibleWorlds = ALL_STAGES.filter(
    (s) => getLevelForUnitOrder(s.unitRange[0]) === selectedLevel
  );

  const selectedMeta = LEVEL_LABELS[selectedLevel];

  const handleJump = (startUnit: number) => {
    const el = document.getElementById(`unit-${startUnit}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="mb-6 bg-white/95 backdrop-blur-xs border-2 border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3.5">
      {/* Row 1: Clear, Kid- & Parent-Friendly Journey Level Cards */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-slate-700">
            Choose Your Learning Level
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            Currently on Unit {activeUnitOrder}
          </span>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
          role="tablist"
          aria-label="Learning Levels"
        >
          {levelsAvailable.map((lvl) => {
            const isSelected = lvl === selectedLevel;
            const isLearnerCurrentLevel = lvl === activeLevel;
            const isCompleted = lvl < activeLevel;
            const meta = LEVEL_LABELS[lvl] || {
              title: `Level ${lvl}`,
              name: `Chapter ${lvl}`,
              difficulty: "",
              unitLabel: `Units ${(lvl - 1) * 20 + 1}–${lvl * 20}`,
              summary: "",
              emoji: "⭐",
            };

            return (
              <Link
                key={lvl}
                href={`/learn?level=${lvl}`}
                role="tab"
                aria-selected={isSelected}
                className={cn(
                  "rounded-xl p-2.5 sm:p-3 border-2 border-b-4 transition-all flex flex-col gap-1 text-left",
                  isSelected
                    ? "bg-blue-900 text-white border-blue-950 shadow-sm"
                    : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-blue-50/60 hover:border-blue-300"
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-sm font-black flex items-center gap-1.5">
                    <span aria-hidden="true">{meta.emoji}</span>
                    <span>
                      {meta.title}: {meta.name}
                    </span>
                  </span>
                  {isCompleted ? (
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isSelected ? "text-emerald-300" : "text-emerald-600"
                      )}
                      aria-label="Completed level"
                    />
                  ) : isLearnerCurrentLevel ? (
                    <span
                      className={cn(
                        "text-[10px] font-black uppercase tracking-wide px-1.5 py-0.5 rounded-full shrink-0 inline-flex items-center gap-0.5",
                        isSelected
                          ? "bg-amber-400 text-blue-950"
                          : "bg-emerald-100 text-emerald-800"
                      )}
                    >
                      <MapPin className="h-2.5 w-2.5" />
                      Here
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-bold">
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-md",
                      isSelected
                        ? "bg-white/20 text-blue-100"
                        : "bg-slate-200/80 text-slate-600"
                    )}
                  >
                    {meta.difficulty}
                  </span>
                  <span
                    className={cn(
                      isSelected ? "text-blue-200" : "text-slate-500"
                    )}
                  >
                    {meta.unitLabel}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {selectedMeta?.summary && (
          <p className="text-xs font-semibold text-slate-600 px-0.5">
            <span className="font-black text-blue-900">
              {selectedMeta.title} ({selectedMeta.name}):
            </span>{" "}
            {selectedMeta.summary}
          </p>
        )}
      </div>

      {/* Row 2: Fast-Travel World Jumper for the Selected Level */}
      <div className="pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex items-center gap-x-1.5 shrink-0">
          <Compass className="h-3.5 w-3.5 text-slate-500" />
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Jump to World:
          </span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {visibleWorlds.map((world) => {
            const [startUnit, endUnit] = world.unitRange;
            const isCurrentWorld =
              activeUnitOrder >= startUnit && activeUnitOrder <= endUnit;

            return (
              <button
                key={world.id}
                type="button"
                onClick={() => handleJump(startUnit)}
                className={cn(
                  "shrink-0 px-2.5 py-1.5 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer",
                  isCurrentWorld
                    ? `${world.solidBg} text-white border-black/20 shadow-xs`
                    : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                )}
              >
                <span aria-hidden="true">{world.accentEmoji}</span>
                <span>
                  W{world.stage}: {world.stageName}
                </span>
                {isCurrentWorld && <Sparkles className="h-3 w-3 text-amber-300" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
