import Link from "next/link";
import type { CareerState, SkillState } from "@/lib/progress";
import { ImportanceChip, STATUS_COLOR, StatusChip } from "./ui";
import { STATUS_LABEL, TIER_LABEL } from "@/lib/labels";

// Skill map (D14, D15). Desktop: SVG graph. Mobile: list grouped by tier.
// Every skill is open: start anywhere. Lines show what builds on what; they never lock.
// Node = status colour (+ dashed ring when On paper) + ring fill = best test score.
// Gold numbers = the recommended path for the user's target role level.

const R = 30;
const COLUMNS = [
  { label: "Foundation Skills", x: 90 },
  { label: "Supporting Skills", x: 375 },
  { label: "Advanced Skills", x: 630 },
  { label: "Capstone", x: 820 },
];

function edgePath(a: SkillState, b: SkillState) {
  if (Math.abs(a.pos.x - b.pos.x) < 10) {
    return `M ${a.pos.x} ${a.pos.y + R} L ${b.pos.x} ${b.pos.y - R}`;
  }
  const x1 = a.pos.x + R;
  const x2 = b.pos.x - R;
  const mid = (x1 + x2) / 2;
  return `M ${x1} ${a.pos.y} L ${mid} ${a.pos.y} L ${mid} ${b.pos.y} L ${x2} ${b.pos.y}`;
}

function scorePct(s: SkillState) {
  return s.status === "verified" ? 100 : (s.bestScore ?? 0);
}

export function SkillMap({ state }: { state: CareerState }) {
  const step = Object.fromEntries(state.path.map((p, i) => [p.skill.slug, i + 1]));
  const edges = state.skills.flatMap((s) =>
    s.prereqs.map((p) => ({ from: state.bySlug[p], to: s })).filter((e) => e.from),
  );

  return (
    <>
      {/* Desktop graph */}
      <div className="hidden md:block">
        <svg viewBox="0 0 920 540" className="w-full" role="img" aria-label="Skill map">
          {COLUMNS.map((c) => (
            <text key={c.label} x={c.x} y={18} textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="13" fontWeight="700">
              {c.label}
            </text>
          ))}
          {edges.map(({ from, to }) => (
            <path
              key={`${from.slug}-${to.slug}`}
              d={edgePath(from, to)}
              fill="none"
              stroke={step[to.slug] ? "rgba(242,193,78,0.7)" : "rgba(255,255,255,0.28)"}
              strokeWidth={step[to.slug] ? 2 : 1.25}
            />
          ))}
          {state.skills.map((s) => (
            <Node key={s.slug} s={s} step={step[s.slug]} />
          ))}
        </svg>
      </div>

      {/* Mobile list */}
      <div className="space-y-6 md:hidden">
        {(["foundation", "supporting", "advanced", "capstone"] as const).map((tier) => (
          <section key={tier}>
            <h3 className="mb-2 text-sm font-bold text-white/70">{TIER_LABEL[tier]}</h3>
            <ul className="space-y-2">
              {state.skills
                .filter((s) => s.tier === tier)
                .map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={`/lab/skill/${s.slug}`}
                      className={`flex items-center gap-3 rounded-xl border bg-card p-3 ${step[s.slug] ? "border-sun" : "border-white/10"}`}
                    >
                      <MiniRing s={s} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">
                          {step[s.slug] && <span className="mr-1.5 text-sun">#{step[s.slug]}</span>}
                          {s.title}
                        </span>
                        <span className="mt-1 flex flex-wrap gap-1.5">
                          <ImportanceChip importance={s.importance} basis={s.basis} />
                        </span>
                      </span>
                      <StatusChip status={s.status} />
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function Node({ s, step }: { s: SkillState; step?: number }) {
  const color = STATUS_COLOR[s.status];
  const c = 2 * Math.PI * (R - 3);
  const caption = s.importance === "required" ? `Required${s.basis === "assumption" ? "*" : ""}` : s.importance === "plus" ? "Plus" : "";
  return (
    <Link href={`/lab/skill/${s.slug}`} aria-label={`${s.title}: ${STATUS_LABEL[s.status]}${step ? `, recommended step ${step}` : ""}`}>
      <g className="cursor-pointer">
        {s.status === "on_paper" && (
          <circle cx={s.pos.x} cy={s.pos.y} r={R + 5} fill="none" stroke={color} strokeWidth="2" strokeDasharray="4 4" />
        )}
        <circle cx={s.pos.x} cy={s.pos.y} r={R} fill="#1d1a3d" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
        <circle
          cx={s.pos.x}
          cy={s.pos.y}
          r={R - 3}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - scorePct(s) / 100)}
          transform={`rotate(-90 ${s.pos.x} ${s.pos.y})`}
        />
        <text x={s.pos.x} y={s.pos.y + 5} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">
          {s.status === "verified" ? "✓" : s.bestScore !== null ? `${s.bestScore}%` : "—"}
        </text>
        {step && (
          <g transform={`translate(${s.pos.x + R - 2}, ${s.pos.y - R + 2})`}>
            <circle r={10} fill="#f2c14e" />
            <text y={4} textAnchor="middle" fill="#14122b" fontSize="11" fontWeight="900">
              {step}
            </text>
          </g>
        )}
        <text x={s.pos.x} y={s.pos.y + R + 18} textAnchor="middle" fill="#fff" fontSize="12.5" fontWeight="700">
          {s.title}
        </text>
        <g transform={`translate(${s.pos.x}, ${s.pos.y + R + 31})`}>
          <rect x={-44} y={-9} width={88} height={17} rx={8.5} fill={color} opacity={0.22} />
          <text textAnchor="middle" y={3.5} fill={s.status === "not_proven" ? "#cfcde0" : color} fontSize="10" fontWeight="800">
            {STATUS_LABEL[s.status]}
          </text>
        </g>
        {caption && (
          <text x={s.pos.x} y={s.pos.y + R + 52} textAnchor="middle" fill={s.importance === "required" ? "#f08a5d" : "rgba(255,255,255,0.55)"} fontSize="9.5" fontWeight="700">
            {caption}
          </text>
        )}
      </g>
    </Link>
  );
}

function MiniRing({ s }: { s: SkillState }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" className="shrink-0">
      <circle cx="22" cy="22" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" strokeDasharray={s.status === "on_paper" ? "3 3" : undefined} />
      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke={STATUS_COLOR[s.status]}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - scorePct(s) / 100)}
        transform="rotate(-90 22 22)"
      />
      <text x="22" y="26" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">
        {s.status === "verified" ? "✓" : s.bestScore !== null ? `${s.bestScore}%` : "—"}
      </text>
    </svg>
  );
}
