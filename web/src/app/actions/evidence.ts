"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireReviewer, requireUser } from "@/lib/auth";
import type { FormState } from "./auth";

const TYPES = ["project", "certificate", "link", "assignment", "experience"] as const;

// Add evidence (APP_SPEC §5.17). Starts as pending; a reviewer accepts or returns it.
export async function createEvidence(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const type = String(form.get("type")) as (typeof TYPES)[number];
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const url = String(form.get("url") ?? "").trim();
  const skillIds = form.getAll("skills").map(String);
  if (!TYPES.includes(type)) return { error: "Choose a type." };
  if (title.length < 3) return { error: "Add a short title." };
  if (description.length < 20) return { error: "Describe what you did in at least a sentence or two." };
  if (url && !/^https?:\/\//.test(url)) return { error: "The link must start with http:// or https://" };
  if (type !== "experience" && !url) return { error: "Add a link so the reviewer can see your work." };
  if (skillIds.length === 0) return { error: "Pick at least one skill this proves." };

  const date = (k: string) => (form.get(k) ? new Date(String(form.get(k))) : null);
  await db.evidence.create({
    data: {
      userId: user.id,
      type,
      title,
      description,
      url: url || null,
      org: String(form.get("org") ?? "") || null,
      role: String(form.get("role") ?? "") || null,
      startDate: date("startDate"),
      endDate: date("endDate"),
      skills: { create: skillIds.map((skillId) => ({ skillId })) },
    },
  });
  redirect("/profile?submitted=1");
}

// One action per button: the decision never depends on which button the browser reports as submitter.
async function review(form: FormData, status: "accepted" | "returned") {
  const reviewer = await requireReviewer();
  const id = String(form.get("id"));
  const feedback = String(form.get("feedback") ?? "").trim() || null;
  await db.evidence.update({ where: { id }, data: { status, reviewerId: reviewer.id, feedback } });
  revalidatePath("/review");
}

export async function acceptEvidence(form: FormData) {
  await review(form, "accepted");
}

export async function returnEvidence(form: FormData) {
  await review(form, "returned");
}
