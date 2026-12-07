"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { deleteStored, saveEncrypted } from "@/lib/secure-store";
import { docxText } from "@/lib/docx";
import { extractWithAI, extractWithKeywords, type CvItem } from "@/ai/cv";
import { AIUnavailableError } from "@/ai/provider";
import { skills as skillContent } from "@/content/data-analyst";

// CV upload → extract → user review → On paper claims (D18).

const MAX_BYTES = 4 * 1024 * 1024;
const PDF = "application/pdf";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export type CvFormState = { error?: string } | undefined;

async function activeCareer(userId: string) {
  const active = await db.userCareer.findFirst({ where: { userId, state: "active" }, include: { career: { include: { skills: true } } } });
  if (!active) redirect("/careers");
  return active.career;
}

export async function uploadCv(_: CvFormState, form: FormData): Promise<CvFormState> {
  const user = await requireUser();
  const career = await activeCareer(user.id);
  const skills = career.skills.map((s) => ({
    slug: s.slug,
    title: s.title,
    why: skillContent.find((c) => c.slug === s.slug)?.why ?? "",
  }));

  const file = form.get("file");
  const pasted = String(form.get("text") ?? "").trim();
  let fileName = "Pasted text";
  let mimeType = "text/plain";
  let size = pasted.length;
  let textSource: "pdf" | "docx" | "paste" = "paste";
  let storageKey: string | null = null;
  let input: { text: string } | { pdf: Buffer };

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) return { error: "The file is larger than 4 MB." };
    const isPdf = file.type === PDF || file.name.toLowerCase().endsWith(".pdf");
    const isDocx = file.type === DOCX || file.name.toLowerCase().endsWith(".docx");
    if (!isPdf && !isDocx) return { error: "Upload a PDF or DOCX file, or paste the text." };
    const buf = Buffer.from(await file.arrayBuffer());
    fileName = file.name.slice(0, 120);
    mimeType = isPdf ? PDF : DOCX;
    size = file.size;
    textSource = isPdf ? "pdf" : "docx";
    storageKey = `cv/${user.id}/${randomUUID()}.bin`;
    saveEncrypted(storageKey, buf);
    if (isPdf) input = { pdf: buf };
    else {
      try {
        input = { text: docxText(buf) };
      } catch (e) {
        return { error: (e as Error).message };
      }
    }
  } else if (pasted.length >= 40) {
    input = { text: pasted.slice(0, 40_000) };
  } else {
    return { error: "Choose a file, or paste at least a few lines of your CV." };
  }

  let items: CvItem[] = [];
  let provider = "";
  let error: string | null = null;
  try {
    ({ items, provider } = await extractWithAI(input, skills));
  } catch (e) {
    if ("text" in input) {
      // No AI available: fall back to keyword matching so the user still gets a list.
      items = extractWithKeywords(input.text, skills);
      provider = "keywords";
      if (!(e instanceof AIUnavailableError)) console.error("CV AI extraction failed:", e);
    } else {
      error = e instanceof AIUnavailableError ? e.message : "Reading the PDF failed. Try a DOCX file or paste the text.";
      console.error("CV PDF extraction failed:", e);
    }
  }

  const cv = await db.cvUpload.create({
    data: {
      userId: user.id,
      fileName,
      mimeType,
      size,
      storageKey,
      textSource,
      status: error ? "failed" : "review",
      provider: provider || null,
      extracted: items,
      error,
    },
  });
  redirect(`/profile/cv/${cv.id}`);
}

export async function confirmCv(form: FormData) {
  const user = await requireUser();
  const career = await activeCareer(user.id);
  const cv = await db.cvUpload.findFirst({ where: { id: String(form.get("cvId")), userId: user.id } });
  if (!cv) redirect("/profile/cv");
  const items = (cv.extracted ?? []) as CvItem[];
  const skillId = Object.fromEntries(career.skills.map((s) => [s.slug, s.id]));

  // The user's reviewed choices: keep or drop each item, and which skill it maps to.
  const bySkill = new Map<string, string[]>();
  const reviewed = items.map((it, i) => {
    const keep = form.get(`keep-${i}`) === "on";
    const slug = String(form.get(`skill-${i}`) ?? "");
    const mapped = keep && skillId[slug] ? slug : null;
    if (mapped) bySkill.set(mapped, [...(bySkill.get(mapped) ?? []), it.text]);
    return { ...it, skillSlug: mapped, kept: keep };
  });
  const extra = String(form.get("extraSkill") ?? "");
  const extraNote = String(form.get("extraNote") ?? "").trim();
  if (skillId[extra]) bySkill.set(extra, [...(bySkill.get(extra) ?? []), extraNote || "Added during CV review"]);

  await db.$transaction([
    db.skillClaim.deleteMany({ where: { userId: user.id, source: "cv", cvUploadId: cv.id } }),
    ...[...bySkill].map(([slug, notes]) =>
      db.skillClaim.upsert({
        where: { userId_skillId_source: { userId: user.id, skillId: skillId[slug], source: "cv" } },
        create: { userId: user.id, skillId: skillId[slug], source: "cv", cvUploadId: cv.id, note: notes.join("; ").slice(0, 300) },
        update: { cvUploadId: cv.id, note: notes.join("; ").slice(0, 300) },
      }),
    ),
    db.cvUpload.update({ where: { id: cv.id }, data: { status: "confirmed", confirmedAt: new Date(), extracted: reviewed } }),
  ]);
  revalidatePath("/", "layout");
  redirect("/lab");
}

/** Deletes the stored file, the extracted data, and the On paper claims that came from it. */
export async function deleteCv(form: FormData) {
  const user = await requireUser();
  const cv = await db.cvUpload.findFirst({ where: { id: String(form.get("cvId")), userId: user.id } });
  if (cv) {
    if (cv.storageKey) deleteStored(cv.storageKey);
    await db.$transaction([
      db.skillClaim.deleteMany({ where: { userId: user.id, cvUploadId: cv.id } }),
      db.cvUpload.delete({ where: { id: cv.id } }),
    ]);
  }
  revalidatePath("/", "layout");
  redirect("/profile/cv");
}
