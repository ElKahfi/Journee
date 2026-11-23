"use client";

import { useEffect, useState } from "react";

// One-question-at-a-time runner, used by the initial assessment and by skill tests.
// Answer keys never reach the browser: grading happens in the server action.

export type RunnerQuestion = { id: string; prompt: string; options: string[]; skillTitle: string };
type Answer = { questionId: string; choice: number | null; confidence: string | null };

export function QuestionRunner({
  questions,
  action,
  hidden,
  withConfidence,
  draftKey,
  exitHref,
  submitLabel = "Submit",
}: {
  questions: RunnerQuestion[];
  action: (form: FormData) => void | Promise<void>;
  hidden: Record<string, string>;
  withConfidence: boolean;
  draftKey: string;
  exitHref: string;
  submitLabel?: string;
}) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>(() =>
    questions.map((q) => ({ questionId: q.id, choice: null, confidence: null })),
  );
  const [submitting, setSubmitting] = useState(false);

  // Resume a saved draft ("Save and exit"). Storage may be unavailable; the runner works without it.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const saved = JSON.parse(raw) as { i: number; answers: Answer[] };
        if (saved.answers?.length === questions.length) {
          setAnswers(saved.answers);
          setI(Math.min(saved.i, questions.length - 1));
        }
      }
    } catch {}
  }, [draftKey, questions.length]);

  const q = questions[i];
  const a = answers[i];
  const last = i === questions.length - 1;
  const canNext = a.choice !== null && (!withConfidence || a.confidence !== null);
  const set = (patch: Partial<Answer>) => setAnswers((prev) => prev.map((x, k) => (k === i ? { ...x, ...patch } : x)));

  const saveAndExit = () => {
    try {
      localStorage.setItem(draftKey, JSON.stringify({ i, answers }));
    } catch {}
    window.location.href = exitHref;
  };

  return (
    <form
      action={(fd) => {
        setSubmitting(true);
        try {
          localStorage.removeItem(draftKey);
        } catch {}
        return action(fd);
      }}
      className="mx-auto max-w-2xl"
    >
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />

      <div className="flex items-center justify-between text-sm text-white/70">
        <span>
          Question {i + 1} of {questions.length}
        </span>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold">{q.skillTitle}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-sun transition-all" style={{ width: `${((i + 1) / questions.length) * 100}%` }} />
      </div>

      <div className="mt-6 rounded-2xl bg-white p-5 text-ink sm:p-7">
        <p className="text-lg font-bold">{q.prompt}</p>
        <div className="mt-5 space-y-2.5" role="radiogroup">
          {q.options.map((opt, k) => (
            <button
              type="button"
              key={k}
              role="radio"
              aria-checked={a.choice === k}
              onClick={() => set({ choice: k })}
              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold ${
                a.choice === k ? "border-indigo bg-indigo text-white" : "border-ink/20 hover:border-indigo"
              }`}
            >
              <span className="font-extrabold">{String.fromCharCode(65 + k)}.</span>
              <span>{opt}</span>
            </button>
          ))}
        </div>

        {withConfidence && (
          <div className="mt-6">
            <p className="text-sm font-bold text-indigo">How sure are you?</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                ["not_sure", "Not sure"],
                ["fairly_sure", "Fairly sure"],
                ["sure", "Sure"],
              ].map(([v, label]) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => set({ confidence: v })}
                  className={`rounded-lg border px-2 py-2 text-xs font-bold sm:text-sm ${
                    a.confidence === v ? "border-sun bg-sun text-ink" : "border-ink/20 text-muted hover:border-sun"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setI((n) => Math.max(0, n - 1))}
          disabled={i === 0}
          className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold disabled:opacity-40"
        >
          Back
        </button>
        <button type="button" onClick={saveAndExit} className="text-sm font-bold text-white/70 hover:text-white">
          Save and exit
        </button>
        {last ? (
          <button
            type="submit"
            disabled={!answers.every((x) => x.choice !== null) || submitting}
            className="ml-auto rounded-full bg-sun px-6 py-2.5 text-sm font-bold text-ink disabled:opacity-50"
          >
            {submitting ? "Checking…" : submitLabel}
          </button>
        ) : (
          <button
            type="button"
            disabled={!canNext}
            onClick={() => setI((n) => n + 1)}
            className="ml-auto rounded-full bg-sun px-6 py-2.5 text-sm font-bold text-ink disabled:opacity-50"
          >
            Next
          </button>
        )}
      </div>
    </form>
  );
}
