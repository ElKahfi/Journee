import { LEVEL_LABEL, STATUS_LABEL, type Level, type SkillStatus } from "@/lib/labels";

// Shared building blocks for the logged-in (dark) app.

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-sun px-5 py-2.5 text-sm font-bold text-ink hover:bg-sun-dark disabled:cursor-not-allowed disabled:opacity-50",
  accent:
    "inline-flex items-center justify-center gap-2 rounded-full bg-ember px-5 py-2.5 text-sm font-bold text-white hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50",
  ghostLight:
    "inline-flex items-center justify-center gap-2 rounded-full border border-indigo/30 px-5 py-2.5 text-sm font-bold text-indigo hover:bg-lavender disabled:cursor-not-allowed disabled:opacity-50",
};

export const card = "rounded-2xl border border-white/10 bg-card p-5";

export const STATUS_COLOR: Record<SkillStatus, string> = {
  verified: "#3fbf7f",
  on_paper: "#8b8ff0",
  attempted: "#f2c14e",
  not_proven: "#6b6a7d",
};

export function StatusChip({ status }: { status: SkillStatus }) {
  const cls: Record<SkillStatus, string> = {
    verified: "bg-status-completed/20 text-status-completed",
    on_paper: "border border-dashed border-status-available/70 text-status-available",
    attempted: "bg-status-progress/20 text-status-progress",
    not_proven: "bg-white/10 text-white/60",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${cls[status]}`}>
      {status === "verified" && "✓ "}
      {STATUS_LABEL[status]}
    </span>
  );
}

export function ImportanceChip({ importance, basis }: { importance: "required" | "plus" | null; basis?: "market" | "assumption" | null }) {
  if (!importance) return null;
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
        importance === "required" ? "bg-ember/25 text-ember" : "bg-white/10 text-white/70"
      }`}
      title={basis === "market" ? "Backed by job postings" : basis === "assumption" ? "Journee assumption, not yet backed by market data" : undefined}
    >
      {importance === "required" ? "Required" : "Plus"}
      {basis === "assumption" ? "*" : ""}
    </span>
  );
}

export function LevelChip({ level }: { level: Level }) {
  return (
    <span className="inline-flex rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-white/80">
      {LEVEL_LABEL[level]}
    </span>
  );
}

export function Ring({
  pct,
  size = 72,
  stroke = 7,
  color = "#f2c14e",
  label,
  sub,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
  sub?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(100, Math.max(0, pct)) / 100)}
        />
      </svg>
      <span className="absolute text-center leading-tight">
        <span className="block font-extrabold" style={{ fontSize: size / 4.2 }}>
          {label ?? `${pct}%`}
        </span>
        {sub && <span className="block text-[10px] text-white/60">{sub}</span>}
      </span>
    </div>
  );
}

export function Bar({ pct, color = "bg-sun", label }: { pct: number; color?: string; label?: string }) {
  return (
    <div>
      {label && (
        <div className="mb-1 flex justify-between text-xs text-white/70">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}

export function PageTitle({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) {
  return (
    <div className="mb-6">
      {eyebrow && <p className="text-xs font-bold uppercase tracking-widest text-sun">{eyebrow}</p>}
      <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{title}</h1>
      {sub && <p className="mt-2 max-w-3xl text-sm text-white/70">{sub}</p>}
    </div>
  );
}
