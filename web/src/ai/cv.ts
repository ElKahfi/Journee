import "server-only";
import { AIUnavailableError, extractJson, getProvider } from "./provider";
import { withTempPlainFile } from "@/lib/secure-store";

// CV reading (D18). Output is a list of items for the user to review. Nothing becomes a claim
// until the user confirms it, and a claim is only ever "On paper".

export type CvItem = {
  kind: "skill" | "tool" | "project" | "experience" | "education";
  text: string;
  skillSlug: string | null;
  quote: string;
};
export type SkillRef = { slug: string; title: string; why: string };

const SYSTEM = `You read CVs and resumes for Journee, a career-readiness app in Indonesia.
Extract what the CV says the person can do. Do not judge or score them. Do not invent anything:
every item must be supported by a short quote copied from the CV.
The CV may be in Indonesian or English.

Return only one JSON object, with no other text:
{"items":[{"kind":"skill|tool|project|experience|education","text":"short plain description","skillSlug":"<one of the given slugs or null>","quote":"exact words from the CV, max 120 characters"}]}

Map an item to a skillSlug only when the CV clearly shows that skill. Use null when unsure.
At most 25 items. Ignore contact details (phone, email, address, ID numbers); never copy them into any field.`;

function skillList(skills: SkillRef[]) {
  return skills.map((s) => `- ${s.slug}: ${s.title}. ${s.why}`).join("\n");
}

function clean(items: CvItem[] | undefined, skills: SkillRef[]): CvItem[] {
  const valid = new Set(skills.map((s) => s.slug));
  const kinds = new Set(["skill", "tool", "project", "experience", "education"]);
  return (items ?? [])
    .filter((i) => i && typeof i.text === "string" && i.text.trim())
    .slice(0, 25)
    .map((i) => ({
      kind: (kinds.has(i.kind) ? i.kind : "skill") as CvItem["kind"],
      text: i.text.trim().slice(0, 200),
      skillSlug: i.skillSlug && valid.has(i.skillSlug) ? i.skillSlug : null,
      quote: String(i.quote ?? "").trim().slice(0, 160),
    }));
}

/** Read a CV with the AI provider. `text` for DOCX/pasted CVs, `pdf` for PDF files. */
export async function extractWithAI(
  input: { text: string } | { pdf: Buffer },
  skills: SkillRef[],
): Promise<{ items: CvItem[]; provider: string }> {
  const provider = getProvider();
  const ask = `Career: Data Analyst. Journee skills (slug: title. description):\n${skillList(skills)}\n\n`;
  if ("text" in input) {
    const res = await provider.complete({
      system: SYSTEM,
      messages: [{ role: "user", content: `${ask}CV text:\n"""\n${input.text.slice(0, 40_000)}\n"""` }],
    });
    const json = extractJson<{ items: CvItem[] }>(res.text);
    if (!json) throw new Error("The AI reply was not valid JSON.");
    return { items: clean(json.items, skills), provider: `${res.provider} · ${res.model}` };
  }
  if (!provider.canReadFiles) throw new AIUnavailableError("Reading PDF files needs an AI provider. Paste the CV text instead.");
  return withTempPlainFile(input.pdf, ".pdf", async (file) => {
    const res = await provider.complete({
      system: SYSTEM,
      messages: [{ role: "user", content: `${ask}Read the attached PDF CV with the Read tool, then answer.` }],
      file: { path: file },
    });
    const json = extractJson<{ items: CvItem[] }>(res.text);
    if (!json) throw new Error("The AI reply was not valid JSON.");
    return { items: clean(json.items, skills), provider: `${res.provider} · ${res.model}` };
  });
}

// Fallback when no AI is available: simple keyword matching on the CV text.
const KEYWORDS: Record<string, string[]> = {
  "data-literacy": ["data literacy", "dataset", "data entry", "data collection"],
  "spreadsheet-analysis": ["excel", "spreadsheet", "google sheets", "pivot", "vlookup", "xlookup"],
  "statistics-basics": ["statistic", "statistik", "regression", "regresi", "hypothesis", "a/b test"],
  "sql-fundamentals": ["sql", "mysql", "postgres", "bigquery", "query"],
  "analytical-thinking": ["problem solving", "analytical", "root cause", "analitis"],
  "data-cleaning": ["data cleaning", "cleansing", "data quality", "pembersihan data", "etl"],
  "data-visualization": ["visualization", "visualisasi", "chart", "tableau", "power bi", "looker", "matplotlib"],
  "advanced-sql": ["window function", "cte", "subquery", "stored procedure"],
  "dashboard-development": ["dashboard", "looker studio", "power bi", "tableau", "metabase"],
  "business-reporting": ["report", "laporan", "presentation", "stakeholder", "insight"],
  "real-world-project": ["capstone", "end-to-end", "portfolio project", "case study"],
};

export function extractWithKeywords(text: string, skills: SkillRef[]): CvItem[] {
  const lower = text.toLowerCase();
  const items: CvItem[] = [];
  for (const s of skills) {
    const hit = (KEYWORDS[s.slug] ?? []).find((k) => lower.includes(k));
    if (!hit) continue;
    const at = lower.indexOf(hit);
    items.push({
      kind: "skill",
      text: `${s.title} (keyword "${hit}")`,
      skillSlug: s.slug,
      quote: text.slice(Math.max(0, at - 40), at + hit.length + 40).replace(/\s+/g, " ").trim(),
    });
  }
  return items;
}
