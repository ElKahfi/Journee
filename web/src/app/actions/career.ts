"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// "Choose this career" (APP_SPEC §5.3, D6: one active career; others become paused).
export async function chooseCareer(form: FormData) {
  const slug = String(form.get("slug") ?? "");
  const career = await db.career.findUnique({ where: { slug } });
  if (!career || career.status !== "available") redirect("/careers");
  const user = await getCurrentUser();
  if (!user) redirect(`/signup?career=${encodeURIComponent(slug)}`);
  redirect(`/onboarding?career=${encodeURIComponent(slug)}`);
}
