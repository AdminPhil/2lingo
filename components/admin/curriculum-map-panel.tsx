"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  MessageCircle,
  Users,
} from "lucide-react";

import {
  getActiveWorldNumber,
  getWorldsByLevel,
  type WorldMetadata,
} from "@/lib/v2/journey-metadata";

export type CurriculumMapLearner = {
  userId: string;
  userName: string;
  userImageSrc: string;
  activeUnitOrder?: number;
  points?: number;
  streak?: number;
  role?: string;
};

type Props = {
  learners: CurriculumMapLearner[];
  teamName?: string;
};

export const CurriculumMapPanel = ({ learners, teamName }: Props) => {
  const [expandedWorldNumber, setExpandedWorldNumber] = useState<number | null>(
    null
  );

  const levels = getWorldsByLevel();

  const learnersByWorld = new Map<number, CurriculumMapLearner[]>();
  for (const learner of learners) {
    const worldNumber = getActiveWorldNumber(learner.activeUnitOrder);
    const existing = learnersByWorld.get(worldNumber);
    if (existing) {
      existing.push(learner);
    } else {
      learnersByWorld.set(worldNumber, [learner]);
    }
  }

  const toggleWorld = (worldNumber: number) => {
    setExpandedWorldNumber((prev) =>
      prev === worldNumber ? null : worldNumber
    );
  };

  const renderWorldCard = (world: WorldMetadata) => {
    const isExpanded = expandedWorldNumber === world.worldNumber;
    const worldLearners = learnersByWorld.get(world.worldNumber) ?? [];
    const syllabusId = `world-syllabus-${world.worldNumber}`;

    return (
      <div
        key={world.id}
        data-testid={`world-card-${world.worldNumber}`}
        className={`rounded-2xl border-2 transition overflow-hidden bg-white shadow-2xs ${
          isExpanded
            ? "border-blue-600 shadow-sm"
            : "border-slate-200 hover:border-blue-300"
        }`}
      >
        <button
          type="button"
          onClick={() => toggleWorld(world.worldNumber)}
          aria-expanded={isExpanded}
          aria-controls={syllabusId}
          className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset block"
        >
          {/* Regional World Header */}
          <span
            className={`block bg-gradient-to-r ${world.theme.gradient} text-white p-4`}
          >
            <span className="flex items-start justify-between gap-2">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 flex-wrap mb-1">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-black/25 border border-white/30 text-white">
                    W{world.worldNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-black/25 border border-white/30 text-white">
                    {world.unitRangeLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white/20 text-white">
                    {world.cefrBand}
                  </span>
                </span>
                <span className="block text-base font-black tracking-tight">
                  <span aria-hidden="true" className="mr-1.5">
                    {world.accentEmoji}
                  </span>
                  World {world.worldNumber}: {world.stageName}
                </span>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-xs font-bold bg-white/15 text-white/95">
                  {world.regionTheme}
                </span>
              </span>

              <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/20 text-white text-xs font-bold">
                <span>{isExpanded ? "Hide" : "Syllabus"}</span>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </span>
          </span>

          {/* Grammar Summary & Pinned Learner Avatars */}
          <span className="block p-4 bg-white space-y-3">
            <span className="flex flex-wrap gap-1.5">
              {world.grammarFocus.map((topic) => (
                <span
                  key={topic}
                  className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200"
                >
                  {topic}
                </span>
              ))}
            </span>

            <span
              data-testid={`world-pins-${world.worldNumber}`}
              className="block pt-2 border-t border-slate-100"
            >
              {worldLearners.length > 0 ? (
                <span className="block space-y-1.5">
                  <span className="block text-[11px] font-black uppercase tracking-wider text-blue-900">
                    {worldLearners.length}{" "}
                    {worldLearners.length === 1 ? "Learner" : "Learners"} Here
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {worldLearners.map((learner) => {
                      const unitOrder = learner.activeUnitOrder ?? 1;
                      const isParent = learner.role === "parent";
                      const tooltip = isParent
                        ? `${learner.userName} (Parent) • Unit ${unitOrder}`
                        : `${learner.userName} • Unit ${unitOrder}`;

                      return (
                        <span
                          key={learner.userId}
                          title={tooltip}
                          aria-label={tooltip}
                          data-testid={`learner-pin-${learner.userId}`}
                          className={`inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full border text-xs font-bold shadow-2xs ${
                            isParent
                              ? "bg-amber-50 border-amber-300 text-amber-950"
                              : "bg-blue-50 border-blue-200 text-blue-950"
                          }`}
                        >
                          <Image
                            src={learner.userImageSrc || "/mascot.png"}
                            alt={learner.userName}
                            width={32}
                            height={32}
                            unoptimized
                            className="h-7 w-7 rounded-full object-cover border border-white bg-white shrink-0"
                          />
                          <span className="truncate max-w-[120px]">
                            {learner.userName}
                          </span>
                          {isParent && (
                            <span className="px-1.5 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[10px] font-black">
                              (Parent)
                            </span>
                          )}
                          <span className="text-[10px] font-extrabold text-slate-500">
                            U{unitOrder}
                          </span>
                        </span>
                      );
                    })}
                  </span>
                </span>
              ) : (
                <span className="block text-xs font-medium text-slate-400">
                  No learners currently pinned to World {world.worldNumber}
                </span>
              )}
            </span>
          </span>
        </button>

        {/* Inline Accordion Syllabus & Dinner-Table Prompt (Zero Radix Dialog / CR-087 Safe) */}
        {isExpanded && (
          <div
            id={syllabusId}
            data-testid={`world-accordion-${world.worldNumber}`}
            className="border-t-2 border-slate-100 bg-slate-50/80 p-4 space-y-3"
          >
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-blue-900">
              <BookOpen className="h-3.5 w-3.5" />
              <span>5-Unit Syllabus</span>
            </div>

            <ul className="space-y-2">
              {world.units.map((unit) => (
                <li
                  key={unit.order}
                  className="bg-white rounded-xl border border-slate-200 p-2.5 shadow-2xs"
                >
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <span className="text-xs font-black text-blue-900">
                      Unit {unit.order}: {unit.croatianTitle}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {unit.englishTitle}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {unit.grammarTopic}
                  </p>
                </li>
              ))}
            </ul>

            <div className="bg-amber-50/90 border-2 border-amber-200 rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-amber-950 mb-1">
                <MessageCircle className="h-3.5 w-3.5 text-amber-700" />
                <span>Ask at the dinner table</span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-amber-900 leading-relaxed">
                {world.dinnerTablePrompt}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200 overflow-hidden shadow-xs mb-10">
      {/* Top Heritage Navy Header */}
      <div className="p-5 sm:p-6 border-b border-slate-200 bg-gradient-to-r from-blue-50/70 via-white to-indigo-50/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-x-3.5">
          <div className="p-3 bg-blue-900 text-white rounded-2xl shadow-sm shrink-0">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-black text-lg sm:text-xl text-neutral-800">
                12-World Croatian Curriculum Map
              </h3>
              {teamName && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-200">
                  {teamName}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              3 Levels • 12 Worlds • 60 Units — click any World to inspect its 5 units &amp; dinner-table prompt
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-white p-2.5 px-4 rounded-2xl border border-blue-200/80 shadow-xs shrink-0 self-start md:self-auto">
          <Users className="h-4 w-4 text-blue-700" />
          <span className="text-sm font-black text-neutral-800">
            {learners.length}{" "}
            {learners.length === 1 ? "Active Learner" : "Active Learners"}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-8">
        {learners.length === 0 && (
          <div
            data-testid="curriculum-map-empty-state"
            className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/60 p-4 text-center"
          >
            <p className="text-sm font-bold text-blue-950">
              No learners in this team yet — explore all 12 Worlds below, or add learners in Team Roster to pin their avatars.
            </p>
          </div>
        )}

        {levels.map(({ levelMeta, worlds }) => (
          <section
            key={levelMeta.level}
            data-testid={`curriculum-level-${levelMeta.level}`}
            className="space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span aria-hidden="true" className="text-xl">
                    {levelMeta.emoji}
                  </span>
                  <h4 className="font-black text-base sm:text-lg text-neutral-900">
                    {levelMeta.title}: {levelMeta.name}
                  </h4>
                  <span className="text-xs font-bold text-slate-500">
                    ({levelMeta.croatianName})
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-blue-100 text-blue-900 border border-blue-200">
                    {levelMeta.cefrBand}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {levelMeta.summary}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2.5 py-1 rounded-xl text-xs font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
                  {levelMeta.worldRangeLabel}
                </span>
                <span className="px-2.5 py-1 rounded-xl text-xs font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
                  {levelMeta.unitLabel}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {worlds.map((world) => renderWorldCard(world))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
