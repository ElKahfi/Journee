"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { levelFromScore } from "@/lib/scoring";

type Submitted = { questionId: string; choice: number | null; confidence: string | null };

// Grades the initial assessment and stores the baseline (APP_SPEC §5.8).
// The result sets starting LEVELS only; it never marks a skill Completed (D2).
export async function submitAssessment(form: FormData) {
  const user = await requireUser();
  const slug = String(form.get("career"));
  const assessment = await db.assessment.findFirstOrThrow({
    where: { career: { slug } },
    orderBy: { version: "desc" },
    include: { questions: { include: { skill: true } } },
  });
  const submitted = JSON.parse(String(form.get("answers") ?? "[]")) as Submitted[];

  const graded = assessment.questions.map((q) => {
    const s = submitted.find((x) => x.questionId === q.id);
    return {
      questionId: q.id,
      skill: q.skill.slug,
      answer: s?.choice ?? null,
      correct: s?.choice === (q.answerKey as number),
      confidence: s?.confidence ?? null,
    };
  });

  const perSkill: Record<string, string> = {};
  for (const skill of new Set(graded.map((g) => g.skill))) {
    const mine = graded.filter((g) => g.skill === skill);
    perSkill[skill] = levelFromScore((mine.filter((g) => g.correct).length / mine.length) * 100);
  }

  await db.assessmentResult.create({
    data: { userId: user.id, assessmentId: assessment.id, perSkillLevels: perSkill, answers: graded },
  });
  redirect(`/assessment/${slug}/result`);
}
