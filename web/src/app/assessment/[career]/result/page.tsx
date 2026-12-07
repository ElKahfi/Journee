import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadCareerState, LEVEL_LABEL, type Level } from "@/lib/progress";
import { AppShell } from "@/components/AppShell";
import { btn, card } from "@/components/ui";
import { ReadinessPanel } from "@/components/ReadinessExplainer";

// Assessment result (APP_SPEC §5.8).

type Graded = { questionId: string; skill: string; answer: number | null; correct: boolean; confidence: string | null };
const LEVEL_PCT: Record<Level, number> = { not_assessed: 0, beginner: 25, developing: 55, proficient: 90 };

export default async function AssessmentResultPage({ params }: { params: Promise<{ career: string }> }) {
  const user = await requireUser();
  const { career: slug } = await params;
  const result = await db.assessmentResult.findFirst({
    where: { userId: user.id, assessment: { career: { slug } } },
    orderBy: { createdAt: "desc" },
    include: { assessment: { include: { questions: { include: { skill: true }, orderBy: { order: "asc" } } } } },
  });
  if (!result) redirect(`/assessment/${slug}`);

  const state = await loadCareerState(user.id, { careerSlug: slug });
  const levels = result.perSkillLevels as Record<string, Level>;
  const graded = (result.answers ?? []) as Graded[];

  const rows = Object.entries(levels).map(([skill, level]) => {
    const mine = graded.filter((g) => g.skill === skill);
    const correct = mine.filter((g) => g.correct).length;
    const sure = mine.filter((g) => g.confidence === "sure").length;
    return { skill, title: state.bySlug[skill]?.title ?? skill, level, correct, total: mine.length, sure };
  });
  const rank: Record<Level, number> = { not_assessed: 0, beginner: 1, developing: 2, proficient: 3 };
  const strongest = [...rows].sort((a, b) => rank[b.level] - rank[a.level] || b.correct - a.correct)[0];
  const gap = [...rows].sort((a, b) => rank[a.level] - rank[b.level] || a.correct - b.correct)[0];
  const rec = state.recommendation;

  return (
    <AppShell user={user} active="none" careerTitle={state.careerTitle}>
      <p className="text-xs font-bold uppercase tracking-widest text-sun">Initial assessment result</p>
      <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Your starting point for {state.careerTitle}</h1>
      <p className="mt-2 text-white/70">This is an estimate, not a judgment. It will change as you learn.</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className="space-y-4">
          <div className={`${card} text-center`}>
            <p className="text-sm text-white/70">Current stage</p>
            <p className="mt-1 font-bold">
              Stage {state.currentStage.order} · {state.currentStage.title}
            </p>
            <p className="mt-3 text-xs text-white/60">
              The assessment estimates your level. It does not prove a skill. Take Skill Lab tests to verify skills, or
              upload your CV to add what you already have On paper.
            </p>
            <div className="mt-4 rounded-xl bg-black/15 p-3">
              <ReadinessPanel r={state.readiness} careerTitle={state.careerTitle} compact />
            </div>
          </div>
          {rec && (
            <div className="rounded-2xl border border-ember/60 bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-ember">Recommended next step</p>
              <p className="mt-2 text-lg font-bold">{rec.skill.title}</p>
              <p className="mt-1 text-sm text-white/75">{rec.reason}</p>
              <Link href={`/lab/skill/${rec.skill.slug}`} className={`${btn.accent} mt-4 w-full`}>
                Open {rec.skill.title} in Skill Lab
              </Link>
              <Link href="/profile/cv" className={`${btn.ghost} mt-2 w-full`}>
                Upload your CV
              </Link>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className={card}>
            <h2 className="font-bold">Skill levels</h2>
            <div className="mt-4 space-y-4">
              {rows.map((r) => (
                <div key={r.skill}>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">{r.title}</span>
                    <span className="text-white/70">
                      {LEVEL_LABEL[r.level]}
                      {r.total > 0 && ` · ${r.correct}/${r.total} correct`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${r.level === "proficient" ? "bg-status-completed" : r.level === "developing" ? "bg-sun" : "bg-status-available"}`}
                      style={{ width: `${LEVEL_PCT[r.level]}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className={card}>
              <p className="text-xs font-bold uppercase tracking-widest text-status-completed">Strongest area</p>
              <p className="mt-1 font-bold">{strongest.title}</p>
              <p className="mt-1 text-sm text-white/70">
                {strongest.total > 0
                  ? `You answered ${strongest.correct} of ${strongest.total} correctly${strongest.sure ? ` and felt sure on ${strongest.sure}` : ""}.`
                  : `Assessed as ${LEVEL_LABEL[strongest.level].toLowerCase()}.`}
              </p>
            </div>
            <div className={card}>
              <p className="text-xs font-bold uppercase tracking-widest text-sun">Biggest gap</p>
              <p className="mt-1 font-bold">{gap.title}</p>
              <p className="mt-1 text-sm text-white/70">
                {gap.total > 0
                  ? `You answered ${gap.correct} of ${gap.total} correctly. A good place to focus.`
                  : `Assessed as ${LEVEL_LABEL[gap.level].toLowerCase()}.`}
              </p>
            </div>
          </div>

          {graded.length > 0 && (
            <details className={card}>
              <summary className="cursor-pointer font-bold">Review answers</summary>
              <ol className="mt-4 space-y-4">
                {result.assessment.questions.map((q, i) => {
                  const g = graded.find((x) => x.questionId === q.id);
                  const opts = q.options as string[];
                  return (
                    <li key={q.id} className="text-sm">
                      <p className="font-semibold">
                        {i + 1}. {q.prompt}
                      </p>
                      <p className={g?.correct ? "text-status-completed" : "text-sun"}>
                        {g?.correct ? "✓ Correct" : "✗"} Your answer: {g?.answer != null ? opts[g.answer] : "—"}
                        {!g?.correct && ` · Correct: ${opts[q.answerKey as number]}`}
                      </p>
                      <p className="text-white/60">{q.explanation}</p>
                    </li>
                  );
                })}
              </ol>
            </details>
          )}

          <div className="flex flex-wrap gap-3">
            <Link href="/lab" className={btn.primary}>
              See your skill map
            </Link>
            <Link href={`/assessment/${slug}`} className={btn.ghost}>
              Retake assessment
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
