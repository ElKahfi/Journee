import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { PageTitle, btn, card } from "@/components/ui";
import { confirmCv, deleteCv } from "@/app/actions/cv";
import type { CvItem } from "@/ai/cv";

// CV review (D18): the user checks every extracted item before it becomes an On paper claim.

const select =
  "w-full rounded-lg border border-white/15 bg-card-2 px-2.5 py-1.5 text-xs text-white outline-none focus:ring-2 focus:ring-sun";

export default async function CvReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, state } = await requireLearner();
  const cv = await db.cvUpload.findFirst({ where: { id, userId: user.id } });
  if (!cv) notFound();
  const items = (cv.extracted ?? []) as (CvItem & { kept?: boolean })[];
  const confirmed = cv.status === "confirmed";

  return (
    <AppShell user={user} active="profile" careerTitle={state.careerTitle}>
      <div className="mx-auto max-w-3xl">
        <Link href="/profile/cv" className="text-sm text-white/60 hover:text-white">
          ← CV uploads
        </Link>
        <PageTitle
          eyebrow={cv.fileName}
          title={confirmed ? "Saved from your CV" : "Check what we found"}
          sub={
            confirmed
              ? "These items are On paper. Take a Skill Lab test to turn any of them into Verified."
              : "Untick anything that is wrong, and fix the skill it belongs to. Kept items become On paper claims. Nothing here counts as proof."
          }
        />

        {cv.status === "failed" ? (
          <div className={card}>
            <p className="font-bold text-sun">We could not read this CV.</p>
            <p className="mt-1 text-sm text-white/70">{cv.error}</p>
            <Link href="/profile/cv" className={`${btn.primary} mt-4`}>
              Try again
            </Link>
          </div>
        ) : (
          <form action={confirmCv} className={card}>
            <input type="hidden" name="cvId" value={cv.id} />
            <p className="text-xs text-white/50">Read by: {cv.provider ?? "unknown"}</p>
            {items.length === 0 && <p className="mt-3 text-sm text-white/70">No skills found. You can still add one below.</p>}
            <ul className="mt-3 space-y-3">
              {items.map((it, i) => (
                <li key={i} className="grid gap-2 rounded-xl bg-card-2 p-3 text-sm sm:grid-cols-[auto_1fr_200px] sm:items-start">
                  <input
                    type="checkbox"
                    name={`keep-${i}`}
                    defaultChecked={confirmed ? Boolean(it.kept) : Boolean(it.skillSlug)}
                    disabled={confirmed}
                    aria-label={`Keep ${it.text}`}
                    className="mt-1 size-4 accent-[#f2c14e]"
                  />
                  <div>
                    <p className="font-semibold">
                      <span className="mr-2 rounded-full bg-white/10 px-2 py-0.5 text-[11px] capitalize">{it.kind}</span>
                      {it.text}
                    </p>
                    {it.quote && <p className="mt-1 text-xs text-white/55">“{it.quote}”</p>}
                  </div>
                  <select name={`skill-${i}`} defaultValue={it.skillSlug ?? ""} disabled={confirmed} className={select} aria-label="Journee skill">
                    <option value="">Not a Journee skill</option>
                    {state.skills.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>

            {!confirmed && (
              <>
                <div className="mt-5 grid gap-2 sm:grid-cols-[200px_1fr]">
                  <select name="extraSkill" defaultValue="" className={select} aria-label="Add a skill the CV shows">
                    <option value="">Add a missing skill…</option>
                    {state.skills.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <input name="extraNote" placeholder="Where in your CV? (optional)" className={select} />
                </div>
                <button className={`${btn.primary} mt-5 w-full`}>Save as On paper</button>
              </>
            )}
          </form>
        )}

        <form action={deleteCv} className="mt-4 text-right">
          <input type="hidden" name="cvId" value={cv.id} />
          <button className="text-xs font-bold text-white/55 hover:text-red-300">
            Delete this CV, its extracted data, and the claims that came from it
          </button>
        </form>
      </div>
    </AppShell>
  );
}
