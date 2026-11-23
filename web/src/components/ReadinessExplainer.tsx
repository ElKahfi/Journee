import type { Readiness } from "@/lib/progress";

// "How is this calculated?" (APP_SPEC §7 rule 9, D12)
export function ReadinessExplainer({ r }: { r: Readiness }) {
  return (
    <details className="mt-2 text-left text-xs text-white/70">
      <summary className="cursor-pointer font-bold text-sun">How is this calculated?</summary>
      <div className="mt-2 space-y-1.5 rounded-lg bg-black/20 p-3">
        <p>
          <b className="text-white">Knowledge {r.knowledge}%</b> × 30%: how far you are through each skill&apos;s lessons
          (or your assessment estimate, whichever is higher).
        </p>
        <p>
          <b className="text-white">Ability {r.ability}%</b> × 40%: share of skills you&apos;ve verified with a passed test
          or accepted evidence.
        </p>
        <p>
          <b className="text-white">Evidence {r.evidence}%</b> × 30%: accepted projects, experience and certificates
          (capstone 40 pts, project/experience 20, certificate/assignment 10, link 5; 100 = full).
        </p>
        <p>It&apos;s a guidance score, not a job guarantee.</p>
      </div>
    </details>
  );
}
