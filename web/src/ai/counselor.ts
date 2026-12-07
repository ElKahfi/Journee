import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { CareerState } from "@/lib/progress";
import { AIUnavailableError, getProvider, type AIMessage } from "./provider";

// Career counselor (D19). One user per call. The system prompt is the scope file plus fixed
// output rules; it never changes between users, so providers can cache it. The user's own
// context (profile, readiness, memory) goes in the first user turn of each call.

const SCOPE_FILE = path.join(process.cwd(), "src/ai/counselor-scope.md");
const HISTORY_TURNS = 12;

const OUTPUT_RULES = `
## Output format

Write your reply to the user first. Then, on new lines, add exactly these two blocks:

<memory>{"summary":"<2-4 sentences: what you know about this user's goals and situation so far>","facts":["<short stable facts the user told you, max 8>"]}</memory>
<claims>["<skill slugs the user described real experience with and may add On paper; [] if none>"]</claims>

The blocks are hidden from the user. Never mention them. Use only skill slugs from the context.`;

let cachedSystem: string | null = null;
export function counselorSystemPrompt() {
  if (!cachedSystem || process.env.NODE_ENV !== "production") {
    cachedSystem = `${readFileSync(SCOPE_FILE, "utf8")}\n${OUTPUT_RULES}`;
  }
  return cachedSystem;
}

export type Memory = { summary: string; facts: string[] };

export function userContext(
  user: { name: string; educationLevel: string | null; weeklyHours: string | null },
  state: CareerState,
  memory: Memory,
) {
  const r = state.readiness;
  const lvl = r.roleLevel;
  const salary =
    lvl?.salary?.status === "ok"
      ? lvl.salary.figures
          .map((f) => `${f.label}: median ${f.median ?? "n/a"} IDR/year (${f.basis}; p25 ${f.p25 ?? "n/a"}, p75 ${f.p75 ?? "n/a"}; read ${f.retrievedAt}; ${f.note ?? ""})`)
          .join("\n")
      : "No pay benchmark for this level yet.";
  const skills = state.skills
    .map((s) => {
      const imp = s.importance ? `${s.importance}${s.basis === "assumption" ? " (assumption)" : " (market)"}` : "not listed";
      const claims = s.claims.length ? ` claims: ${s.claims.map((c) => c.source + (c.note ? ` "${c.note}"` : "")).join(", ")}` : "";
      const score = s.bestScore !== null ? ` best test ${s.bestScore}%` : "";
      return `- ${s.slug} | ${s.title} | ${s.status} | for level: ${imp} | course ${s.learningPct}%${score}${claims}`;
    })
    .join("\n");
  return `<context>
User first name: ${user.name.split(" ")[0]}
Education: ${user.educationLevel ?? "not set"} · Weekly study time: ${user.weeklyHours ?? "not set"}
Career: ${state.careerTitle} · Market: Indonesia · Target level: ${lvl ? `${lvl.title} (${lvl.summary})` : "not set"}
Other levels: ${state.roleLevels.map((l) => l.title).join(", ")}
Pay benchmark for target level:
${salary}

Readiness for target level: Verified ${r.verifiedPct}% · On paper ${r.onPaperPct}% · Evidence quality ${r.evidenceScore}% (${r.evidence.accepted} accepted, ${r.evidence.pending} pending)
Required skills: ${r.requiredCount}

Skills (slug | title | status | importance | course progress | proof and claims):
${skills}

Recommended path: ${state.path.map((p, i) => `${i + 1}. ${p.skill.slug} (${p.kind}): ${p.reason}`).join(" ") || "nothing left for this level"}
Current roadmap stage: ${state.currentStage.order} · ${state.currentStage.title}

What you remember about this user:
Summary: ${memory.summary || "(first conversation)"}
Facts: ${memory.facts.length ? memory.facts.join("; ") : "(none)"}
</context>`;
}

export type CounselorReply = { reply: string; memory: Memory | null; claims: string[]; costUsd: number | null; model: string };

export async function askCounselor(
  context: string,
  history: AIMessage[],
  message: string,
  validSlugs: Set<string>,
): Promise<CounselorReply> {
  const provider = getProvider();
  const recent = history.slice(-HISTORY_TURNS);
  // The context rides on the first user turn so the system prompt stays identical for everyone.
  const messages: AIMessage[] = recent.length
    ? [{ role: "user", content: `${context}\n\n${recent[0].content}` }, ...recent.slice(1), { role: "user", content: message }]
    : [{ role: "user", content: `${context}\n\n${message}` }];
  if (messages.length > 1 && messages[0].role !== "user") throw new AIUnavailableError("Bad history order");

  const res = await provider.complete({ system: counselorSystemPrompt(), messages });
  return { ...parseReply(res.text, validSlugs), costUsd: res.costUsd, model: `${res.provider} · ${res.model}` };
}

export function parseReply(text: string, validSlugs: Set<string>) {
  let memory: Memory | null = null;
  let claims: string[] = [];
  const mem = text.match(/<memory>([\s\S]*?)<\/memory>/);
  if (mem) {
    try {
      const m = JSON.parse(mem[1]) as Partial<Memory>;
      memory = {
        summary: String(m.summary ?? "").slice(0, 800),
        facts: Array.isArray(m.facts) ? m.facts.map((f) => String(f).slice(0, 160)).slice(0, 8) : [],
      };
    } catch {
      memory = null;
    }
  }
  const cl = text.match(/<claims>([\s\S]*?)<\/claims>/);
  if (cl) {
    try {
      const arr = JSON.parse(cl[1]);
      if (Array.isArray(arr)) claims = arr.map(String).filter((s) => validSlugs.has(s));
    } catch {
      claims = [];
    }
  }
  const reply = text.replace(/<memory>[\s\S]*?<\/memory>/g, "").replace(/<claims>[\s\S]*?<\/claims>/g, "").trim();
  return { reply, memory, claims };
}
