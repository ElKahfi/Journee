"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

// On paper claims (D14) and target role level (D16).

async function skillForUser(userId: string, slug: string) {
  const active = await db.userCareer.findFirst({ where: { userId, state: "active" } });
  if (!active) redirect("/careers");
  return db.skill.findUniqueOrThrow({ where: { careerId_slug: { careerId: active.careerId, slug } } });
}

/** "I can do this": the user declares a skill On paper. */
export async function claimSkill(form: FormData) {
  const user = await requireUser();
  const skill = await skillForUser(user.id, String(form.get("skill") ?? ""));
  const note = String(form.get("note") ?? "").trim().slice(0, 300) || null;
  await db.skillClaim.upsert({
    where: { userId_skillId_source: { userId: user.id, skillId: skill.id, source: "self" } },
    create: { userId: user.id, skillId: skill.id, source: "self", note },
    update: { note },
  });
  revalidatePath("/", "layout");
}

/** Remove one claim (any source). Proof (tests, evidence) is never touched. */
export async function removeClaim(form: FormData) {
  const user = await requireUser();
  const skill = await skillForUser(user.id, String(form.get("skill") ?? ""));
  const source = String(form.get("source") ?? "self") as "cv" | "self" | "counselor";
  await db.skillClaim.deleteMany({ where: { userId: user.id, skillId: skill.id, source } });
  revalidatePath("/", "layout");
}

export async function setRoleLevel(form: FormData) {
  const user = await requireUser();
  const active = await db.userCareer.findFirst({ where: { userId: user.id, state: "active" } });
  if (!active) redirect("/careers");
  const level = await db.roleLevel.findFirst({ where: { id: String(form.get("roleLevelId") ?? ""), careerId: active.careerId } });
  if (level) {
    await db.userCareer.update({
      where: { userId_careerId: { userId: user.id, careerId: active.careerId } },
      data: { roleLevelId: level.id },
    });
  }
  revalidatePath("/", "layout");
  const back = String(form.get("back") ?? "");
  if (back.startsWith("/")) redirect(back);
}
