import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { loadCareerState } from "@/lib/progress";
import { AppShell } from "@/components/AppShell";
import { btn, card } from "@/components/ui";

// Test result (APP_SPEC §5.12): score, review, what changed, one next action.

export default async function TestResult({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attempt?: string }>;
}) {
  const { id } = await params;
  const { attempt: attemptId } = await searchParams;
  const { user, state } = await requireLearner();
  const attempt = await db.attempt.findFirst({
    where: { id: attemptId, userId: user.id, testId: id },
    include: {
      test: { include: { skill: true, questions: { orderBy: { order: "asc" } } } },
      answers: true,
    },
  });
  if (!attempt) notFound();

  const s = state.bySlug[attempt.test.skill.slug];
  // "Before" = same state without this attempt. The difference is what this attempt changed.
  const before = await loadCareerState(user.id, { careerSlug: state.careerSlug, excludeAttemptId: attempt.id });
  const newlyUnlocked = state.skills.filter((k) => before.bySlug[k.slug]?.status === "locked" && k.status !== "locked");
  const minutes = attempt.finishedAt ? Math.max(1, Math.round((+attempt.finishedAt - +attempt.startedAt) / 60000)) : null;
  const allAttempts = await db.attempt.count({ where: { userId: user.id, testId: id, finishedAt: { not: null } } });
  const passed = Boolean(attempt.passed);

  const wrongLesson = !passed ? s.firstOpenLessonId : null;
  const next = passed
    ? newlyUnlocked[0]
      ? { href: `/lab/skill/${newlyUnlocked[0].slug}`, label: `Start ${newlyUnlocked[0].title}` }
      : state.recommendation
        ? { href: `/lab/skill/${state.recommendation.skill.slug}`, label: `Next: ${state.recommendation.skill.title}` }
        : { href: "/roadmap", label: "See your roadmap" }
    : wrongLesson
      ? { href: `/course/lesson/${wrongLesson}`, label: "Review the lessons, then retry" }
      : { href: `/lab/skill/${s.slug}`, label: "Back to skill" };

  return (
    <AppShell user={user} active="lab" careerTitle={state.careerTitle}>
      <div className="mx-auto max-w-3xl">
        <div
          className={`rounded-2xl p-6 text-center ${passed ? "bg-status-completed/15 ring-1 ring-status-completed/50" : "bg-sun/10 ring-1 ring-sun/40"}`}
        >
          <p className="text-sm text-white/70">{attempt.test.title}</p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            {passed ? `Passed: ${s.title} verified ✓` : `Not yet. ${attempt.score}% (${attempt.test.passMark}% needed)`}
          </h1>
          <p className="mt-2 text-white/75">
            Score {attempt.score}%{minutes ? ` · ${minutes} min` : ""} · attempt {allAttempts}
          </p>
          {!passed && (
            <p className="mt-2 text-sm text-white/65">
              That&apos;s normal on a first try. Check the explanations below; you can retake it after a short wait.
            </p>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className={card}>
            <h2 className="font-bold">What changed</h2>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                Skill status: {before.bySlug[s.slug]?.status.replace("_", " ")} → <b>{s.status.replace("_", " ")}</b>
              </li>
              <li>
                Readiness: {before.readiness.total}% → <b>{state.readiness.total}%</b>
              </li>
              {newlyUnlocked.length > 0 && <li>Unlocked: <b>{newlyUnlocked.map((k) => k.title).join(", ")}</b></li>}
            </ul>
          </div>
          <div className={card}>
            <h2 className="font-bold">Next action</h2>
            <Link href={next.href} className={`${btn.primary} mt-3 w-full`}>
              {next.label}
            </Link>
            <Link href="/lab" className={`${btn.ghost} mt-2 w-full`}>
              Skill map
            </Link>
          </div>
        </div>

        {attempt.answers.length > 0 && (
          <section className={`${card} mt-5`}>
            <h2 className="font-bold">Review</h2>
            <ol className="mt-4 space-y-4">
              {attempt.test.questions.map((q, i) => {
                const a = attempt.answers.find((x) => x.questionId === q.id);
                const opts = q.options as string[];
                const chosen = a?.answer as number | null | undefined;
                return (
                  <li key={q.id} className="text-sm">
                    <p className="font-semibold">
                      {i + 1}. {q.prompt}
                    </p>
                    <p className={a?.correct ? "text-status-completed" : "text-sun"}>
                      {a?.correct ? "✓ Correct" : "✗ Your answer"}: {chosen != null ? opts[chosen] : "—"}
                      {!a?.correct && ` · Correct: ${opts[q.answerKey as number]}`}
                    </p>
                    <p className="text-white/60">{q.explanation}</p>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </div>
    </AppShell>
  );
}
