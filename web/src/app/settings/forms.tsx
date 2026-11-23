"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/app/actions/settings";

const field =
  "mt-1.5 w-full rounded-lg border border-white/15 bg-card-2 px-3.5 py-2.5 text-sm text-white outline-none focus:ring-2 focus:ring-sun";
const education = ["SMA/SMK", "University (year 1)", "University (year 2)", "University (year 3)", "University (year 4)", "Graduated", "Working"];
const hours = ["1–2 hours", "3–5 hours", "6–10 hours", "10+ hours"];

export function ProfileForm({
  user,
}: {
  user: { name: string; email: string; educationLevel: string | null; weeklyHours: string | null; locale: string };
}) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="space-y-4 rounded-2xl border border-white/10 bg-card p-5">
      <h2 className="font-bold">Profile</h2>
      <label className="block text-sm font-semibold">
        Name
        <input name="name" defaultValue={user.name} className={field} />
      </label>
      <label className="block text-sm font-semibold">
        Email
        <input value={user.email} disabled className={`${field} opacity-60`} />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-semibold">
          Education
          <select name="educationLevel" defaultValue={user.educationLevel ?? ""} className={field}>
            <option value="">—</option>
            {education.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Weekly time
          <select name="weeklyHours" defaultValue={user.weeklyHours ?? ""} className={field}>
            <option value="">—</option>
            {hours.map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Language
          <select name="locale" defaultValue={user.locale} className={field}>
            <option value="en">English</option>
            <option value="id">Bahasa Indonesia (soon)</option>
          </select>
        </label>
      </div>
      {state?.error && <p className="text-sm text-sun">{state.error}</p>}
      {state?.ok && <p className="text-sm text-status-completed">{state.ok}</p>}
      <button disabled={pending} className="rounded-full bg-sun px-5 py-2.5 text-sm font-bold text-ink disabled:opacity-60">
        Save
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="space-y-4 rounded-2xl border border-white/10 bg-card p-5">
      <h2 className="font-bold">Password</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Current password
          <input name="current" type="password" className={field} />
        </label>
        <label className="block text-sm font-semibold">
          New password
          <input name="next" type="password" minLength={8} className={field} />
        </label>
      </div>
      {state?.error && <p className="text-sm text-sun">{state.error}</p>}
      {state?.ok && <p className="text-sm text-status-completed">{state.ok}</p>}
      <button disabled={pending} className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold disabled:opacity-60">
        Change password
      </button>
    </form>
  );
}
