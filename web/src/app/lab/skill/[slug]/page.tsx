import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { ImportanceChip, LevelChip, Ring, STATUS_COLOR, StatusChip, btn, card } from "@/components/ui";
import { CLAIM_SOURCE_LABEL, STATUS_HINT, TEST_TYPE_LABEL, TIER_LABEL } from "@/lib/labels";
import { claimSkill, removeClaim } from "@/app/actions/claims";
import type { DemandSource } from "@/content/market";

// Skill detail in Skill Lab: proof only (D14). No lessons here; a link points to the Course.
// Open to everyone at any time (D15).

export default async function SkillDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { user, state } = await requireLearner();
  const s = state.bySlug[slug];
  if (!s) notFound();
  const level = state.readiness.roleLevel;

  const [attempts, requirement] = await Promise.all([
    s.test
      ? db.attempt.findMany({
          where: { userId: user.id, testId: s.test.id, finishedAt: { not: null } },
          orderBy: { finishedAt: "desc" },
          take: 5,
        })
      : Promise.resolve([]),
    level ? db.skillRequirement.findUnique({ where: { roleLevelId_skillId: { roleLevelId: level.id, skillId: s.id } } }) : null,
  ]);
  const sources = (requirement?.sources ?? []) as DemandSource[];

  const t = s.test;
  const isProject = t?.type === "project";
  const cooldown = s.cooldownUntil
    ? `Retake available at ${s.cooldownUntil.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}.`
    : null;
  const hasSelfClaim = s.claims.some((c) => c.source === "self");

  return (
    <AppShell user={user} active="lab" careerTitle={state.careerTitle}>
      <Link href="/lab" className="text-sm text-white/60 hover:text-white">
        ← Skill Lab
      </Link>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Ring
          pct={s.status === "verified" ? 100 : (s.bestScore ?? 0)}
          size={96}
          color={STATUS_COLOR[s.status]}
          label={s.status === "verified" ? "✓" : s.bestScore !== null ? `${s.bestScore}%` : "—"}
          sub="best score"
        />
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-sun">{TIER_LABEL[s.tier]} skill</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{s.title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusChip status={s.status} />
            <ImportanceChip importance={s.importance} basis={s.basis} />
            <LevelChip level={s.level} />
            {s.verifiedBy && (
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-white/80">Verified by {s.verifiedBy}</span>
            )}
          </div>
          <p className="mt-2 text-sm text-white/65">{STATUS_HINT[s.status]}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className={card}>
            <h2 className="font-bold">Why this skill matters</h2>
            <p className="mt-2 text-sm text-white/75">{s.why}</p>
            {level && (
              <div className="mt-4 rounded-xl bg-card-2 p-4 text-sm">
                <p className="font-semibold">
                  For {level.title.toLowerCase()} {state.careerTitle} roles (Indonesia):{" "}
                  {s.importance === "required" ? "required" : s.importance === "plus" ? "a plus" : "not listed"}
                </p>
                <p className="mt-1 text-xs text-white/60">
                  {s.basis === "market"
                    ? "Seen in job postings:"
                    : s.basis === "assumption"
                      ? "This is a Journee assumption. We have no job-posting data for it yet."
                      : ""}
                </p>
                {sources.length > 0 && (
                  <ul className="mt-1 space-y-1 text-xs">
                    {sources.map((src) => (
                      <li key={src.url}>
                        <a href={src.url} target="_blank" rel="noreferrer" className="font-bold text-sun hover:underline">
                          {src.title} ↗
                        </a>{" "}
                        <span className="text-white/50">· read {src.retrievedAt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-semibold text-white/70">Builds on</p>
                {s.prereqs.length === 0 && <p className="mt-1 text-white/60">Nothing. A good place to start.</p>}
                <ul className="mt-1 space-y-1">
                  {s.prereqs.map((p) => (
                    <li key={p}>
                      <Link href={`/lab/skill/${p}`} className="hover:underline">
                        {state.bySlug[p]?.title} · <span className="text-white/55">{state.bySlug[p] && <StatusChip status={state.bySlug[p].status} />}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-white/70">Leads to</p>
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
            <p className="mt-3 text-xs text-white/50">You can test this skill now, whatever it builds on.</p>
          </section>

          <section className={card}>
            <h2 className="font-bold">On paper</h2>
            <p className="mt-1 text-sm text-white/70">
              A claim shows what you say you can do. It counts toward your On paper figure, not toward Verified.
            </p>
            {s.claims.length > 0 && (
              <ul className="mt-3 space-y-2 text-sm">
                {s.claims.map((c) => (
                  <li key={c.source} className="flex items-start justify-between gap-3 rounded-xl bg-card-2 px-4 py-3">
                    <span>
                      From {CLAIM_SOURCE_LABEL[c.source]}
                      {c.note && <span className="block text-xs text-white/60">“{c.note}”</span>}
                    </span>
                    <form action={removeClaim}>
                      <input type="hidden" name="skill" value={s.slug} />
                      <input type="hidden" name="source" value={c.source} />
                      <button className="text-xs font-bold text-white/60 hover:text-white">Remove</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            {!hasSelfClaim && s.status !== "verified" && (
              <form action={claimSkill} className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input type="hidden" name="skill" value={s.slug} />
                <input
                  name="note"
                  placeholder="Where did you use it? (optional)"
                  aria-label="Where did you use this skill"
                  className="flex-1 rounded-lg border border-white/15 bg-card-2 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sun"
                />
                <button className={btn.ghost}>I can do this</button>
              </form>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className={card}>
            <h2 className="font-bold">Prove it</h2>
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
                      This skill is proved with your own work. Submit a project link and a reviewer checks it.
                    </p>
                    <Link href={`/profile/evidence/new?skill=${s.slug}`} className={`${btn.primary} mt-3 w-full`}>
                      Submit project
                    </Link>
                  </>
                ) : s.status === "verified" ? (
                  <Link href={`/lab/test/${t.id}`} className={`${btn.ghost} mt-3 w-full`}>
                    Practice again
                  </Link>
                ) : cooldown ? (
                  <p className="mt-3 text-xs font-bold text-sun">{cooldown}</p>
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
              <h2 className="font-bold">Or prove it with evidence</h2>
              <p className="mt-1 text-sm text-white/70">A project, assignment, certificate, or work experience. A reviewer checks it.</p>
              <Link href={`/profile/evidence/new?skill=${s.slug}`} className={`${btn.ghost} mt-3 w-full`}>
                Add evidence
              </Link>
            </section>
          )}

          <section className={card}>
            <h2 className="font-bold">Need to study first?</h2>
            <p className="mt-1 text-sm text-white/70">
              The Course has {s.totalLessons} lessons for this skill. Studying does not change your status here.
            </p>
            <Link href={`/course/${s.slug}`} className={`${btn.ghost} mt-3 w-full`}>
              Open in Course
            </Link>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
