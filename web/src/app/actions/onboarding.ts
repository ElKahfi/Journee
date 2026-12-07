"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function saveOnboarding(form: FormData) {
  const user = await requireUser();
  const slug = String(form.get("career") ?? "data-analyst");
  const career = await db.career.findUnique({ where: { slug } });
  if (!career || career.status !== "available") redirect("/careers");
  const level = await db.roleLevel.findFirst({ where: { id: String(form.get("roleLevelId") ?? ""), careerId: career.id } });

  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: {
        educationLevel: String(form.get("educationLevel") ?? "") || null,
        weeklyHours: String(form.get("weeklyHours") ?? "") || null,
      },
    }),
    // D6: one active career; any other becomes paused (progress kept).
    db.userCareer.updateMany({ where: { userId: user.id, careerId: { not: career.id } }, data: { state: "paused" } }),
    db.userCareer.upsert({
      where: { userId_careerId: { userId: user.id, careerId: career.id } },
      create: { userId: user.id, careerId: career.id, state: "active", roleLevelId: level?.id ?? null },
      update: { state: "active", ...(level ? { roleLevelId: level.id } : {}) },
    }),
  ]);
  redirect(`/assessment/${slug}`);
}
