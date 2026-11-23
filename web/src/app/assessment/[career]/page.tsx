import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Logo } from "@/components/Logo";
import { assessmentSkills, skills } from "@/content/data-analyst";

// Initial Career Assessment intro (APP_SPEC §5.6 step 3; Figma Redesign copy). Light theme as in Figma.

export default async function AssessmentIntro({ params }: { params: Promise<{ career: string }> }) {
  const user = await requireUser();
  const { career: slug } = await params;
  const career = await db.career.findUnique({ where: { slug } });
  if (!career || career.status !== "available") notFound();
  const previous = await db.assessmentResult.findFirst({
    where: { userId: user.id, assessment: { careerId: career.id } },
    orderBy: { createdAt: "desc" },
  });
  const names = assessmentSkills.map((s) => skills.find((k) => k.slug === s)?.title.replace(" Analysis", "") ?? s);

  return (
    <div className="min-h-dvh bg-lavender">
      <header className="bg-indigo">
        <div className="mx-auto flex max-w-6xl px-4 py-4 sm:px-6">
          <Logo />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex rounded-full bg-sun px-3 py-1 text-xs font-bold text-ink">{career.title}</span>
          <h1 className="mt-4 text-3xl font-extrabold text-indigo">Initial Career Assessment</h1>
          <p className="mt-3 text-muted">
            Find your starting point for the {career.title} path. This short assessment estimates your current skills so
            Journee can suggest what to learn and practice next—not judge whether you can succeed.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-[180px_1fr]">
            <div className="rounded-xl border border-indigo/15 p-4">
              <p className="text-xs text-muted">Estimated time</p>
              <p className="mt-1 font-bold text-indigo">About 10–15 minutes</p>
            </div>
            <div className="rounded-xl border border-indigo/15 p-4">
              <p className="text-sm font-bold text-indigo">Skills being evaluated</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {names.map((n) => (
                  <span key={n} className="rounded-full border border-indigo/20 px-3 py-1 text-xs text-indigo">
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-indigo/15 bg-lavender/50 p-4">
            <p className="font-bold text-indigo">Assessment format</p>
            <p className="mt-1 text-sm text-muted">
              18 short questions, 3 per skill. For each answer, tell us how sure you are. You do not need to know every
              skill already—your answers help identify strengths and areas to practice. Questions are in Bahasa Indonesia.
            </p>
          </div>

          {previous && (
            <p className="mt-4 rounded-xl bg-sun/20 p-3 text-sm text-ink">
              You took this on {previous.createdAt.toLocaleDateString("en-GB")}. Taking it again replaces your starting
              estimate.{" "}
              <Link href={`/assessment/${slug}/result`} className="font-bold underline">
                See last result
              </Link>
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={`/assessment/${slug}/run`} className="rounded-full bg-sun px-6 py-3 text-center font-bold text-ink hover:bg-sun-dark">
              Start Assessment
            </Link>
            <Link href="/lab" className="rounded-full border border-indigo/40 px-6 py-3 text-center font-bold text-indigo hover:bg-lavender">
              Skip for Now
            </Link>
            <p className="text-xs text-muted sm:ml-2">
              Skip to explore your path without a starting-level estimate. You can take the assessment later.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
