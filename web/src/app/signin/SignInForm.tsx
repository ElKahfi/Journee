"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { inputCls } from "@/components/AuthCard";
import { GoogleButton } from "@/components/GoogleButton";

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form action={action} className="space-y-3">
      <input name="email" type="email" required placeholder="Email" aria-label="Email" className={inputCls} />
      <input name="password" type="password" required placeholder="Password" aria-label="Password" className={inputCls} />
      {state?.error && <p className="text-sm text-sun">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-sun py-2.5 font-bold text-ink hover:bg-sun-dark disabled:opacity-60">
        {pending ? "Signing in…" : "Sign In"}
      </button>
      <div className="text-right">
        <Link href="/reset" className="text-xs text-white/70 hover:text-white">
          Forgot password?
        </Link>
      </div>
      <GoogleButton />
    </form>
  );
}
