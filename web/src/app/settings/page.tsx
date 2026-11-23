import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { deleteAccount } from "@/app/actions/settings";
import { PasswordForm, ProfileForm } from "./forms";

// Settings (APP_SPEC §5.18).
export const metadata = { title: "Settings — Journee" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const { error } = await searchParams;
  const active = await db.userCareer.findFirst({ where: { userId: user.id, state: "active" }, include: { career: true } });

  return (
    <AppShell user={user} active="none" careerTitle={active?.career.title}>
      <div className="mx-auto max-w-2xl space-y-5">
        <h1 className="text-2xl font-extrabold">Settings</h1>
        <ProfileForm user={{ name: user.name, email: user.email, educationLevel: user.educationLevel, weeklyHours: user.weeklyHours, locale: user.locale }} />
        <PasswordForm />

        <section className="rounded-2xl border border-white/10 bg-card p-5">
          <h2 className="font-bold">Assessment</h2>
          <p className="mt-1 text-sm text-white/70">Retake the initial assessment to refresh your starting estimate.</p>
          {active && (
            <Link href={`/assessment/${active.career.slug}`} className="mt-3 inline-flex rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold hover:bg-white/10">
              Retake initial assessment
            </Link>
          )}
        </section>

        <section className="rounded-2xl border border-white/10 bg-card p-5">
          <h2 className="font-bold">Reminders</h2>
          <label className="mt-2 flex items-center gap-2 text-sm text-white/70">
            <input type="checkbox" disabled className="accent-[#f2c14e]" /> Email reminders (off by default; coming soon)
          </label>
        </section>

        <section className="rounded-2xl border border-red-400/40 bg-card p-5">
          <h2 className="font-bold text-red-300">Delete account</h2>
          <p className="mt-1 text-sm text-white/70">
            This permanently deletes your account, progress, test results and evidence. It can&apos;t be undone.
          </p>
          <form action={deleteAccount} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              name="confirm"
              placeholder='Type "DELETE" to confirm'
              aria-label="Type DELETE to confirm"
              className="flex-1 rounded-lg border border-white/15 bg-card-2 px-3.5 py-2.5 text-sm outline-none"
            />
            <button className="rounded-full bg-red-500/80 px-5 py-2.5 text-sm font-bold hover:bg-red-500">Delete account</button>
          </form>
          {error === "confirm" && <p className="mt-2 text-sm text-sun">Type DELETE exactly to confirm.</p>}
        </section>
      </div>
    </AppShell>
  );
}
