"use client";

import { useActionState } from "react";
import { uploadCv } from "@/app/actions/cv";

export function CvUploadForm() {
  const [state, action, pending] = useActionState(uploadCv, undefined);
  return (
    <form action={action} className="mt-6 space-y-5 rounded-2xl border border-white/10 bg-card p-5">
      <label className="block text-sm font-semibold">
        CV or resume (PDF or DOCX, max 4 MB)
        <input
          type="file"
          name="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="mt-2 block w-full text-sm text-white/80 file:mr-3 file:rounded-full file:border-0 file:bg-sun file:px-4 file:py-2 file:font-bold file:text-ink"
        />
      </label>
      <p className="text-center text-xs text-white/50">or</p>
      <label className="block text-sm font-semibold">
        Paste the text of your CV
        <textarea
          name="text"
          rows={6}
          className="mt-1.5 w-full rounded-lg border border-white/15 bg-card-2 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:ring-2 focus:ring-sun"
          placeholder="Experience, projects, tools, education…"
        />
      </label>
      {state?.error && <p className="text-sm text-sun">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-sun py-3 font-bold text-ink hover:bg-sun-dark disabled:opacity-60">
        {pending ? "Reading your CV… (up to a minute)" : "Read my CV"}
      </button>
    </form>
  );
}
