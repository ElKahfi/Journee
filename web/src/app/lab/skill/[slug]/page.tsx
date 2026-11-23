import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { LevelChip, Ring, STATUS_COLOR, StatusChip, btn, card } from "@/components/ui";
import { TEST_TYPE_LABEL, TIER_LABEL } from "@/lib/labels";

// Skill detail (APP_SPEC §5.10): Learn / Prove / Evidence.

export default async function SkillDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { user, state } = await requireLearner();
  const s = state.bySlug[slug];
  if (!s) notFound();

  const [modules, attempts] = await Promise.all([
    db.module.findMany({
      where: { skillId: s.id },
      orderBy: { order: "asc" },
      include: {
        lessons: { orderBy: { order: "asc" }, include: { progress: { where: { userId: user.id } } } },
      },
    }),
    s.test
      ? db.attempt.findMany({
          where: { userId: user.id, testId: s.test.id, finishedAt: { not: null } },
          orderBy: { finishedAt: "desc" },
          take: 5,
        })
      : Promise.resolve([]),
  ]);

  const t = s.test;
  const isProject = t?.type === "project";
  const testBlocked = !s.prereqsMet
    ? `Locked: complete ${s.missingPrereqs.map((p) => state.bySlug[p]?.title).join(" and ")} first.`
    : s.cooldownUntil
      ? `Retake available at ${s.cooldownUntil.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}.`
      : null;

  return (
    <AppShell user={user} active="lab" careerTitle={state.careerTitle}>
      <Link href="/lab" className="text-sm text-white/60 hover:text-white">
        ← Skill map
      </Link>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Ring
          pct={s.status === "completed" ? 100 : s.learningPct}
          size={96}
          color={STATUS_COLOR[s.status]}
          label={s.status === "completed" ? "✓" : undefined}
          sub="learned"
        />
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-sun">{TIER_LABEL[s.tier]} skill</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{s.title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusChip status={s.status} />
            <LevelChip level={s.level} />
            {s.completedBy && (
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-white/80">
                Verified by {s.completedBy}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className={card}>
            <h2 className="font-bold">Why this skill matters</h2>
            <p className="mt-2 text-sm text-white/75">{s.why}</p>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-semibold text-white/70">Prerequisites</p>
                {s.prereqs.length === 0 && <p className="mt-1 text-white/60">None. Start any time.</p>}
                <ul className="mt-1 space-y-1">
                  {s.prereqs.map((p) => {
                    const ps = state.bySlug[p];
                    return (
                      <li key={p}>
                        <Link href={`/lab/skill/${p}`} className="hover:underline">
                          {ps?.status === "completed" ? "✓" : "✗"} {ps?.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-white/70">Unlocks</p>
                {s.unlocks.length === 0 && <p className="mt-1 text-white/60">—</p>}
                <ul className="mt-1 space-y-1">
                  {s.unlocks.map((u) => (
                    <li key={u}>
                      <Link href={`/lab/skill/${u}`} className="hover:underline">
                        → {state.bySlug[u]?.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className={card}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Learn</h2>
              <span className="text-sm text-white/60">
                {s.doneLessons}/{s.totalLessons} lessons
              </span>
            </div>
            {!s.prereqsMet && (
              <p className="mt-2 text-xs text-white/60">You can study this now. The test unlocks after the prerequisites.</p>
            )}
            <ul className="mt-3 space-y-2">
              {modules.flatMap((m) =>
                m.lessons.map((l) => {
                  const st = l.progress[0]?.state;
                  return (
                    <li key={l.id}>
                      <Link
                        href={`/course/lesson/${l.id}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-card-2 px-4 py-3 text-sm hover:bg-white/10"
                      >
                        <span>
                          <span className="mr-2">{st === "done" ? "✓" : st === "started" ? "◐" : "○"}</span>
                          {l.title}
                        </span>
                        <span className="shrink-0 text-xs text-white/55">
                          {l.type} · {l.minutes} min
                        </span>
                      </Link>
                    </li>
                  );
                }),
              )}
            </ul>
            {s.firstOpenLessonId && s.learningPct < 100 && (
              <Link href={`/course/lesson/${s.firstOpenLessonId}`} className={`${btn.accent} mt-4`}>
                {s.doneLessons ? "Continue Learning" : "Start Learning"}
              </Link>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className={card}>
            <h2 className="font-bold">Prove</h2>
            {t && (
              <div className="mt-3 rounded-xl bg-card-2 p-4 text-sm">
                <p className="font-bold">{t.title}</p>
                <dl className="mt-2 grid grid-cols-2 gap-y-1 text-white/70">
                  <dt>Type</dt>
                  <dd>{TEST_TYPE_LABEL[t.type] ?? t.type}</dd>
                  <dt>Difficulty</dt>
                  <dd>{"●".repeat(t.difficulty)}{"○".repeat(3 - t.difficulty)}</dd>
                  <dt>Time</dt>
                  <dd>{isProject ? "Your own pace" : `${t.minutes} min`}</dd>
                  <dt>Pass mark</dt>
                  <dd>{isProject ? "Reviewer acceptance" : `${t.passMark}%`}</dd>
                  {!isProject && (
                    <>
                      <dt>Best score</dt>
                      <dd>{s.bestScore !== null ? `${s.bestScore}%` : "—"}</dd>
                      <dt>Attempts</dt>
                      <dd>{s.attempts}</dd>
                    </>
                  )}
                </dl>
                {isProject ? (
                  <>
                    <p className="mt-3 text-xs text-white/60">
                      This skill is proved with your own work. Submit a project link and a reviewer will check it.
                    </p>
                    {s.prereqsMet ? (
                      <Link href={`/profile/evidence/new?skill=${s.slug}`} className={`${btn.primary} mt-3 w-full`}>
                        Submit project
                      </Link>
                    ) : (
                      <p className="mt-3 text-xs font-bold text-sun">{testBlocked}</p>
                    )}
                  </>
                ) : s.status === "completed" ? (
                  <Link href={`/lab/test/${t.id}`} className={`${btn.ghost} mt-3 w-full`}>
                    Practice again
                  </Link>
                ) : testBlocked ? (
                  <p className="mt-3 text-xs font-bold text-sun">{testBlocked}</p>
                ) : (
                  <Link href={`/lab/test/${t.id}`} className={`${btn.primary} mt-3 w-full`}>
                    {s.attempts ? "Retake Skill Test" : "Take Skill Test"}
                  </Link>
                )}
              </div>
            )}
            {attempts.length > 0 && (
              <ul className="mt-3 space-y-1 text-xs text-white/65">
                {attempts.map((a) => (
                  <li key={a.id} className="flex justify-between">
                    <Link href={`/lab/test/${a.testId}/result?attempt=${a.id}`} className="hover:underline">
                      {a.finishedAt?.toLocaleDateString("en-GB")}
                    </Link>
                    <span className={a.passed ? "text-status-completed" : "text-sun"}>
                      {a.score}% {a.passed ? "passed" : "not yet"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {!isProject && (
            <section className={card}>
              <h2 className="font-bold">Evidence</h2>
              <p className="mt-1 text-sm text-white/70">Or prove it with your own work: a project, assignment, or certificate.</p>
              <Link href={`/profile/evidence/new?skill=${s.slug}`} className={`${btn.ghost} mt-3 w-full`}>
                Add evidence
              </Link>
            </section>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
