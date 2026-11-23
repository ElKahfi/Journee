"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/app/actions/auth";
import { inputCls } from "@/components/AuthCard";
import { GoogleButton } from "@/components/GoogleButton";

export function SignUpForm({ career }: { career: string }) {
  const [state, action, pending] = useActionState(signUp, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="career" value={career} />
      <input name="name" required placeholder="Full Name" aria-label="Full name" className={inputCls} />
      <input name="email" type="email" required placeholder="Email" aria-label="Email" className={inputCls} />
      <input
        name="password"
        type="password"
        required
        minLength={8}
        placeholder="Password (min. 8 characters)"
        aria-label="Password"
        className={inputCls}
      />
      <label className="flex items-start gap-2 text-xs text-white/80">
        <input type="checkbox" name="consent" className="mt-0.5 accent-[#f2c14e]" />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {state?.error && <p className="text-sm text-sun">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-sun py-2.5 font-bold text-ink hover:bg-sun-dark disabled:opacity-60">
        {pending ? "Creating…" : "Create your free account"}
      </button>
      <GoogleButton />
    </form>
  );
}
