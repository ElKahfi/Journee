"use client";

import { useActionState, useState } from "react";
import { createEvidence } from "@/app/actions/evidence";

const types = [
  ["project", "Project"],
  ["certificate", "Certificate"],
  ["link", "Portfolio link"],
  ["assignment", "School assignment"],
  ["experience", "Experience"],
] as const;

const field =
  "mt-1.5 w-full rounded-lg border border-white/15 bg-card-2 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:ring-2 focus:ring-sun";

export function EvidenceForm({
  skills,
  presetSkillId,
  presetType,
}: {
  skills: { id: string; title: string }[];
  presetSkillId: string | null;
  presetType: string | null;
}) {
  const [state, action, pending] = useActionState(createEvidence, undefined);
  const [type, setType] = useState<string>(presetType ?? "project");

  return (
    <form action={action} className="mt-6 space-y-5 rounded-2xl border border-white/10 bg-card p-5">
      <fieldset>
        <legend className="text-sm font-semibold">Type</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {types.map(([v, label]) => (
            <label key={v} className="cursor-pointer rounded-full border border-white/20 px-3.5 py-1.5 text-sm has-[:checked]:border-sun has-[:checked]:bg-sun has-[:checked]:font-bold has-[:checked]:text-ink">
              <input type="radio" name="type" value={v} checked={type === v} onChange={() => setType(v)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-semibold">
        Title
        <input name="title" required placeholder="e.g. Coffee shop sales dashboard" className={field} />
      </label>
      <label className="block text-sm font-semibold">
        What you did
        <textarea
          name="description"
          required
          rows={4}
          placeholder="The question, the data, the tools you used, and what you found."
          className={field}
        />
      </label>
      <label className="block text-sm font-semibold">
        Link {type === "experience" && <span className="font-normal text-white/50">(optional)</span>}
        <input name="url" type="url" placeholder="https://github.com/… or Google Drive / Looker Studio link" className={field} />
        <span className="mt-1 block text-xs font-normal text-white/50">File upload comes later; for now share a link.</span>
      </label>

      {type === "experience" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Organisation
            <input name="org" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Role
            <input name="role" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Start
            <input name="startDate" type="date" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            End
            <input name="endDate" type="date" className={field} />
          </label>
        </div>
      )}

      <fieldset>
        <legend className="text-sm font-semibold">Skills this proves</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {skills.map((s) => (
            <label key={s.id} className="flex items-center gap-2 rounded-lg bg-card-2 px-3 py-2 text-sm">
              <input type="checkbox" name="skills" value={s.id} defaultChecked={s.id === presetSkillId} className="accent-[#f2c14e]" />
              {s.title}
            </label>
          ))}
        </div>
      </fieldset>

      {state?.error && <p className="text-sm font-semibold text-sun">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-sun py-3 font-bold text-ink hover:bg-sun-dark disabled:opacity-60">
        {pending ? "Submitting…" : "Submit for review"}
      </button>
    </form>
  );
}
