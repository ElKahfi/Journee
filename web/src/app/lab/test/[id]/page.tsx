import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { QuestionRunner } from "@/components/QuestionRunner";
import { submitTest } from "@/app/actions/tests";
import { TEST_TYPE_LABEL } from "@/lib/labels";

// Test runner (APP_SPEC §5.11). Feedback comes after submission.

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, state } = await requireLearner();
  const test = await db.test.findUnique({
    where: { id },
    include: { skill: true, questions: { orderBy: { order: "asc" } } },
  });
  if (!test) notFound();
  const s = state.bySlug[test.skill.slug];
  if (!s || !s.prereqsMet || s.cooldownUntil || test.questions.length === 0) redirect(`/lab/skill/${test.skill.slug}`);

  return (
    <AppShell user={user} active="lab" careerTitle={state.careerTitle}>
      <div className="mx-auto mb-6 max-w-2xl">
        <Link href={`/lab/skill/${s.slug}`} className="text-sm text-white/60 hover:text-white">
          ← {s.title}
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold">{test.title}</h1>
        <p className="text-sm text-white/65">
          {TEST_TYPE_LABEL[test.type]} · {test.questions.length} questions · about {test.minutes} min · pass mark{" "}
          {test.passMark}%
        </p>
      </div>
      <QuestionRunner
        questions={test.questions.map((q) => ({
          id: q.id,
          prompt: q.prompt,
          options: q.options as string[],
          skillTitle: s.title,
        }))}
        action={submitTest}
        hidden={{ testId: test.id, startedAt: String(Date.now()) }}
        withConfidence={false}
        draftKey={`journee-test-${user.id}-${test.id}`}
        exitHref={`/lab/skill/${s.slug}`}
        submitLabel="Submit test"
      />
    </AppShell>
  );
}
