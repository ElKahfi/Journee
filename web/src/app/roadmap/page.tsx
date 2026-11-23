import Link from "next/link";
import { requireLearner } from "@/lib/current";
import { AppShell } from "@/components/AppShell";
import { btn, card } from "@/components/ui";
import { stages as stageContent } from "@/content/data-analyst";

// Roadmap (APP_SPEC §5.15): 7 real stages with milestones, current stage card, "This week".
export const metadata = { title: "Roadmap — Journee" };

const WEEKLY_ACTIONS: Record<string, number> = { "1–2 hours": 1, "3–5 hours": 2, "6–10 hours": 3, "10+ hours": 3 };

export default async function RoadmapPage({ searchParams }: { searchParams: Promise<{ stage?: string }> }) {
  const { user, state } = await requireLearner();
  const { stage: stageParam } = await searchParams;
  const current = state.currentStage;
  const viewing = state.stages.find((s) => String(s.order) === stageParam) ?? current;
  const rule = stageContent.find((s) => s.order === viewing.order)!.rule;

  // "This week": open skills of the viewed stage first, then the recommendation.
  const n = WEEKLY_ACTIONS[user.weeklyHours ?? ""] ?? 2;
  const weekly: { label: string; href: string }[] = [];
  if (state.recommendation) {
    const r = state.recommendation.skill;
    if (r.firstOpenLessonId && r.learningPct < 100) weekly.push({ label: `Continue ${r.title} lessons`, href: `/course/lesson/${r.firstOpenLessonId}` });
    if (r.test?.questionCount && r.prereqsMet) weekly.push({ label: `Take the ${r.title} skill test`, href: `/lab/skill/${r.slug}` });
  }
  for (const s of state.skills.filter((k) => k.status === "available" && k.slug !== state.recommendation?.skill.slug)) {
    weekly.push({ label: `Start ${s.title}`, href: `/lab/skill/${s.slug}` });
  }
  if (current.order >= 5) weekly.push({ label: "Add a piece of evidence", href: "/profile/evidence/new" });

  return (
    <AppShell user={user} active="roadmap" careerTitle={state.careerTitle}>
      <p className="text-xs font-bold uppercase tracking-widest text-sun">Journey progress</p>
      <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Your {state.careerTitle} roadmap</h1>
      <p className="mt-1 text-white/70">
        Current stage: <b className="text-white">{current.order} · {current.title}</b>
      </p>

      {/* Stage line: horizontal on desktop, vertical on mobile */}
      <ol className="relative mt-8 grid gap-4 md:grid-cols-7 md:gap-2">
        <span className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-white/15 md:left-4 md:right-4 md:top-[19px] md:bottom-auto md:h-0.5 md:w-auto" aria-hidden="true" />
        {state.stages.map((s) => {
          const isCurrent = s.order === current.order;
          const isViewing = s.order === viewing.order;
          return (
            <li key={s.order} className="relative flex items-center gap-3 md:flex-col md:text-center">
              <Link
                href={`/roadmap?stage=${s.order}`}
                className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 text-sm font-extrabold ${
                  s.done
                    ? "border-status-completed bg-status-completed text-ink"
                    : isCurrent
                      ? "border-sun bg-ember text-white"
                      : "border-white/30 bg-navy text-white/70"
                } ${isViewing ? "ring-4 ring-sun/40" : ""}`}
                aria-current={isCurrent ? "step" : undefined}
              >
                {s.done ? "✓" : String(s.order).padStart(2, "0")}
              </Link>
              <div>
                <p className={`text-sm font-bold ${isCurrent ? "text-sun" : ""}`}>{s.title}</p>
                <p className="text-xs text-white/55">{s.done ? "Done" : isCurrent ? "Current" : "Upcoming"}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className={card}>
          <p className="text-xs font-bold uppercase tracking-widest text-white/50">
            Stage {viewing.order} {viewing.order === current.order ? "· current" : viewing.done ? "· done" : "· preview"}
          </p>
          <h2 className="mt-1 text-xl font-bold">{viewing.title}</h2>
          <p className="mt-1 text-sm text-white/70">{viewing.summary}</p>
          <ul className="mt-4 space-y-2">
            {viewing.milestones.map((m, i) => {
              const skillSlug = rule.kind === "skills_completed" ? rule.skills[i] : null;
              const sk = skillSlug ? state.bySlug[skillSlug] : null;
              const href = sk
                ? `/lab/skill/${sk.slug}`
                : rule.kind === "evidence" || rule.kind === "experience"
                  ? "/profile/evidence/new"
                  : rule.kind === "profile_ready"
                    ? "/profile"
                    : "/careers/data-analyst";
              return (
                <li key={m.label} className="flex items-center justify-between gap-3 rounded-xl bg-card-2 px-4 py-3 text-sm">
                  <span>
                    <span className={m.done ? "text-status-completed" : "text-white/50"}>{m.done ? "✓" : "○"}</span> {m.label}
                    {sk && !m.done && (
                      <span className="ml-2 text-xs text-white/50">
                        {sk.status === "locked" ? "locked" : `${sk.learningPct}% learned`}
                      </span>
                    )}
                  </span>
                  {!m.done && (
                    <Link href={href} className="shrink-0 text-xs font-bold text-sun hover:underline">
                      Go →
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="rounded-2xl border border-ember/60 bg-card p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-ember">This week</p>
          <p className="mt-1 text-xs text-white/60">Sized for {user.weeklyHours ?? "a few hours"} per week.</p>
          <ul className="mt-3 space-y-2">
            {weekly.slice(0, n).map((w) => (
              <li key={w.label}>
                <Link href={w.href} className="block rounded-xl bg-card-2 px-4 py-3 text-sm font-semibold hover:bg-white/10">
                  {w.label} →
                </Link>
              </li>
            ))}
            {weekly.length === 0 && <li className="text-sm text-white/60">You&apos;re all caught up.</li>}
          </ul>
          <Link href="/lab" className={`${btn.ghost} mt-4 w-full`}>
            Open skill map
          </Link>
        </aside>
      </div>
    </AppShell>
  );
}
