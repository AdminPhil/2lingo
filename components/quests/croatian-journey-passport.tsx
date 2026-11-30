import Link from "next/link";

import { Progress } from "@/components/ui/progress";
import {
  computeJourneyProgress,
  getWorldsByLevel,
  type WorldProgressItem,
} from "@/lib/v2/journey-metadata";
import { cn } from "@/lib/utils";

export type JourneyCourseProgressInput =
  | {
      activeLesson?: {
        unit?: {
          order?: number;
        } | null;
      } | null;
    }
  | null
  | undefined;

export type JourneyUnitInput = {
  order: number;
  lessons: ReadonlyArray<{ completed: boolean }>;
};

export function deriveJourneyInputs(
  courseProgress: JourneyCourseProgressInput,
  units: ReadonlyArray<JourneyUnitInput>
): {
  activeUnitOrder: number;
  completedUnitOrders: number[];
} {
  const completedUnitOrders = units
    .filter(
      (unit) =>
        unit.lessons.length > 0 &&
        unit.lessons.every((lesson) => lesson.completed)
    )
    .map((unit) => unit.order);

  const maxUnitOrder = units.reduce(
    (max, unit) => Math.max(max, unit.order),
    0
  );
  const allUnitsCompleted =
    units.length > 0 && completedUnitOrders.length >= units.length;

  const activeUnitOrder =
    courseProgress?.activeLesson?.unit?.order ??
    (allUnitsCompleted ? maxUnitOrder + 1 : 1);

  return {
    activeUnitOrder,
    completedUnitOrders,
  };
}

type Props = {
  activeUnitOrder: number;
  completedUnitOrders?: number[];
};

const WorldCardBody = ({ item }: { item: WorldProgressItem }) => {
  const { world, status, completedUnitsInWorld, totalUnitsInWorld, progressPercent } = item;
  const isCompleted = status === "completed";
  const isCurrent = status === "current";
  const isUpcoming = status === "upcoming";

  return (
    <div className="flex flex-col h-full">
      <div
        className={cn(
          "h-1.5 w-full",
          isUpcoming
            ? "bg-slate-200"
            : `bg-gradient-to-r ${world.theme.gradient}`
        )}
      />
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div
            className={cn(
              "w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 border",
              isUpcoming
                ? "bg-slate-100 border-slate-200 grayscale opacity-75"
                : isCurrent
                ? "bg-blue-50 border-blue-200 shadow-sm"
                : "bg-emerald-50 border-emerald-200 shadow-sm"
            )}
          >
            <span aria-hidden="true">{world.accentEmoji}</span>
          </div>

          {isCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap">
              ✅ Completed
            </span>
          )}
          {isCurrent && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 text-blue-900 border border-blue-300 px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap">
              📍 You Are Here
            </span>
          )}
          {isUpcoming && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap">
              🔒 Upcoming
            </span>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h4
              className={cn(
                "text-sm font-black leading-snug",
                isUpcoming ? "text-slate-600" : "text-slate-900"
              )}
            >
              W{world.worldNumber}: {world.stageName}
            </h4>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider border",
                isUpcoming
                  ? "bg-slate-100 text-slate-500 border-slate-200"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              )}
            >
              {world.unitRangeLabel}
            </span>
          </div>
          <p className="text-xs font-medium text-slate-600">
            {world.regionTheme}
          </p>
        </div>

        <div className="mt-auto pt-2 border-t border-slate-100">
          {isCurrent && (
            <div className="space-y-2">
              <Progress
                value={progressPercent}
                aria-label={`World ${world.worldNumber} unit progress`}
                className="h-2.5"
              />
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-blue-900">
                  {completedUnitsInWorld}/{totalUnitsInWorld} units
                </span>
                <span className="text-blue-700 group-hover:translate-x-0.5 transition-transform">
                  Continue →
                </span>
              </div>
            </div>
          )}

          {isCompleted && (
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-emerald-800">
                {completedUnitsInWorld}/{totalUnitsInWorld} units
              </span>
              <span className="text-emerald-700 group-hover:translate-x-0.5 transition-transform">
                Stamped • Review →
              </span>
            </div>
          )}

          {isUpcoming && (
            <p className="text-xs font-semibold text-slate-500">
              Unlocks at Unit {world.unitRange[0]}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const CroatianJourneyPassport = ({
  activeUnitOrder,
  completedUnitOrders,
}: Props) => {
  const progressItems = computeJourneyProgress(
    activeUnitOrder,
    completedUnitOrders
  );
  const progressByWorld = new Map<number, WorldProgressItem>(
    progressItems.map((item) => [item.world.worldNumber, item])
  );
  const levelGroups = getWorldsByLevel();

  const completedWorldsCount = progressItems.filter(
    (item) => item.status === "completed"
  ).length;
  const totalWorlds = progressItems.length;
  const currentItem =
    progressItems.find((item) => item.status === "current") ?? null;

  return (
    <section
      id="journey"
      aria-labelledby="croatian-journey-heading"
      className="w-full scroll-mt-20 rounded-[28px] border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-900">
            <span aria-hidden="true">🗺️</span>
            <span>Croatian Journey Passport</span>
          </span>
          <h2
            id="croatian-journey-heading"
            className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight"
          >
            12 Regional Worlds • 3 Levels
          </h2>
          <p className="text-sm text-slate-600">
            {currentItem
              ? `📍 Currently in W${currentItem.world.worldNumber}: ${currentItem.world.stageName}`
              : completedWorldsCount === totalWorlds
              ? "🏆 All 12 Worlds Completed!"
              : "Explore Croatia across 60 structured units"}
          </p>
        </div>

        <div
          className={cn(
            "self-start sm:self-center shrink-0 rounded-2xl px-4 py-2.5 border text-sm font-black",
            completedWorldsCount > 0
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-slate-50 border-slate-200 text-slate-700"
          )}
        >
          {completedWorldsCount}/{totalWorlds} Worlds Stamped
        </div>
      </div>

      <div className="space-y-6">
        {levelGroups.map(({ levelMeta, worlds }) => {
          const completedInLevel = worlds.filter(
            (world) =>
              progressByWorld.get(world.worldNumber)?.status === "completed"
          ).length;

          return (
            <div key={levelMeta.level} className="space-y-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl shrink-0" aria-hidden="true">
                    {levelMeta.emoji}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-black text-slate-900">
                      {levelMeta.title}: {levelMeta.name}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500">
                      {levelMeta.croatianName} • {levelMeta.summary}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                    {levelMeta.cefrBand} • {levelMeta.unitLabel}
                  </span>
                  <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-extrabold text-blue-900">
                    {completedInLevel}/{worlds.length} stamped
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {worlds.map((world) => {
                  const item = progressByWorld.get(world.worldNumber);
                  if (!item) {
                    return null;
                  }

                  if (item.href !== null) {
                    return (
                      <Link
                        key={world.id}
                        href={item.href}
                        className={cn(
                          "group block rounded-2xl border-2 overflow-hidden transition-all hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600",
                          item.status === "current"
                            ? "border-blue-500 ring-2 ring-blue-100 bg-blue-50/20"
                            : "border-emerald-200 bg-white hover:border-emerald-400"
                        )}
                      >
                        <WorldCardBody item={item} />
                      </Link>
                    );
                  }

                  return (
                    <article
                      key={world.id}
                      aria-disabled="true"
                      className="rounded-2xl border border-slate-200 bg-slate-50/80 opacity-85 cursor-default overflow-hidden"
                    >
                      <WorldCardBody item={item} />
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
