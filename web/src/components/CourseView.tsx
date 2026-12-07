import Link from "next/link";
import { db } from "@/lib/db";
import type { CareerState, SkillState } from "@/lib/progress";
import { Bar } from "./ui";

// Course library: study material only (D14). Nothing here marks a skill as proven, so no
// Skill Lab status appears. Each lesson shows the skills it helps with, as tags (D20).

export async function CourseView({
  state,
  userId,
  selected,
}: {
  state: CareerState;
  userId: string;
  selected: SkillState | null;
}) {
  const total = state.skills.reduce((n, s) => n + s.totalLessons, 0);
  const done = state.skills.reduce((n, s) => n + s.doneLessons, 0);
  const overall = total ? Math.round((done / total) * 100) : 0;
  // Study suggestions follow the Skill Lab path: skills you still need to prove.
  const recommended = state.path
    .filter((p) => p.kind !== "verify")
    .map((p) => p.skill)
    .filter((s) => s.learningPct < 100)
    .slice(0, 3);

  const modules = selected
    ? await db.module.findMany({
        where: { skillId: selected.id },
        orderBy: { order: "asc" },
        include: { lessons: { orderBy: { order: "asc" }, include: { progress: { where: { userId } } } } },
      })
    : [];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{state.careerTitle} Course</h1>
          <p className="mt-1 text-sm text-white/65">
            Study material for the skills you want to prove. Lessons are in Bahasa Indonesia. Your progress here does not
            change your Skill Lab status.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <Bar pct={overall} color="bg-status-completed" label={`${done} of ${total} lessons completed`} />
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-[240px_1fr]">
        <aside className="rounded-2xl border border-white/10 bg-card p-3">
          {recommended.length > 0 && (
            <>
              <p className="px-2 pt-1 text-xs font-bold uppercase tracking-widest text-sun">Suggested to study</p>
              <ul className="mb-3 mt-1">
                {recommended.map((s) => (
                  <li key={s.slug}>
                    <SideLink s={s} active={selected?.slug === s.slug} />
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="px-2 pt-1 text-xs font-bold uppercase tracking-widest text-white/50">All materials</p>
          <ul className="mt-1">
            {state.skills.map((s) => (
              <li key={s.slug}>
                <SideLink s={s} active={selected?.slug === s.slug} />
              </li>
            ))}
          </ul>
        </aside>

        <section>
          {!selected ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {state.skills.map((s) => (
                <Link key={s.slug} href={`/course/${s.slug}`} className="rounded-2xl border border-white/10 bg-card p-5 hover:border-sun/60">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">{s.title}</p>
                    {recommended.some((r) => r.slug === s.slug) && (
                      <span className="rounded-full bg-sun/15 px-2 py-0.5 text-xs font-bold text-sun">Suggested</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-white/60">
                    {s.totalLessons} lessons · {s.doneLessons} done
                  </p>
                  <div className="mt-3">
                    <Bar pct={s.learningPct} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold">{selected.title} Learning Path</h2>
              {selected.prereqs.length > 0 && (
                <p className="mt-2 text-sm text-white/65">
                  Builds on: {selected.prereqs.map((p) => state.bySlug[p]?.title).join(", ")}.
                </p>
              )}
              {modules.map((m) => {
                const mDone = m.lessons.filter((l) => l.progress[0]?.state === "done").length;
                return (
                  <div key={m.id} className="mt-5 rounded-2xl border border-white/10 bg-card p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-bold">{m.title}</p>
                      <span className="text-xs text-white/60">
                        {mDone} of {m.lessons.length} completed
                      </span>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {m.lessons.map((l) => {
                        const st = l.progress[0]?.state;
                        const label = st === "done" ? "Review" : st === "started" ? "Continue" : "Start";
                        return (
                          <div key={l.id} className="flex flex-col rounded-xl bg-card-2 p-4">
                            <div className="flex items-center justify-between text-xs">
                              <span className="rounded-full bg-white/10 px-2 py-0.5 font-bold capitalize">{l.type}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 font-bold ${
                                  st === "done"
                                    ? "bg-status-completed/20 text-status-completed"
                                    : st === "started"
                                      ? "bg-ember/25 text-ember"
                                      : "bg-white/10 text-white/60"
                                }`}
                              >
                                {st === "done" ? "Done" : st === "started" ? "In progress" : "Not started"}
                              </span>
                            </div>
                            <p className="mt-3 flex-1 font-bold">{l.title}</p>
                            <p className="mt-1 text-xs text-white/55">⏱ {l.minutes} min</p>
                            <SkillTags slugs={[selected.slug, ...l.alsoHelps]} state={state} />
                            <Link
                              href={`/course/lesson/${l.id}`}
                              className={`mt-3 rounded-full py-1.5 text-center text-sm font-bold ${
                                st === "done" ? "bg-white/10 text-white hover:bg-white/20" : "bg-sun text-ink hover:bg-sun-dark"
                              }`}
                            >
                              {label}
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/lab/skill/${selected.slug}`} className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold hover:bg-white/10">
                  Ready? Prove {selected.title} in Skill Lab
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function SideLink({ s, active }: { s: SkillState; active: boolean }) {
  return (
    <Link
      href={`/course/${s.slug}`}
      className={`flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm ${
        active ? "bg-ember font-bold text-white" : "text-white/80 hover:bg-white/10"
      }`}
    >
      <span className="truncate">{s.title}</span>
      <span className="text-xs opacity-75">{s.learningPct}%</span>
    </Link>
  );
}

export function SkillTags({ slugs, state }: { slugs: string[]; state: CareerState }) {
  const unique = [...new Set(slugs)].filter((sl) => state.bySlug[sl]);
  return (
    <p className="mt-2 flex flex-wrap gap-1" aria-label="Helps with">
      {unique.map((sl) => (
        <span key={sl} className="rounded-full bg-status-available/15 px-2 py-0.5 text-[11px] font-bold text-status-available">
          # {state.bySlug[sl].title}
        </span>
      ))}
    </p>
  );
}
