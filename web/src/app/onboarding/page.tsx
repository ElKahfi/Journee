import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveOnboarding } from "@/app/actions/onboarding";
import { Logo } from "@/components/Logo";

// Onboarding steps 1–2 (APP_SPEC §5.6). Step 3 is the assessment intro.

const education = ["SMA/SMK", "University (year 1)", "University (year 2)", "University (year 3)", "University (year 4)", "Graduated", "Working"];
const hours = ["1–2 hours", "3–5 hours", "6–10 hours", "10+ hours"];

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ career?: string }> }) {
  const user = await requireUser();
  const { career: slug = "data-analyst" } = await searchParams;
  const career = await db.career.findUnique({ where: { slug }, include: { roleLevels: { orderBy: { order: "asc" } } } });
  if (!career) notFound();

  const select =
    "w-full rounded-lg border border-white/15 bg-card-2 px-3.5 py-2.5 text-sm text-white outline-none focus:ring-2 focus:ring-sun";

  return (
    <div className="min-h-dvh bg-navy text-white">
      <header className="bg-indigo">
        <div className="mx-auto flex max-w-6xl px-4 py-4 sm:px-6">
          <Logo />
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 py-10">
        <Steps current={1} />
        <h1 className="mt-6 text-2xl font-extrabold">Welcome, {user.name.split(" ")[0]}!</h1>
        <p className="mt-1 text-white/70">Two quick questions so Journee can size your plan.</p>

        <form action={saveOnboarding} className="mt-8 space-y-6">
          <input type="hidden" name="career" value={career.slug} />
          <section className="rounded-2xl border border-white/10 bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-sun">Step 1 · Your career</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-lg font-bold">You chose {career.title}</p>
              <Link href="/careers" className="text-sm font-bold text-sun hover:underline">
                Change
              </Link>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-white/10 bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-sun">Step 2 · About you</p>
            <label className="block text-sm font-semibold">
              Education level
              <select name="educationLevel" defaultValue={user.educationLevel ?? ""} required className={`mt-1.5 ${select}`}>
                <option value="" disabled>
                  Choose one
                </option>
                {education.map((e) => (
                  <option key={e}>{e}</option>
                ))}
              </select>
            </label>
            {career.roleLevels.length > 0 && (
              <fieldset>
                <legend className="text-sm font-semibold">Which level of job are you aiming for?</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {career.roleLevels.map((l, i) => (
                    <label
                      key={l.id}
                      className="cursor-pointer rounded-lg border border-white/15 px-3 py-2 text-sm has-[:checked]:border-sun has-[:checked]:bg-sun/15"
                    >
                      <input type="radio" name="roleLevelId" value={l.id} defaultChecked={i === 0} className="sr-only" />
                      <span className="block font-bold">{l.title}</span>
                      <span className="block text-xs text-white/60">{l.summary}</span>
                    </label>
                  ))}
                </div>
                <p className="mt-1 text-xs text-white/50">Indonesia only for now. You can change it later in your profile.</p>
              </fieldset>
            )}
            <fieldset>
              <legend className="text-sm font-semibold">Time you can spend each week</legend>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {hours.map((h, i) => (
                  <label
                    key={h}
                    className="cursor-pointer rounded-lg border border-white/15 px-3 py-2 text-center text-sm has-[:checked]:border-sun has-[:checked]:bg-sun/15"
                  >
                    <input
                      type="radio"
                      name="weeklyHours"
                      value={h}
                      defaultChecked={user.weeklyHours ? user.weeklyHours === h : i === 1}
                      className="sr-only"
                    />
                    {h}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <button className="w-full rounded-full bg-sun py-3 font-bold text-ink hover:bg-sun-dark">Continue</button>
        </form>
      </main>
    </div>
  );
}

export function Steps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Step ${current} of 3`}>
      {[1, 2, 3].map((n) => (
        <span key={n} className={`h-2 rounded-full ${n <= current ? "w-10 bg-sun" : "w-6 bg-white/20"}`} />
      ))}
      <span className="ml-2 text-xs text-white/60">Step {current} of 3</span>
    </div>
  );
}
