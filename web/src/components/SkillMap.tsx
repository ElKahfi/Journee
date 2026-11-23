import Link from "next/link";
import type { CareerState, SkillState } from "@/lib/progress";
import { STATUS_COLOR, StatusChip } from "./ui";
import { STATUS_LABEL, TIER_LABEL } from "@/lib/labels";

// Skill map (APP_SPEC §5.9). Desktop: SVG graph. Mobile: list grouped by tier.
// Node = ring fill (learning %) + ring colour (status) + ✓ when Completed (D2).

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

export function SkillMap({ state }: { state: CareerState }) {
  const rec = state.recommendation?.skill.slug;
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
          {edges.map(({ from, to }) => {
            const met = from.status === "completed";
            const onRec = to.slug === rec;
            return (
              <path
                key={`${from.slug}-${to.slug}`}
                d={edgePath(from, to)}
                fill="none"
                stroke={onRec ? "#f2c14e" : met ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.3)"}
                strokeWidth={onRec ? 2.5 : 1.5}
                strokeDasharray={met ? undefined : "5 5"}
              />
            );
          })}
          {state.skills.map((s) => (
            <Node key={s.slug} s={s} recommended={s.slug === rec} />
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
                      className={`flex items-center gap-3 rounded-xl border bg-card p-3 ${s.slug === rec ? "border-sun" : "border-white/10"}`}
                    >
                      <MiniRing s={s} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{s.title}</span>
                        <span className="block text-xs text-white/60">
                          {s.missingPrereqs.length
                            ? `Unlocks after: ${s.missingPrereqs.map((p) => state.bySlug[p]?.title).join(", ")}`
                            : s.prereqs.length
                              ? `Prerequisite: ${s.prereqs.map((p) => state.bySlug[p]?.title).join(", ")} ✓`
                              : "No prerequisites"}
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

function Node({ s, recommended }: { s: SkillState; recommended: boolean }) {
  const color = STATUS_COLOR[s.status];
  const c = 2 * Math.PI * (R - 3);
  const caption = s.missingPrereqs.length
    ? `Requires: ${s.missingPrereqs.length > 1 ? `${s.missingPrereqs.length} skills` : titleCase(s.missingPrereqs[0])}`
    : s.prereqs.length
      ? `Prerequisite met ✓`
      : "";
  return (
    <Link href={`/lab/skill/${s.slug}`} aria-label={`${s.title}: ${STATUS_LABEL[s.status]}, ${s.learningPct}% learned`}>
      <g className="cursor-pointer" opacity={s.status === "locked" ? 0.75 : 1}>
        {recommended && <circle cx={s.pos.x} cy={s.pos.y} r={R + 7} fill="none" stroke="#f2c14e" strokeWidth="2" strokeDasharray="3 4" />}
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
          strokeDashoffset={c * (1 - (s.status === "completed" ? 100 : s.learningPct) / 100)}
          transform={`rotate(-90 ${s.pos.x} ${s.pos.y})`}
        />
        <text x={s.pos.x} y={s.pos.y + 5} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">
          {s.status === "completed" ? "✓" : `${s.learningPct}%`}
        </text>
        <text x={s.pos.x} y={s.pos.y + R + 18} textAnchor="middle" fill="#fff" fontSize="12.5" fontWeight="700">
          {s.title}
        </text>
        <g transform={`translate(${s.pos.x}, ${s.pos.y + R + 31})`}>
          <rect x={-38} y={-9} width={76} height={17} rx={8.5} fill={color} opacity={s.status === "locked" ? 0.35 : 0.22} />
          <text textAnchor="middle" y={3.5} fill={s.status === "locked" ? "#cfcde0" : color} fontSize="10" fontWeight="800">
            {STATUS_LABEL[s.status]}
          </text>
        </g>
        {caption && (
          <text x={s.pos.x} y={s.pos.y + R + 52} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9.5">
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
      <circle cx="22" cy="22" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke={STATUS_COLOR[s.status]}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - (s.status === "completed" ? 100 : s.learningPct) / 100)}
        transform="rotate(-90 22 22)"
      />
      <text x="22" y="26" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">
        {s.status === "completed" ? "✓" : `${s.learningPct}%`}
      </text>
    </svg>
  );
}

function titleCase(slug: string) {
  return slug
    .split("-")
    .map((w) => (w === "sql" ? "SQL" : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}
