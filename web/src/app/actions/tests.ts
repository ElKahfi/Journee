"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { loadCareerState } from "@/lib/progress";

type Submitted = { questionId: string; choice: number | null };

// Grades a skill test on the server (APP_SPEC §5.11, §7 rules 4–5).
export async function submitTest(form: FormData) {
  const user = await requireUser();
  const testId = String(form.get("testId"));
  const startedAt = new Date(Number(form.get("startedAt")) || Date.now());
  const test = await db.test.findUniqueOrThrow({
    where: { id: testId },
    include: { questions: true, skill: { include: { career: true } } },
  });

  // Re-check on the server: never trust the page. Tests are open to everyone (D15);
  // only the retake cooldown applies.
  const state = await loadCareerState(user.id, { careerSlug: test.skill.career.slug });
  const s = state.bySlug[test.skill.slug];
  if (!s || s.cooldownUntil || test.questions.length === 0) redirect(`/lab/skill/${test.skill.slug}`);

  const submitted = JSON.parse(String(form.get("answers") ?? "[]")) as Submitted[];
  const graded = test.questions.map((q) => {
    const choice = submitted.find((x) => x.questionId === q.id)?.choice ?? null;
    return { questionId: q.id, answer: choice, correct: choice === (q.answerKey as number) };
  });
  const score = Math.round((graded.filter((g) => g.correct).length / graded.length) * 100);

  const attempt = await db.attempt.create({
    data: {
      userId: user.id,
      testId,
      score,
      passed: score >= test.passMark,
      startedAt,
      finishedAt: new Date(),
      answers: {
        create: graded.map((g) => ({
          questionId: g.questionId,
          answer: g.answer === null ? Prisma.JsonNull : g.answer,
          correct: g.correct,
        })),
      },
    },
  });
  redirect(`/lab/test/${testId}/result?attempt=${attempt.id}`);
}
