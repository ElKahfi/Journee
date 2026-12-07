"use client";

import { useActionState, useRef } from "react";
import { sendMessage } from "@/app/actions/counselor";

export function ChatForm() {
  const [state, action, pending] = useActionState(sendMessage, undefined);
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={ref}
      action={(fd) => {
        action(fd);
        ref.current?.reset();
      }}
      className="sticky bottom-20 mt-4 rounded-2xl border border-white/10 bg-card p-3 md:bottom-4"
    >
      <div className="flex gap-2">
        <textarea
          name="message"
          rows={2}
          required
          placeholder="Ask about your gaps, your next skill, or what a level needs…"
          aria-label="Message to the counselor"
          className="flex-1 resize-none rounded-lg border border-white/15 bg-card-2 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:ring-2 focus:ring-sun"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button disabled={pending} className="self-end rounded-full bg-sun px-5 py-2.5 text-sm font-bold text-ink hover:bg-sun-dark disabled:opacity-60">
          {pending ? "Thinking…" : "Send"}
        </button>
      </div>
      {state?.error && <p className="mt-2 text-sm text-sun">{state.error}</p>}
    </form>
  );
}
