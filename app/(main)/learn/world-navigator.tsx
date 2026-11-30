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

  // Only surface unlocked Levels (<= activeLevel) so beginners aren't cluttered
  // with locked future Level tabs they can't start yet.
  const unlockedLevels = Array.from(
    new Set(ALL_STAGES.map((s) => getLevelForUnitOrder(s.unitRange[0])))
  )
    .filter((lvl) => lvl <= activeLevel)
    .sort((a, b) => a - b);

  const visibleWorlds = ALL_STAGES.filter(
    (s) => getLevelForUnitOrder(s.unitRange[0]) === selectedLevel
  );

  const handleJump = (startUnit: number) => {
    const el = document.getElementById(`unit-${startUnit}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="mb-6 bg-white/95 backdrop-blur-xs border-2 border-slate-200 rounded-2xl p-3 sm:p-3.5 shadow-xs space-y-2.5">
      {/* Only show Level switcher once learner has unlocked Level 2+ (to review earlier Levels) */}
      {unlockedLevels.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Unlocked Levels
          </span>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Unlocked Learning Levels"
          >
            {unlockedLevels.map((lvl) => {
              const isSelected = lvl === selectedLevel;
              const isLearnerCurrentLevel = lvl === activeLevel;
              const isCompleted = lvl < activeLevel;
              const meta = LEVEL_LABELS[lvl] || {
                title: `Level ${lvl}`,
                name: `Chapter ${lvl}`,
                difficulty: "",
                unitLabel: "",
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
                    "px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all flex items-center gap-1.5",
                    isSelected
                      ? "bg-blue-900 text-white border-blue-950 shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50 hover:border-blue-300"
                  )}
                >
                  <span aria-hidden="true">{meta.emoji}</span>
                  <span>
                    {meta.title}: {meta.name}
                  </span>
                  {isCompleted && (
                    <CheckCircle2
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        isSelected ? "text-emerald-300" : "text-emerald-600"
                      )}
                    />
                  )}
                  {isLearnerCurrentLevel && !isSelected && (
                    <MapPin className="h-3 w-3 text-emerald-600 shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Fast-Travel World Jumper for the Selected Level */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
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
