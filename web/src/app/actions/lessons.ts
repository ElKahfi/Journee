"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

// Lesson progress (APP_SPEC §5.14). "started" never downgrades a "done" lesson.

export async function startLesson(lessonId: string) {
  const user = await requireUser();
  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId } },
    create: { userId: user.id, lessonId, state: "started" },
    update: {},
  });
}

export async function completeLesson(lessonId: string) {
  const user = await requireUser();
  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId } },
    create: { userId: user.id, lessonId, state: "done" },
    update: { state: "done" },
  });
  revalidatePath("/", "layout");
}
