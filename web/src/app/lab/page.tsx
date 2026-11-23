import Link from "next/link";
import { requireLearner } from "@/lib/current";
import { AppShell } from "@/components/AppShell";
import { SkillMap } from "@/components/SkillMap";
import { Ring, btn, card } from "@/components/ui";
import { ReadinessExplainer } from "@/components/ReadinessExplainer";

// Skill map — home after login (APP_SPEC §5.9).
export const metadata = { title: "Skill Lab — Journee" };

export default async function LabPage() {
  const { user, state } = await requireLearner();
  const rec = state.recommendation;

  return (
    <AppShell user={user} active="lab" careerTitle={state.careerTitle}>
      <div className="text-center">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{state.careerTitle} Path</h1>
        <p className="mt-1 text-sm text-white/65">Start with foundation skills, then choose an unlocked branch.</p>
      </div>

      {!state.hasAssessment && (
        <div className="mt-5 flex flex-col items-start gap-3 rounded-2xl border border-sun/50 bg-sun/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">Take the assessment to get personal recommendations and a starting level for each skill.</p>
          <Link href={`/assessment/${state.careerSlug}`} className={btn.primary}>
            Take assessment
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[260px_1fr]">
        <aside className="order-2 space-y-4 lg:order-1">
          <div className={`${card} text-center`}>
            <p className="text-sm text-white/70">Overall Readiness</p>
            <div className="mt-3">
              <Ring pct={state.readiness.total} size={100} sub="guidance score" />
            </div>
            <p className="mt-2 text-xs text-white/60">{state.careerTitle} · not a job guarantee</p>
            <ReadinessExplainer r={state.readiness} />
          </div>

          {rec && (
            <div className="rounded-2xl border border-ember/70 bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-ember">Recommended Next Skill</p>
              <p className="mt-2 text-lg font-bold">{rec.skill.title}</p>
              <p className="mt-1 text-sm text-white/75">{rec.reason}</p>
              <div className="mt-4 grid gap-2">
                {rec.skill.firstOpenLessonId && rec.skill.learningPct < 100 && (
                  <Link href={`/course/lesson/${rec.skill.firstOpenLessonId}`} className={btn.accent}>
                    Continue Learning
                  </Link>
                )}
                <Link href={`/lab/skill/${rec.skill.slug}`} className={btn.ghost}>
                  {rec.skill.test?.questionCount ? "Take Skill Test" : "View skill"}
                </Link>
              </div>
            </div>
          )}

          <details className={`${card} text-sm`} open>
            <summary className="cursor-pointer font-bold">Legend</summary>
            <ul className="mt-3 space-y-1.5 text-white/75">
              <li><span className="mr-2 inline-block size-2.5 rounded-full bg-status-completed" />Completed · verified by test or evidence</li>
              <li><span className="mr-2 inline-block size-2.5 rounded-full bg-status-progress" />In Progress · learning started</li>
              <li><span className="mr-2 inline-block size-2.5 rounded-full bg-status-available" />Available · ready to start</li>
              <li><span className="mr-2 inline-block size-2.5 rounded-full bg-status-locked" />Locked · prerequisites unmet</li>
            </ul>
            <p className="mt-3 text-xs text-white/55">
              Ring fill = lessons completed. Solid line = prerequisite met; dashed = not yet; gold = recommended.
              You can study a locked skill; only its test waits for the prerequisites.
            </p>
          </details>
        </aside>

        <section className="order-1 rounded-2xl border border-white/10 bg-[#141229] p-3 sm:p-5 lg:order-2">
          <SkillMap state={state} />
        </section>
      </div>
    </AppShell>
  );
}
