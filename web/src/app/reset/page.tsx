"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestReset } from "@/app/actions/auth";
import { AuthCard, inputCls } from "@/components/AuthCard";

export default function ResetPage() {
  const [state, action, pending] = useActionState(requestReset, undefined);
  return (
    <AuthCard
      title="Reset password"
      footer={
        <Link href="/signin" className="font-bold text-sun">
          Back to Sign In
        </Link>
      }
    >
      {state?.ok ? (
        <p className="text-sm text-white/85">{state.ok}</p>
      ) : (
        <form action={action} className="space-y-3">
          <p className="text-sm text-white/75">Enter your email and we&apos;ll send you a link to set a new password.</p>
          <input name="email" type="email" required placeholder="Email" aria-label="Email" className={inputCls} />
          {state?.error && <p className="text-sm text-sun">{state.error}</p>}
          <button disabled={pending} className="w-full rounded-full bg-sun py-2.5 font-bold text-ink">
            Send reset link
          </button>
        </form>
      )}
    </AuthCard>
  );
}
