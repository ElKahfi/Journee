import Link from "next/link";
import type { Readiness } from "@/lib/progress";
import { Bar } from "./ui";

// Readiness against the target role level (D16). Never one merged number:
// On paper and Verified are separate, and strengths, gaps and evidence are always shown.

export function ReadinessPanel({ r, careerTitle, compact = false }: { r: Readiness; careerTitle: string; compact?: boolean }) {
  const level = r.roleLevel;
  return (
    <div className="text-left">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-white/55">Market readiness</p>
          <p className="mt-1 font-bold">
            {level ? `${level.title} · ${careerTitle}` : careerTitle}
          </p>
          <p className="text-xs text-white/55">Indonesia · {r.requiredCount} required skills</p>
        </div>
        <Link href="/profile#target" className="shrink-0 text-xs font-bold text-sun hover:underline">
          Change level
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        <Bar pct={r.verifiedPct} color="bg-status-completed" label="Verified (proven)" />
        <Bar pct={r.onPaperPct} color="bg-status-available" label="On paper (claimed + proven)" />
        <Bar pct={r.evidenceScore} color="bg-sun" label="Evidence quality" />
      </div>

      {!compact && (
        <div className="mt-4 space-y-2 text-xs text-white/75">
          <p>
            <b className="text-status-completed">Strengths:</b>{" "}
            {r.strengths.length ? r.strengths.map((s) => s.title).join(", ") : "none verified yet"}
          </p>
          <p>
            <b className="text-status-available">On paper, not proven:</b>{" "}
            {r.toVerify.length ? r.toVerify.map((s) => s.title).join(", ") : "none"}
          </p>
          <p>
            <b className="text-sun">Gaps:</b> {r.gaps.length ? r.gaps.map((s) => s.title).join(", ") : "no required gaps"}
          </p>
          <p>
            <b className="text-white">Evidence:</b> {r.evidence.accepted} accepted · {r.evidence.pending} pending
            {r.evidence.returned ? ` · ${r.evidence.returned} returned` : ""}
          </p>
        </div>
      )}
      <ReadinessExplainer r={r} />
    </div>
  );
}

export function ReadinessExplainer({ r }: { r: Readiness }) {
  return (
    <details className="mt-3 text-left text-xs text-white/70">
      <summary className="cursor-pointer font-bold text-sun">How is this calculated?</summary>
      <div className="mt-2 space-y-1.5 rounded-lg bg-black/20 p-3">
        <p>
          <b className="text-white">Verified {r.verifiedPct}%</b>: share of the required skills for your target level
          that you proved with a passed Skill Lab test or accepted evidence.
        </p>
        <p>
          <b className="text-white">On paper {r.onPaperPct}%</b>: share of required skills you claim (from your CV, your
          own declaration, or a counselor chat) or have proven. A claim is not proof.
        </p>
        <p>
          <b className="text-white">Evidence quality {r.evidenceScore}%</b>: accepted projects, experience and
          certificates (capstone 40 pts, project/experience 20, certificate/assignment 10, link 5; 100 = full).
        </p>
        <p>
          Required skills come from job postings where we have them. A * marks a Journee assumption that is not yet
          backed by market data.
        </p>
        <p>Course lessons do not change these numbers. This is guidance, not a job guarantee.</p>
      </div>
    </details>
  );
}
