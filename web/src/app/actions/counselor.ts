"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { loadCareerState } from "@/lib/progress";
import { askCounselor, userContext, type Memory } from "@/ai/counselor";
import { AIUnavailableError } from "@/ai/provider";

// Counselor chat (D19). Every query is filtered by the signed-in user's id: one user's
// memory and messages are never loaded for another user.

export type ChatState = { error?: string } | undefined;

export async function sendMessage(_: ChatState, form: FormData): Promise<ChatState> {
  const user = await requireUser();
  const message = String(form.get("message") ?? "").trim().slice(0, 2000);
  if (!message) return { error: "Write a message first." };
  const active = await db.userCareer.findFirst({ where: { userId: user.id, state: "active" }, include: { career: true } });
  if (!active) redirect("/careers");

  const [state, memoryRow, history] = await Promise.all([
    loadCareerState(user.id, { careerSlug: active.career.slug }),
    db.counselorMemory.findUnique({ where: { userId: user.id } }),
    db.chatMessage.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  const memory: Memory = { summary: memoryRow?.summary ?? "", facts: (memoryRow?.facts ?? []) as string[] };
  // Only suggest claims for skills that are not already claimed or proven.
  const open = new Set(state.skills.filter((s) => s.status === "not_proven" || s.status === "attempted").map((s) => s.slug));

  let out;
  try {
    out = await askCounselor(
      userContext(user, state, memory),
      history.reverse().map((m) => ({ role: m.role, content: m.content })),
      message,
      open,
    );
  } catch (e) {
    console.error("Counselor failed:", e);
    return { error: e instanceof AIUnavailableError ? e.message : "The counselor could not answer. Try again in a moment." };
  }
  if (out.costUsd !== null) console.info(`[counselor] ${out.model} cost $${out.costUsd.toFixed(5)}`);

  await db.$transaction([
    db.chatMessage.create({ data: { userId: user.id, role: "user", content: message } }),
    db.chatMessage.create({ data: { userId: user.id, role: "assistant", content: out.reply || "…", suggestedClaims: out.claims } }),
    ...(out.memory
      ? [
          db.counselorMemory.upsert({
            where: { userId: user.id },
            create: { userId: user.id, summary: out.memory.summary, facts: out.memory.facts },
            update: { summary: out.memory.summary, facts: out.memory.facts },
          }),
        ]
      : []),
  ]);
  revalidatePath("/counselor");
  return undefined;
}

/** The user accepts a counselor suggestion: the skill becomes On paper (source: counselor). */
export async function acceptSuggestedClaim(form: FormData) {
  const user = await requireUser();
  const msg = await db.chatMessage.findFirst({ where: { id: String(form.get("messageId")), userId: user.id } });
  const slug = String(form.get("skill") ?? "");
  if (!msg || !msg.suggestedClaims.includes(slug)) redirect("/counselor");
  const active = await db.userCareer.findFirst({ where: { userId: user.id, state: "active" } });
  if (!active) redirect("/careers");
  const skill = await db.skill.findUniqueOrThrow({ where: { careerId_slug: { careerId: active.careerId, slug } } });
  await db.$transaction([
    db.skillClaim.upsert({
      where: { userId_skillId_source: { userId: user.id, skillId: skill.id, source: "counselor" } },
      create: { userId: user.id, skillId: skill.id, source: "counselor", note: "Described in a counselor chat" },
      update: {},
    }),
    db.chatMessage.update({ where: { id: msg.id }, data: { suggestedClaims: msg.suggestedClaims.filter((s) => s !== slug) } }),
  ]);
  revalidatePath("/", "layout");
}

/** Deletes everything the counselor remembers about the user, and the chat history. */
export async function deleteCounselorMemory() {
  const user = await requireUser();
  await db.$transaction([
    db.chatMessage.deleteMany({ where: { userId: user.id } }),
    db.counselorMemory.deleteMany({ where: { userId: user.id } }),
  ]);
  revalidatePath("/counselor");
}
