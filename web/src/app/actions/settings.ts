"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { destroySession, requireUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import type { FormState } from "./auth";

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  if (!name) return { error: "Name can't be empty." };
  await db.user.update({
    where: { id: user.id },
    data: {
      name,
      educationLevel: String(form.get("educationLevel") ?? "") || null,
      weeklyHours: String(form.get("weeklyHours") ?? "") || null,
      locale: String(form.get("locale") ?? "en"),
    },
  });
  revalidatePath("/", "layout");
  return { ok: "Saved." };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (!user.passwordHash || !verifyPassword(current, user.passwordHash)) return { error: "Current password is incorrect." };
  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: hashPassword(next) } });
  return { ok: "Password changed." };
}

export async function deleteAccount(form: FormData) {
  const user = await requireUser();
  if (String(form.get("confirm")) !== "DELETE") redirect("/settings?error=confirm");
  await db.user.delete({ where: { id: user.id } }); // cascades to all progress and evidence
  await destroySession();
  redirect("/");
}
