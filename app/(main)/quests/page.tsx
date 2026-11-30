import Image from "next/image";
import { redirect } from "next/navigation";

import { FeedWrapper } from "@/components/feed-wrapper";
import { UserProgress } from "@/components/user-progress";
import { StickyWrapper } from "@/components/sticky-wrapper";
import {
  CroatianJourneyPassport,
  deriveJourneyInputs,
} from "@/components/quests/croatian-journey-passport";
import {
  getCourseProgress,
  getUnits,
  getUserProgress,
  getUserSubscription,
} from "@/db/queries";
import { Progress } from "@/components/ui/progress";
import { quests } from "@/constants";

const QuestsPage = async () => {
  const userProgressData = getUserProgress();
  const userSubscriptionData = getUserSubscription();
  const courseProgressData = getCourseProgress();
  const unitsData = getUnits();

  const [
    userProgress,
    userSubscription,
    courseProgress,
    units,
  ] = await Promise.all([
    userProgressData,
    userSubscriptionData,
    courseProgressData,
    unitsData,
  ]);

  if (!userProgress || !userProgress.activeCourse) {
    redirect("/learn");
  }

  const isPro = !!userSubscription?.isActive;
  const { activeUnitOrder, completedUnitOrders } = deriveJourneyInputs(
    courseProgress,
    units
  );

  return (
    <div className="flex flex-row-reverse gap-[48px] px-6">
      <StickyWrapper>
        <UserProgress
          activeCourse={userProgress.activeCourse}
          hearts={userProgress.hearts}
          points={userProgress.points}
          streak={userProgress.streak}
          hasActiveSubscription={isPro}
          userImageSrc={userProgress.userImageSrc}
          userName={userProgress.userName}
        />
      </StickyWrapper>
      <FeedWrapper>
        <div className="w-full flex flex-col items-center">
          <Image
            src="/quests.svg"
            alt="Quests"
            height={90}
            width={90}
          />
          <h1 className="text-center font-bold text-neutral-800 text-2xl mt-5 mb-2">
            Quests & Croatian Passport
          </h1>
          <p className="text-muted-foreground text-center text-base sm:text-lg mb-5 max-w-xl">
            Track your 12-world journey across Croatia and unlock XP milestone badges!
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
            <a
              href="#journey"
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3.5 py-1.5 text-xs font-extrabold text-blue-900 transition shadow-sm"
            >
              <span aria-hidden="true">🗺️</span>
              <span>12-World Journey</span>
            </a>
            <a
              href="#xp-quests"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3.5 py-1.5 text-xs font-extrabold text-slate-700 transition shadow-sm"
            >
              <span aria-hidden="true">🏆</span>
              <span>XP Milestones</span>
            </a>
          </div>

          <CroatianJourneyPassport
            activeUnitOrder={activeUnitOrder}
            completedUnitOrders={completedUnitOrders}
          />

          <section
            id="xp-quests"
            aria-labelledby="xp-quests-heading"
            className="w-full scroll-mt-20 rounded-[28px] border border-slate-200 bg-white p-5 sm:p-6 shadow-sm mt-8"
          >
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100 mb-2">
              <div>
                <h2
                  id="xp-quests-heading"
                  className="text-lg sm:text-xl font-black text-slate-900"
                >
                  XP Quest Milestones
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Earn XP in lessons to unlock every Croatian explorer rank.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-extrabold text-amber-900">
                {userProgress.points.toLocaleString()} XP
              </span>
            </div>

            <ul className="w-full divide-y divide-slate-100">
              {quests.map((quest) => {
                const progress = Math.min(
                  (userProgress.points / quest.value) * 100,
                  100
                );
                const isCompleted = userProgress.points >= quest.value;

                return (
                  <li
                    className="flex items-center w-full py-4 gap-x-4"
                    key={quest.title}
                  >
                    <Image
                      src="/points.svg"
                      alt="Points"
                      width={52}
                      height={52}
                      className="shrink-0"
                    />
                    <div className="flex flex-col gap-y-2 w-full min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-col sm:flex-row sm:items-baseline gap-x-2 min-w-0">
                          <p className="text-slate-900 text-base sm:text-lg font-bold">
                            Earn {quest.value.toLocaleString()} XP
                          </p>
                          <p className="text-sm text-slate-600 font-medium truncate">
                            <span className="font-semibold text-slate-800">
                              {quest.stageCroatian}
                            </span>
                            <span className="text-slate-400 mx-1.5">•</span>
                            <span className="text-slate-500 italic">
                              &ldquo;{quest.stageEnglish}&rdquo;
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-x-3 shrink-0">
                          <span className="text-xs font-semibold text-muted-foreground hidden sm:inline">
                            {userProgress.points}/{quest.value} XP
                          </span>
                          {isCompleted && (
                            <span className="text-xs font-extrabold uppercase px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full">
                              Completed ✓
                            </span>
                          )}
                        </div>
                      </div>
                      <Progress value={progress} className="h-3" />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </FeedWrapper>
    </div>
  );
};

export default QuestsPage;
