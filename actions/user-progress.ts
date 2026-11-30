"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth, currentUser } from "@clerk/nextjs/server";

import db from "@/db/drizzle";
import { CLASSROOM_AVATARS } from "@/lib/classroom-roster";
import { calculateStreak } from "@/lib/streak";
import { awardPodXp } from "@/actions/pod";
import { POINTS_TO_REFILL } from "@/constants";
import { getCourseById, getUserProgress, getUserSubscription } from "@/db/queries";
import { challengeMistakes, challengeProgress, challenges, userProgress } from "@/db/schema";

export const upsertUserProgress = async (courseId: number) => {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) {
    throw new Error("Unauthorized");
  }

  const course = await getCourseById(courseId);

  if (!course) {
    throw new Error("Course not found");
  }

  if (!course.units.length || !course.units[0].lessons.length) {
    throw new Error("Course is empty");
  }

  const existingUserProgress = await getUserProgress();

  if (existingUserProgress) {
    await db
      .update(userProgress)
      .set({
        activeCourseId: courseId,
        userName: user.firstName || user.username || "User",
        userImageSrc: user.imageUrl || "/mascot.png",
      })
      .where(eq(userProgress.userId, userId));

    revalidatePath("/courses");
    revalidatePath("/learn");
    redirect("/learn");
  }

  await db
    .insert(userProgress)
    .values({
      userId,
      activeCourseId: courseId,
      userName: user.firstName || user.username || "User",
      userImageSrc: user.imageUrl || "/mascot.png",
      role: "learner",
    })
    .onConflictDoNothing();

  revalidatePath("/courses");
  revalidatePath("/learn");
  redirect("/learn");
};

export const provisionDefaultLearnerProgress = async (courseId: number = 1) => {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId) {
    return null;
  }

  const existing = await getUserProgress();
  if (existing) {
    if (!existing.activeCourseId) {
      await db
        .update(userProgress)
        .set({
          activeCourseId: courseId,
          userName: user?.firstName || user?.username || existing.userName || "Learner",
          userImageSrc: user?.imageUrl || existing.userImageSrc || "/mascot.png",
        })
        .where(eq(userProgress.userId, userId));
    }
    return existing;
  }

  await db
    .insert(userProgress)
    .values({
      userId,
      activeCourseId: courseId,
      userName: user?.firstName || user?.username || "Learner",
      userImageSrc: user?.imageUrl || "/mascot.png",
      role: "learner",
    })
    .onConflictDoNothing();

  return await getUserProgress();
};

export const reduceHearts = async (challengeId: number, selectedOptionId?: number) => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const currentUserProgress = await getUserProgress();
  const userSubscription = await getUserSubscription();

  const challenge = await db.query.challenges.findFirst({
    where: eq(challenges.id, challengeId),
  });

  if (!challenge) {
    throw new Error("Challenge not found");
  }

  const lessonId = challenge.lessonId;

  const existingChallengeProgress = await db.query.challengeProgress.findFirst({
    where: and(
      eq(challengeProgress.userId, userId),
      eq(challengeProgress.challengeId, challengeId),
    ),
  });

  const isPractice = !!existingChallengeProgress;

  if (isPractice) {
    return { error: "practice" }; 
  }

  if (!currentUserProgress) {
    throw new Error("User progress not found");
  }

  if (userSubscription?.isActive) {
    return { error: "subscription" };
  }

  if (currentUserProgress.hearts === 0) {
    return { error: "hearts" };
  }

  const newHearts = Math.max(currentUserProgress.hearts - 1, 0);

  await db.update(userProgress).set({
    hearts: newHearts,
    heartsUsed: (currentUserProgress.heartsUsed ?? 0) + 1,
  }).where(eq(userProgress.userId, userId));

  // Log mistake telemetry for Parent Portal tricky words analytics
  try {
    await db.insert(challengeMistakes).values({
      userId,
      challengeId,
      selectedOptionId: selectedOptionId ?? null,
    });
  } catch (err) {
    console.error("Failed to log challenge mistake:", err);
  }

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
  revalidatePath(`/lesson/${lessonId}`);

  return {
    hearts: newHearts,
    depleted: newHearts === 0,
  };
};

export const refillHearts = async () => {
  const currentUserProgress = await getUserProgress();

  if (!currentUserProgress) {
    throw new Error("User progress not found");
  }

  if (currentUserProgress.hearts === 5) {
    throw new Error("Hearts are already full");
  }

  if (currentUserProgress.points < POINTS_TO_REFILL) {
    throw new Error("Not enough points");
  }

  await db.update(userProgress).set({
    hearts: 5,
    points: currentUserProgress.points - POINTS_TO_REFILL,
  }).where(eq(userProgress.userId, currentUserProgress.userId));

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
};

// Awards +1 Heart (max 5) and +10 XP upon completing a 3-question practice review session
export const awardPracticeSessionHeart = async () => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const currentUserProgress = await getUserProgress();

  if (!currentUserProgress) {
    throw new Error("User progress not found");
  }

  const { streak, lastActiveDate } = calculateStreak(
    currentUserProgress.streak,
    currentUserProgress.lastActiveDate,
  );

  await db.update(userProgress).set({
    hearts: Math.min(currentUserProgress.hearts + 1, 5),
    points: currentUserProgress.points + 10,
    streak,
    lastActiveDate,
  }).where(eq(userProgress.userId, currentUserProgress.userId));

  await awardPodXp(currentUserProgress.userId, 10);

  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
  revalidatePath("/lesson");

  return { success: true };
};

// Kid-friendly free refill so children are never blocked from learning
export const freeRefillHearts = async () => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const currentUserProgress = await getUserProgress();

  if (!currentUserProgress) {
    throw new Error("User progress not found");
  }

  await db.update(userProgress).set({
    hearts: 5,
  }).where(eq(userProgress.userId, currentUserProgress.userId));

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");

  return { success: true };
};

// Allows kids to spend earned points on real parent rewards (e.g. screen time, treats)
export const redeemReward = async (cost: number, rewardTitle: string) => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const currentUserProgress = await getUserProgress();

  if (!currentUserProgress) {
    throw new Error("User progress not found");
  }

  if (currentUserProgress.points < cost) {
    throw new Error("Not enough points to redeem this reward");
  }

  await db.update(userProgress).set({
    points: currentUserProgress.points - cost,
  }).where(eq(userProgress.userId, currentUserProgress.userId));

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");

  return { success: true, rewardTitle };
};

const ALLOWED_LEARNER_AVATARS = new Set<string>(CLASSROOM_AVATARS.map((a) => a.src));

/**
 * CR-088: Self-service learner mascot avatar switcher.
 * Strictly allowlists the 6 child-safe local Croatian mascot PNGs.
 */
export const updateLearnerAvatar = async (
  avatarSrc: string
): Promise<{ success?: boolean; avatarSrc?: string; error?: string }> => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const trimmed = typeof avatarSrc === "string" ? avatarSrc.trim() : "";
  if (!ALLOWED_LEARNER_AVATARS.has(trimmed)) {
    return { error: "Please choose one of the official CroLingo Croatian mascots." };
  }

  const currentUserProgress = await getUserProgress();
  if (!currentUserProgress) {
    return { error: "Learner profile not found." };
  }

  await db
    .update(userProgress)
    .set({ userImageSrc: trimmed })
    .where(eq(userProgress.userId, userId));

  revalidatePath("/learn");
  revalidatePath("/leaderboard");
  revalidatePath("/quests");
  revalidatePath("/admin");

  return { success: true, avatarSrc: trimmed };
};
