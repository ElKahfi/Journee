import { requireReviewer } from "@/lib/auth";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { acceptEvidence, returnEvidence } from "@/app/actions/evidence";

// Reviewer queue (APP_SPEC §5.19). Oldest first.
export const metadata = { title: "Review queue — Journee" };

export default async function ReviewPage() {
  const reviewer = await requireReviewer();
  const [pending, recent] = await Promise.all([
    db.evidence.findMany({
      where: { status: "pending" },
      include: { user: true, skills: { include: { skill: true } } },
      orderBy: { createdAt: "asc" },
    }),
    db.evidence.findMany({
      where: { status: { not: "pending" }, reviewerId: reviewer.id },
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <AppShell user={reviewer} active="none">
      <h1 className="text-2xl font-extrabold">Review queue</h1>
      <p className="mt-1 text-sm text-white/70">
        {pending.length} pending · target: review within 3 working days. Accepting evidence verifies the linked skills.
      </p>

      <div className="mt-6 space-y-4">
        {pending.length === 0 && <p className="rounded-2xl bg-card p-5 text-white/60">Nothing to review. 🎉</p>}
        {pending.map((e) => (
          <article key={e.id} className="rounded-2xl border border-white/10 bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-lg font-bold">{e.title}</p>
                <p className="text-xs capitalize text-white/55">
                  {e.type} · by {e.user.name} · submitted {e.createdAt.toLocaleDateString("en-GB")}
                </p>
              </div>
              {e.url && (
                <a href={e.url} target="_blank" rel="noreferrer" className="text-sm font-bold text-sun hover:underline">
                  Open submission ↗
                </a>
              )}
            </div>
            <p className="mt-3 text-sm text-white/80">{e.description}</p>
            {e.org && (
              <p className="mt-2 text-xs text-white/60">
                {e.role} at {e.org}
              </p>
            )}
            <p className="mt-2 text-xs text-white/60">Claims to prove: {e.skills.map((s) => s.skill.title).join(", ")}</p>
            <form action={acceptEvidence} className="mt-4 space-y-3">
              <input type="hidden" name="id" value={e.id} />
              <textarea
                name="feedback"
                rows={2}
                placeholder="Feedback for the learner (required when returning)"
                className="w-full rounded-lg border border-white/15 bg-card-2 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sun"
              />
              <div className="flex gap-2">
                <button className="rounded-full bg-status-completed px-5 py-2 text-sm font-bold text-ink">
                  Accept
                </button>
                <button formAction={returnEvidence} className="rounded-full border border-white/25 px-5 py-2 text-sm font-bold">
                  Return with feedback
                </button>
              </div>
            </form>
          </article>
        ))}
      </div>

      {recent.length > 0 && (
        <section className="mt-8">
          <h2 className="font-bold">Recently reviewed by you</h2>
          <ul className="mt-2 space-y-1 text-sm text-white/70">
            {recent.map((e) => (
              <li key={e.id}>
                {e.title} · {e.user.name} · <span className="capitalize">{e.status}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AppShell>
  );
}
