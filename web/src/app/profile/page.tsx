import Link from "next/link";
import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { Bar, LevelChip, Ring, StatusChip, btn, card } from "@/components/ui";
import { ReadinessExplainer } from "@/components/ReadinessExplainer";

// Profile (APP_SPEC §5.16): proof, not just course progress.
export const metadata = { title: "Profile — Journee" };

const EVIDENCE_STATUS: Record<string, string> = {
  pending: "bg-white/10 text-white/70",
  accepted: "bg-status-completed/20 text-status-completed",
  returned: "bg-sun/20 text-sun",
};

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ submitted?: string }> }) {
  const { user, state } = await requireLearner();
  const { submitted } = await searchParams;
  const [evidence, attempts, careers] = await Promise.all([
    db.evidence.findMany({
      where: { userId: user.id },
      include: { skills: { include: { skill: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.attempt.findMany({
      where: { userId: user.id, finishedAt: { not: null } },
      include: { test: { include: { skill: true } } },
      orderBy: { finishedAt: "desc" },
      take: 8,
    }),
    db.userCareer.findMany({ where: { userId: user.id }, include: { career: true } }),
  ]);
  const badges = state.skills.filter((s) => s.status === "completed");
  const r = state.readiness;
  const tip =
    r.ability <= r.evidence
      ? "Verify another skill with a test to raise your Ability score the most."
      : "Add a project as evidence to raise your Evidence score.";
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <AppShell user={user} active="profile" careerTitle={state.careerTitle}>
      {submitted && (
        <p className="mb-4 rounded-xl bg-status-completed/15 p-3 text-sm text-status-completed">
          Evidence submitted. A reviewer will check it, usually within 3 working days.
        </p>
      )}

      <section className="rounded-2xl bg-indigo p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid size-24 shrink-0 place-items-center rounded-2xl border-2 border-sun bg-card-2 text-3xl font-extrabold">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold">{user.name}</h1>
            <p className="text-sm text-white/75">
              {user.educationLevel ?? "Education not set"} · {state.careerTitle}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {badges.length === 0 && <span className="text-xs text-white/60">No skill badges yet. Pass a skill test to earn one.</span>}
              {badges.map((b) => (
                <span key={b.slug} className="rounded-full border border-sun/60 bg-sun/15 px-3 py-1 text-xs font-bold text-sun">
                  ✓ {b.title}
                </span>
              ))}
            </div>
          </div>
          <Link href="/settings" className={btn.accent}>
            Edit Profile
          </Link>
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[300px_1fr]">
        <div className="space-y-5">
          <section className={`${card} text-center`}>
            <h2 className="font-bold">Readiness</h2>
            <div className="mt-3">
              <Ring pct={r.total} size={100} sub="guidance score" />
            </div>
            <div className="mt-4 space-y-3 text-left">
              <Bar pct={r.knowledge} label="Knowledge" color="bg-status-available" />
              <Bar pct={r.ability} label="Ability" color="bg-sun" />
              <Bar pct={r.evidence} label="Evidence" color="bg-status-completed" />
            </div>
            <p className="mt-3 text-left text-xs text-white/65">{tip}</p>
            <ReadinessExplainer r={r} />
          </section>

          <section className={card}>
            <h2 className="font-bold">Careers</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {careers.map((c) => (
                <li key={c.careerId} className={`flex justify-between ${c.state === "paused" ? "text-white/45" : ""}`}>
                  <span>{c.career.title}</span>
                  <span className="text-xs">{c.state === "active" ? `Primary · ${r.total}%` : "Paused"}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-5">
          <section className={card}>
            <h2 className="font-bold">Skills</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-white/50">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Skill</th>
                    <th className="py-2 pr-3 font-semibold">Level</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 font-semibold">Learned</th>
                  </tr>
                </thead>
                <tbody>
                  {state.skills.map((s) => (
                    <tr key={s.slug} className="border-t border-white/5">
                      <td className="py-2 pr-3">
                        <Link href={`/lab/skill/${s.slug}`} className="hover:underline">
                          {s.title}
                        </Link>
                      </td>
                      <td className="py-2 pr-3"><LevelChip level={s.level} /></td>
                      <td className="py-2 pr-3"><StatusChip status={s.status} /></td>
                      <td className="py-2 text-white/70">{s.learningPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={card}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold">Evidence</h2>
              <Link href="/profile/evidence/new" className={btn.primary}>
                Add evidence
              </Link>
            </div>
            {evidence.length === 0 && <p className="mt-3 text-sm text-white/60">Nothing yet. Projects, certificates, and experience go here.</p>}
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {evidence.map((e) => (
                <li key={e.id} className="rounded-xl bg-card-2 p-4 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold">{e.title}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold capitalize ${EVIDENCE_STATUS[e.status]}`}>
                      {e.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs capitalize text-white/55">{e.type}</p>
                  <p className="mt-2 line-clamp-3 text-white/75">{e.description}</p>
                  <p className="mt-2 text-xs text-white/55">Proves: {e.skills.map((s) => s.skill.title).join(", ")}</p>
                  {e.feedback && <p className="mt-2 rounded-lg bg-black/20 p-2 text-xs text-white/80">Reviewer: {e.feedback}</p>}
                  {e.url && (
                    <a href={e.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-bold text-sun hover:underline">
                      Open link ↗
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className={card}>
            <h2 className="font-bold">Test history</h2>
            {attempts.length === 0 && <p className="mt-3 text-sm text-white/60">No tests taken yet.</p>}
            <ul className="mt-3 divide-y divide-white/5 text-sm">
              {attempts.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2">
                  <Link href={`/lab/test/${a.testId}/result?attempt=${a.id}`} className="hover:underline">
                    {a.test.title} <span className="text-white/50">· {a.test.skill.title}</span>
                  </Link>
                  <span className={a.passed ? "text-status-completed" : "text-sun"}>
                    {a.score}% · {a.finishedAt?.toLocaleDateString("en-GB")}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
