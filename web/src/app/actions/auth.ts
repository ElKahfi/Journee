"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export type FormState = { error?: string; ok?: string } | undefined;

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const career = String(form.get("career") ?? "");
  if (!name) return { error: "Please enter your full name." };
  if (!emailOk(email)) return { error: "Please enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (!form.get("consent")) return { error: "Please accept the Terms and Privacy Policy." };
  if (await db.user.findUnique({ where: { email } })) {
    return { error: "An account with this email already exists. Try signing in." };
  }
  const user = await db.user.create({ data: { name, email, passwordHash: hashPassword(password) } });
  await createSession(user.id);
  redirect(`/onboarding${career ? `?career=${encodeURIComponent(career)}` : ""}`);
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user?.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return { error: "Email or password is incorrect." };
  }
  await createSession(user.id);
  if (user.role === "reviewer") redirect("/review");
  const career = await db.userCareer.findFirst({ where: { userId: user.id, state: "active" } });
  redirect(career ? "/lab" : "/careers");
}

export async function signOut() {
  await destroySession();
  redirect("/");
}

// Demo: no email is sent. The message never reveals whether the account exists.
export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  if (!emailOk(email)) return { error: "Please enter a valid email address." };
  return { ok: "If an account exists for that email, we've sent a reset link." };
}
