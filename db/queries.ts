import { cache } from "react";
import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import db from "@/db/drizzle";
import * as schemaV2 from "@/db/schema.v2";
import { isSuperAdmin } from "@/lib/admin";
import { shuffleArray } from "@/lib/utils";
import { evaluateDailyHeartRefill } from "@/lib/heart-refill";
import { 
  challengeProgress,
  challengeMistakes,
  challengeOptions,
  challenges,
  courses, 
  lessons, 
  units, 
  userProgress,
  userSubscription,
  podMembers,
  pods,
  podReactions
} from "@/db/schema";

export const getUserProgress = cache(async () => {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const data = await db.query.userProgress.findFirst({
    where: eq(userProgress.userId, userId),
    with: {
      activeCourse: true,
    },
  });

  if (!data) {
    return null;
  }

  const refillEval = evaluateDailyHeartRefill(data.hearts, data.lastHeartRefillDate);
  if (refillEval.shouldUpdate) {
    await db
      .update(userProgress)
      .set({
        hearts: refillEval.hearts,
        lastHeartRefillDate: refillEval.lastHeartRefillDate,
      })
      .where(eq(userProgress.userId, userId));

    data.hearts = refillEval.hearts;
    data.lastHeartRefillDate = refillEval.lastHeartRefillDate;
  }

  return data;
});

export const getUnits = cache(async () => {
  const { userId } = await auth();
  const userProgress = await getUserProgress();

  if (!userId || !userProgress?.activeCourseId) {
    return [];
  }

  const data = await db.query.units.findMany({
    orderBy: (units, { asc }) => [asc(units.order)],
    where: eq(units.courseId, userProgress.activeCourseId),
    with: {
      lessons: {
        orderBy: (lessons, { asc }) => [asc(lessons.order)],
        with: {
          challenges: {
            orderBy: (challenges, { asc }) => [asc(challenges.order)],
            with: {
              challengeProgress: {
                where: eq(
                  challengeProgress.userId,
                  userId,
                ),
              },
            },
          },
        },
      },
    },
  });

  const normalizedData = data.map((unit) => {
    const lessonsWithCompletedStatus = unit.lessons.map((lesson) => {
      if (
        lesson.challenges.length === 0
      ) {
        return { ...lesson, completed: false };
      }

      const allCompletedChallenges = lesson.challenges.every((challenge) => {
        return challenge.challengeProgress
          && challenge.challengeProgress.length > 0
          && challenge.challengeProgress.every((progress) => progress.completed);
      });

      return { ...lesson, completed: allCompletedChallenges };
    });

    return { ...unit, lessons: lessonsWithCompletedStatus };
  });

  return normalizedData;
});

export const getCourses = cache(async () => {
  const data = await db.query.courses.findMany();

  return data;
});

export const getCourseById = cache(async (courseId: number) => {
  const data = await db.query.courses.findFirst({
    where: eq(courses.id, courseId),
    with: {
      units: {
        orderBy: (units, { asc }) => [asc(units.order)],
        with: {
          lessons: {
            orderBy: (lessons, { asc }) => [asc(lessons.order)],
          },
        },
      },
    },
  });

  return data;
});

export const getCourseProgress = cache(async () => {
  const { userId } = await auth();
  const userProgress = await getUserProgress();

  if (!userId || !userProgress?.activeCourseId) {
    return null;
  }

  const unitsInActiveCourse = await db.query.units.findMany({
    orderBy: (units, { asc }) => [asc(units.order)],
    where: eq(units.courseId, userProgress.activeCourseId),
    with: {
      lessons: {
        orderBy: (lessons, { asc }) => [asc(lessons.order)],
        with: {
          unit: true,
          challenges: {
            with: {
              challengeProgress: {
                where: eq(challengeProgress.userId, userId),
              },
            },
          },
        },
      },
    },
  });

  const firstUncompletedLesson = unitsInActiveCourse
    .flatMap((unit) => unit.lessons)
    .find((lesson) => {
      return lesson.challenges.some((challenge) => {
        return !challenge.challengeProgress 
          || challenge.challengeProgress.length === 0 
          || challenge.challengeProgress.some((progress) => progress.completed === false)
      });
    });

  return {
    activeLesson: firstUncompletedLesson,
    activeLessonId: firstUncompletedLesson?.id,
  };
});

export const getLesson = cache(async (id?: number) => {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const courseProgress = await getCourseProgress();

  const lessonId = id || courseProgress?.activeLessonId;

  if (!lessonId) {
    return null;
  }

  const useV2Schema =
    process.env.CROLINGO_SCHEMA_VERSION === "v2" ||
    Boolean(process.env.DATABASE_URL_V2);

  if (useV2Schema) {
    const dbUrl = (process.env.DATABASE_URL_V2 || process.env.DATABASE_URL || "")
      .trim()
      .replace(/^["']|["']$/g, "");
    if (dbUrl && !dbUrl.includes("placeholder@localhost")) {
      const sqlV2 = neon(dbUrl);
      // @ts-ignore - neon-http generic variance with drizzle-orm 0.30
      const dbV2 = drizzle(sqlV2, { schema: schemaV2 });

      const v2Data = await dbV2.query.lessons.findFirst({
        where: eq(schemaV2.lessons.id, lessonId),
        with: {
          challenges: {
            orderBy: (ch, { asc }) => [asc(ch.order)],
            with: {
              challengeOptions: true,
              challengeProgress: {
                where: eq(schemaV2.challengeProgress.userId, userId),
              },
            },
          },
        },
      });

      if (v2Data && v2Data.challenges) {
        const normalizedV2 = v2Data.challenges.map((challenge) => {
          const completed =
            challenge.challengeProgress &&
            challenge.challengeProgress.length > 0 &&
            challenge.challengeProgress.every((progress) => progress.completed);

          return {
            ...challenge,
            question: challenge.question || challenge.prompt,
            completed,
            challengeOptions: challenge.challengeOptions
              ? shuffleArray(challenge.challengeOptions)
              : [],
          };
        });

        return { ...v2Data, challenges: normalizedV2 };
      }
    }
  }

  const data = await db.query.lessons.findFirst({
    where: eq(lessons.id, lessonId),
    with: {
      challenges: {
        orderBy: (challenges, { asc }) => [asc(challenges.order)],
        with: {
          challengeOptions: true,
          challengeProgress: {
            where: eq(challengeProgress.userId, userId),
          },
        },
      },
    },
  });

  if (!data || !data.challenges) {
    return null;
  }

  const normalizedChallenges = data.challenges.map((challenge) => {
    const completed = challenge.challengeProgress 
      && challenge.challengeProgress.length > 0
      && challenge.challengeProgress.every((progress) => progress.completed)

    return { 
      ...challenge, 
      completed,
      challengeOptions: challenge.challengeOptions 
        ? shuffleArray(challenge.challengeOptions) 
        : [],
    };
  });

  return { ...data, challenges: normalizedChallenges }
});

export const getLessonPercentage = cache(async () => {
  const courseProgress = await getCourseProgress();

  if (!courseProgress?.activeLessonId) {
    return 0;
  }

  const lesson = await getLesson(courseProgress.activeLessonId);

  if (!lesson) {
    return 0;
  }

  const completedChallenges = lesson.challenges
    .filter((challenge) => challenge.completed);
  const percentage = Math.round(
    (completedChallenges.length / lesson.challenges.length) * 100,
  );

  return percentage;
});

const DAY_IN_MS = 86_400_000;
export const getUserSubscription = cache(async () => {
  const { userId } = await auth();

  if (!userId) return null;

  if (process.env.CROLINGO_SCHEMA_VERSION === "v2") {
    return null;
  }

  try {
    const data = await db.query.userSubscription.findFirst({
      where: eq(userSubscription.userId, userId),
    });

    if (!data) return null;

    const isActive =
      data.stripePriceId &&
      data.stripeCurrentPeriodEnd?.getTime()! + DAY_IN_MS > Date.now();

    return {
      ...data,
      isActive: !!isActive,
    };
  } catch {
    return null;
  }
});

export const getTopTenUsers = cache(async (activePodId?: number) => {
  const { userId } = await auth();

  if (!userId) {
    return [];
  }

  let targetPodId = activePodId;

  if (!targetPodId) {
    // Relational scoping: Find user's active pod
    const userMembership = await db.query.podMembers.findFirst({
      where: eq(podMembers.userId, userId),
    });
    targetPodId = userMembership ? userMembership.podId : 1;
  }

  const members = await db.query.podMembers.findMany({
    where: eq(podMembers.podId, targetPodId),
  });

  // Exclude pod owners/parents from student leaderboard ranking (unless only owners exist)
  let memberUserIds = members.filter((m) => m.role !== "owner").map((m) => m.userId);
  if (memberUserIds.length === 0) {
    memberUserIds = members.map((m) => m.userId);
  }

  if (memberUserIds.length === 0) {
    return [];
  }

  const data = await db.query.userProgress.findMany({
    where: inArray(userProgress.userId, memberUserIds),
    orderBy: (userProgress, { desc }) => [desc(userProgress.points)],
    limit: 10,
    columns: {
      userId: true,
      userName: true,
      userImageSrc: true,
      points: true,
      heartsUsed: true,
      streak: true,
    },
  });

  return data;
});

export const getUserPods = cache(async () => {
  const { userId } = await auth();

  if (!userId) {
    return [];
  }

  const superAdmin = await isSuperAdmin();
  if (superAdmin) {
    const allPods = await db.query.pods.findMany({
      with: {
        members: true,
      },
      orderBy: (pods, { asc }) => [asc(pods.id)],
    });

    return allPods.map((pod) => {
      const ownMembership = pod.members.find((m) => m.userId === userId);
      return {
        pod,
        role: ownMembership?.role || "owner",
        memberCount: pod.members.length,
      };
    });
  }

  const memberships = await db.query.podMembers.findMany({
    where: eq(podMembers.userId, userId),
    with: {
      pod: {
        with: {
          members: true,
        },
      },
    },
    orderBy: (podMembers, { asc }) => [asc(podMembers.id)],
  });

  return memberships
    .filter((m) => !!m.pod)
    .map((m) => ({
      pod: m.pod,
      role: m.role,
      memberCount: m.pod.members.length,
    }));
});

export const getUserPod = cache(async (activePodId?: number) => {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  if (activePodId) {
    const specificPod = await db.query.pods.findFirst({
      where: eq(pods.id, activePodId),
      with: {
        members: true,
      },
    });

    if (specificPod) {
      const membership = specificPod.members.find((m) => m.userId === userId);
      return {
        pod: specificPod,
        role: membership?.role || "guest",
      };
    }
  }

  const membership = await db.query.podMembers.findFirst({
    where: eq(podMembers.userId, userId),
    with: {
      pod: true,
    },
  });

  if (membership?.pod) {
    return {
      pod: membership.pod,
      role: membership.role,
    };
  }

  const defaultPod = await db.query.pods.findFirst({
    where: eq(pods.id, 1),
  });

  return defaultPod ? { pod: defaultPod, role: "guest" } : null;
});

export const getPracticeLesson = cache(async () => {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  // Find challenges completed by this user
  const completedProgress = await db.query.challengeProgress.findMany({
    where: and(
      eq(challengeProgress.userId, userId),
      eq(challengeProgress.completed, true),
    ),
    columns: { challengeId: true },
  });

  const completedIds = Array.from(new Set(completedProgress.map((p) => p.challengeId)));
  let selectedIds: number[] = [];

  if (completedIds.length >= 3) {
    selectedIds = shuffleArray(completedIds).slice(0, 3);
  } else if (completedIds.length > 0) {
    selectedIds = [...completedIds];
  }

  // If fewer than 3, backfill from early Unit 1 beginner challenges
  if (selectedIds.length < 3) {
    const starterChallenges = await db.query.challenges.findMany({
      orderBy: (challenges, { asc }) => [asc(challenges.id)],
      limit: 6,
      columns: { id: true },
    });
    for (const sc of starterChallenges) {
      if (!selectedIds.includes(sc.id) && selectedIds.length < 3) {
        selectedIds.push(sc.id);
      }
    }
  }

  const challengesData = await db.query.challenges.findMany({
    where: inArray(challenges.id, selectedIds),
    with: {
      challengeOptions: true,
    },
  });

  const normalizedChallenges = challengesData.map((challenge) => ({
    ...challenge,
    completed: true,
  }));

  return normalizedChallenges;
});

export const getUnseenCheers = cache(async () => {
  const { userId } = await auth();
  if (!userId) return [];

  const cheers = await db.query.podReactions.findMany({
    where: and(
      eq(podReactions.receiverId, userId),
      eq(podReactions.seen, false),
    ),
    orderBy: (podReactions, { desc }) => [desc(podReactions.createdAt)],
  });

  return cheers;
});

export const getTodayCheeredUserIds = cache(async () => {
  const { userId } = await auth();
  if (!userId) return [];

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const cheers = await db.query.podReactions.findMany({
    where: and(
      eq(podReactions.senderId, userId),
      gte(podReactions.createdAt, startOfToday),
    ),
    columns: {
      receiverId: true,
    },
  });

  return cheers.map((c) => c.receiverId);
});

export type TrickyWordItem = {
  challengeId: number;
  question: string;
  word: string;
  unitOrder: number;
  unitTitle: string;
  missCount: number;
  correctAnswer: string;
  commonDistractor: string;
  accuracyRate: number;
};

export type UnitMasteryItem = {
  unitId: number;
  unitOrder: number;
  title: string;
  description: string;
  completedCount: number;
  mistakeCount: number;
  accuracyRate: number;
  status: "Mastered" | "Solid" | "Needs Practice" | "Upcoming";
};

export type ConversationPromptItem = {
  id: number;
  theme: string;
  timing: string;
  croatian: string;
  english: string;
  targetWords: string;
  parentTip: string;
};

export type TrickyWordsAnalytics = {
  topTrickyWords: TrickyWordItem[];
  unitMasteries: UnitMasteryItem[];
  conversationPrompts: ConversationPromptItem[];
  totalMistakes: number;
  totalCompleted: number;
  overallAccuracyRate: number;
};

export const getTrickyWordsAnalytics = cache(async (userIds?: string[]): Promise<TrickyWordsAnalytics> => {
  // 1. Fetch challenge mistakes scoped to userIds (when provided)
  const mistakes =
    userIds !== undefined && userIds.length === 0
      ? []
      : await db.query.challengeMistakes.findMany({
          where:
            userIds && userIds.length > 0
              ? inArray(challengeMistakes.userId, userIds)
              : undefined,
          with: {
            challenge: {
              with: {
                lesson: {
                  with: {
                    unit: true,
                  },
                },
                challengeOptions: true,
              },
            },
            selectedOption: true,
          },
          orderBy: (challengeMistakes, { desc }) => [desc(challengeMistakes.createdAt)],
        });

  // 2. Fetch completed challenge progress records scoped to userIds (when provided)
  const completedProgress =
    userIds !== undefined && userIds.length === 0
      ? []
      : await db.query.challengeProgress.findMany({
          where:
            userIds && userIds.length > 0
              ? and(
                  eq(challengeProgress.completed, true),
                  inArray(challengeProgress.userId, userIds)
                )
              : eq(challengeProgress.completed, true),
        });

  const completionsPerChallenge = new Map<number, number>();
  for (const cp of completedProgress) {
    completionsPerChallenge.set(cp.challengeId, (completionsPerChallenge.get(cp.challengeId) || 0) + 1);
  }

  // 3. Aggregate mistakes by challengeId
  type ChallengeAggregation = {
    challengeId: number;
    challenge: (typeof mistakes)[0]["challenge"];
    missCount: number;
    distractorCounts: Map<string, number>;
  };

  const aggregationMap = new Map<number, ChallengeAggregation>();

  for (const m of mistakes) {
    if (!m.challenge) continue;
    let entry = aggregationMap.get(m.challengeId);
    if (!entry) {
      entry = {
        challengeId: m.challengeId,
        challenge: m.challenge,
        missCount: 0,
        distractorCounts: new Map<string, number>(),
      };
      aggregationMap.set(m.challengeId, entry);
    }
    entry.missCount += 1;
    if (m.selectedOption?.text) {
      const dist = m.selectedOption.text;
      entry.distractorCounts.set(dist, (entry.distractorCounts.get(dist) || 0) + 1);
    }
  }

  const topTrickyWords: TrickyWordItem[] = Array.from(aggregationMap.values())
    .map((agg) => {
      const correctOpt = agg.challenge.challengeOptions.find((o) => o.correct);
      const correctAnswer = correctOpt?.text || "Correct Answer";
      
      // Find most common distractor
      let mostCommonDistractor = "";
      let highestDistCount = 0;
      agg.distractorCounts.forEach((count, dist) => {
        if (count > highestDistCount) {
          highestDistCount = count;
          mostCommonDistractor = dist;
        }
      });
      if (!mostCommonDistractor) {
        const fallbackDist = agg.challenge.challengeOptions.find((o) => !o.correct);
        mostCommonDistractor = fallbackDist?.text || "Distractor";
      }

      const completedCount = completionsPerChallenge.get(agg.challengeId) || 0;
      const totalAttempts = completedCount + agg.missCount;
      const accuracyRate = totalAttempts > 0 
        ? Math.round((completedCount / totalAttempts) * 100) 
        : 50;

      const unitOrder = agg.challenge.lesson?.unit?.order ?? 1;
      const unitTitle = agg.challenge.lesson?.unit?.title ?? "Unit 1";

      return {
        challengeId: agg.challengeId,
        question: agg.challenge.question,
        word: correctAnswer,
        unitOrder,
        unitTitle,
        missCount: agg.missCount,
        correctAnswer,
        commonDistractor: mostCommonDistractor,
        accuracyRate,
      };
    })
    .sort((a, b) => b.missCount - a.missCount)
    .slice(0, 10);

  // 4. Calculate Unit Masteries across all units
  const allUnits = await db.query.units.findMany({
    orderBy: (units, { asc }) => [asc(units.order)],
    with: {
      lessons: {
        with: {
          challenges: true,
        },
      },
    },
  });

  const mistakesPerUnit = new Map<number, number>();
  for (const m of mistakes) {
    const unitId = m.challenge?.lesson?.unit?.id;
    if (unitId) {
      mistakesPerUnit.set(unitId, (mistakesPerUnit.get(unitId) || 0) + 1);
    }
  }

  // Pre-index completions by unit
  const completionsPerUnit = new Map<number, number>();
  const challengeToUnitMap = new Map<number, number>();
  for (const u of allUnits) {
    for (const l of u.lessons) {
      for (const c of l.challenges) {
        challengeToUnitMap.set(c.id, u.id);
      }
    }
  }

  for (const cp of completedProgress) {
    const unitId = challengeToUnitMap.get(cp.challengeId);
    if (unitId) {
      completionsPerUnit.set(unitId, (completionsPerUnit.get(unitId) || 0) + 1);
    }
  }

  const unitMasteries: UnitMasteryItem[] = allUnits.map((u) => {
    const completedCount = completionsPerUnit.get(u.id) || 0;
    const mistakeCount = mistakesPerUnit.get(u.id) || 0;
    const total = completedCount + mistakeCount;

    let accuracyRate = 100;
    let status: UnitMasteryItem["status"] = "Upcoming";

    if (total > 0) {
      accuracyRate = Math.round((completedCount / total) * 100);
      if (accuracyRate >= 90) {
        status = "Mastered";
      } else if (accuracyRate >= 75) {
        status = "Solid";
      } else {
        status = "Needs Practice";
      }
    }

    return {
      unitId: u.id,
      unitOrder: u.order,
      title: u.title,
      description: u.description,
      completedCount,
      mistakeCount,
      accuracyRate,
      status,
    };
  });

  // 5. Actionable Family Conversation Prompts
  const conversationPrompts: ConversationPromptItem[] = [
    {
      id: 1,
      theme: "Morning Greetings & Courtesy",
      timing: "Breakfast or School Drop-Off",
      croatian: "Dobar dan! Kako si danas?",
      english: "Good day! How are you today?",
      targetWords: "Dobar dan vs Laku noć • Dobro sam",
      parentTip: "Greet your learners in Croatian first thing in the morning. When they answer 'Dobro sam!' (I am good!), give them a high-five!",
    },
    {
      id: 2,
      theme: "Dinner Table Etiquette",
      timing: "Family Dinner",
      croatian: "Molim te, dodaj mi kruh. Hvala lijepa!",
      english: "Please pass the bread. Thank you very much!",
      targetWords: "Molim (Please) vs Hvala (Thank you) • Kruh (Bread)",
      parentTip: "Challenge your children to use 'Molim te' whenever asking for food at dinner, and reply with 'Izvoli' (Here you go) and 'Hvala'!",
    },
    {
      id: 3,
      theme: "Playful Animal Riddle",
      timing: "Car Rides or Walk in the Park",
      croatian: "Tko kaže vau-vau, a tko spava na suncu i kaže mijau?",
      english: "Who says woof-woof, and who sleeps in the sun and says meow?",
      targetWords: "Pas (Dog) vs Mačka (Cat)",
      parentTip: "Spot animals out the car window and ask in Croatian: 'Je li to pas ili mačka?' (Is that a dog or a cat?)",
    },
  ];

  const totalMistakes = mistakes.length;
  const totalCompleted = completedProgress.length;
  const overallAccuracyRate = (totalCompleted + totalMistakes) > 0
    ? Math.round((totalCompleted / (totalCompleted + totalMistakes)) * 100)
    : 100;

  return {
    topTrickyWords,
    unitMasteries,
    conversationPrompts,
    totalMistakes,
    totalCompleted,
    overallAccuracyRate,
  };
});

export const getLearnersActiveUnitOrders = cache(async (userIds: string[]): Promise<Record<string, number>> => {
  const uniqueUserIds = Array.from(new Set(userIds.filter(Boolean)));
  if (uniqueUserIds.length === 0) {
    return {};
  }

  const progressRows = await db
    .select({
      userId: userProgress.userId,
      activeCourseId: userProgress.activeCourseId,
    })
    .from(userProgress)
    .where(inArray(userProgress.userId, uniqueUserIds));

  const userCourseMap = new Map<string, number>();
  const courseIdSet = new Set<number>();

  for (const row of progressRows) {
    if (row.activeCourseId !== null && row.activeCourseId !== undefined) {
      userCourseMap.set(row.userId, row.activeCourseId);
      courseIdSet.add(row.activeCourseId);
    }
  }

  const courseIds = Array.from(courseIdSet);
  if (courseIds.length === 0) {
    return Object.fromEntries(uniqueUserIds.map((uid) => [uid, 1]));
  }

  const [skeletonRows, challengeProgressRows] = await Promise.all([
    db
      .select({
        courseId: units.courseId,
        unitOrder: units.order,
        lessonId: lessons.id,
        lessonOrder: lessons.order,
        challengeId: challenges.id,
      })
      .from(units)
      .innerJoin(lessons, eq(lessons.unitId, units.id))
      .innerJoin(challenges, eq(challenges.lessonId, lessons.id))
      .where(inArray(units.courseId, courseIds))
      .orderBy(asc(units.courseId), asc(units.order), asc(lessons.order), asc(challenges.id)),
    db
      .select({
        userId: challengeProgress.userId,
        challengeId: challengeProgress.challengeId,
        completed: challengeProgress.completed,
      })
      .from(challengeProgress)
      .where(inArray(challengeProgress.userId, uniqueUserIds)),
  ]);

  type CourseLesson = {
    unitOrder: number;
    lessonId: number;
    challengeIds: number[];
  };

  const courseLessonsMap = new Map<number, CourseLesson[]>();
  const courseLessonLookup = new Map<string, CourseLesson>();
  const courseMaxUnitOrder = new Map<number, number>();

  for (const row of skeletonRows) {
    const prevMax = courseMaxUnitOrder.get(row.courseId) ?? 1;
    if (row.unitOrder > prevMax) {
      courseMaxUnitOrder.set(row.courseId, row.unitOrder);
    }

    const lessonKey = `${row.courseId}:${row.lessonId}`;
    let lessonEntry = courseLessonLookup.get(lessonKey);
    if (!lessonEntry) {
      lessonEntry = {
        unitOrder: row.unitOrder,
        lessonId: row.lessonId,
        challengeIds: [],
      };
      courseLessonLookup.set(lessonKey, lessonEntry);

      let courseLessons = courseLessonsMap.get(row.courseId);
      if (!courseLessons) {
        courseLessons = [];
        courseLessonsMap.set(row.courseId, courseLessons);
      }
      courseLessons.push(lessonEntry);
    }
    lessonEntry.challengeIds.push(row.challengeId);
  }

  const userChallengeMap = new Map<string, { completed: Set<number>; incomplete: Set<number> }>();
  for (const row of challengeProgressRows) {
    let entry = userChallengeMap.get(row.userId);
    if (!entry) {
      entry = { completed: new Set<number>(), incomplete: new Set<number>() };
      userChallengeMap.set(row.userId, entry);
    }
    if (row.completed) {
      entry.completed.add(row.challengeId);
    } else {
      entry.incomplete.add(row.challengeId);
    }
  }

  const result: Record<string, number> = {};
  for (const uid of uniqueUserIds) {
    const courseId = userCourseMap.get(uid);
    if (!courseId) {
      result[uid] = 1;
      continue;
    }

    const courseLessons = courseLessonsMap.get(courseId);
    if (!courseLessons || courseLessons.length === 0) {
      result[uid] = 1;
      continue;
    }

    const userProg = userChallengeMap.get(uid);
    const firstUncompletedLesson = courseLessons.find((lesson) =>
      lesson.challengeIds.some(
        (challengeId) =>
          !userProg ||
          !userProg.completed.has(challengeId) ||
          userProg.incomplete.has(challengeId)
      )
    );

    if (firstUncompletedLesson) {
      result[uid] = Math.max(1, firstUncompletedLesson.unitOrder);
    } else {
      result[uid] = Math.max(1, courseMaxUnitOrder.get(courseId) ?? 1);
    }
  }

  return result;
});
