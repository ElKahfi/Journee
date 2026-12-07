import Link from "next/link";
import { requireLearner } from "@/lib/current";
import { AppShell } from "@/components/AppShell";
import { SkillMap } from "@/components/SkillMap";
import { btn, card } from "@/components/ui";
import { ReadinessPanel } from "@/components/ReadinessExplainer";

// Skill Lab home: proof only (D14). Start anywhere (D15). Readiness for the target level (D16).
export const metadata = { title: "Skill Lab — Journee" };

const KIND_ACTION = { gap: "Take the test", retry: "Retry the test", verify: "Verify it", plus: "Take the test" } as const;

export default async function LabPage() {
  const { user, state } = await requireLearner();
  const r = state.readiness;

  return (
    <AppShell user={user} active="lab" careerTitle={state.careerTitle}>
      <div className="text-center">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{state.careerTitle} Skill Lab</h1>
        <p className="mt-1 text-sm text-white/65">
          Prove what you can do. Start with any skill. The numbers show the path we suggest for{" "}
          {r.roleLevel ? r.roleLevel.title.toLowerCase() : "your"} roles.
        </p>
      </div>

      {!state.hasAssessment && (
        <div className="mt-5 flex flex-col items-start gap-3 rounded-2xl border border-sun/50 bg-sun/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            Not sure where you stand? Upload your CV to fill in what you already have, or take the short assessment.
          </p>
          <div className="flex gap-2">
            <Link href="/profile/cv" className={btn.primary}>
              Upload CV
            </Link>
            <Link href={`/assessment/${state.careerSlug}`} className={btn.ghost}>
              Assessment
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[280px_1fr]">
        <aside className="order-2 space-y-4 lg:order-1">
          <div className={card}>
            <ReadinessPanel r={r} careerTitle={state.careerTitle} compact />
          </div>

          <div className="rounded-2xl border border-ember/70 bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-ember">Recommended path</p>
            {state.path.length === 0 ? (
              <p className="mt-2 text-sm text-white/75">
                Every required and plus skill for this level is verified. Try a higher level, or add evidence.
              </p>
            ) : (
              <ol className="mt-3 space-y-3">
                {state.path.map((p, i) => (
                  <li key={p.skill.slug} className="text-sm">
                    <Link href={`/lab/skill/${p.skill.slug}`} className="font-bold hover:underline">
                      <span className="mr-1.5 inline-grid size-5 place-items-center rounded-full bg-sun text-[11px] font-black text-ink">
                        {i + 1}
                      </span>
                      {p.skill.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-white/65">{p.reason}</p>
                    {i === 0 && (
                      <div className="mt-2 grid gap-2">
                        <Link href={`/lab/skill/${p.skill.slug}`} className={btn.accent}>
                          {KIND_ACTION[p.kind]}
                        </Link>
                        {p.kind !== "verify" && (
                          <Link href={`/course/${p.skill.slug}`} className={btn.ghost}>
                            Study it in Course
                          </Link>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-3 text-xs text-white/50">A suggestion, not a rule. You can open and test any skill.</p>
          </div>

          <details className={`${card} text-sm`} open>
            <summary className="cursor-pointer font-bold">Legend</summary>
            <ul className="mt-3 space-y-1.5 text-white/75">
              <li><span className="mr-2 inline-block size-2.5 rounded-full bg-status-completed" />Verified · passed test or accepted evidence</li>
              <li><span className="mr-2 inline-block size-2.5 rounded-full border border-dashed border-status-available" />On paper · claimed, not proven</li>
              <li><span className="mr-2 inline-block size-2.5 rounded-full bg-status-progress" />Tested, not passed yet</li>
              <li><span className="mr-2 inline-block size-2.5 rounded-full bg-status-locked" />Not proven</li>
            </ul>
            <p className="mt-3 text-xs text-white/55">
              Ring = best test score. Lines show which skills build on others; they never lock anything. Required / Plus
              = what your target level needs (* = Journee assumption, not yet market data).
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
