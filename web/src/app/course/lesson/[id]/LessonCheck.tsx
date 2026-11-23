"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { completeLesson, startLesson } from "@/app/actions/lessons";
import type { McqQuestion } from "@/content/types";

// Knowledge check (not graded toward completion) + Mark as complete.
export function LessonCheck({
  lessonId,
  check,
  alreadyDone,
  nextHref,
  testHref,
  isLast,
}: {
  lessonId: string;
  check: McqQuestion;
  alreadyDone: boolean;
  nextHref: string | null;
  testHref: string | null;
  isLast: boolean;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const [done, setDone] = useState(alreadyDone);
  const [pending, start] = useTransition();

  useEffect(() => {
    startLesson(lessonId).catch(() => {});
  }, [lessonId]);

  return (
    <section className="mt-10 rounded-2xl border border-white/10 bg-card p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-sun">Knowledge check</p>
      <p className="mt-2 font-bold">{check.prompt}</p>
      <div className="mt-4 space-y-2">
        {check.options.map((o, i) => {
          const picked = choice === i;
          const correct = i === check.answer;
          const reveal = choice !== null;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setChoice(i)}
              disabled={choice !== null}
              className={`w-full rounded-xl border px-4 py-2.5 text-left text-sm ${
                reveal && correct
                  ? "border-status-completed bg-status-completed/15"
                  : reveal && picked
                    ? "border-sun bg-sun/10"
                    : "border-white/15 hover:border-white/40"
              }`}
            >
              {String.fromCharCode(65 + i)}. {o}
            </button>
          );
        })}
      </div>
      {choice !== null && (
        <p className={`mt-3 text-sm ${choice === check.answer ? "text-status-completed" : "text-sun"}`}>
          {choice === check.answer ? "Correct. " : "Not quite. "}
          <span className="text-white/75">{check.explanation}</span>
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {!done ? (
          <button
            type="button"
            disabled={choice === null || pending}
            onClick={() => start(async () => {
              await completeLesson(lessonId);
              setDone(true);
            })}
            className="rounded-full bg-sun px-5 py-2.5 text-sm font-bold text-ink disabled:opacity-50"
            title={choice === null ? "Answer the knowledge check first" : undefined}
          >
            {pending ? "Saving…" : "Mark as complete"}
          </button>
        ) : (
          <span className="text-sm font-bold text-status-completed">✓ Lesson complete</span>
        )}
        {nextHref && (
          <Link href={nextHref} className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold hover:bg-white/10">
            Next lesson →
          </Link>
        )}
      </div>

      {isLast && done && testHref && (
        <div className="mt-5 rounded-xl bg-ember/15 p-4 text-sm">
          You&apos;ve finished the lessons. Ready to prove it?{" "}
          <Link href={testHref} className="font-bold text-sun underline">
            Take Skill Test →
          </Link>
        </div>
      )}
    </section>
  );
}
