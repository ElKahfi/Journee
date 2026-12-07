import type { RoleLevelInfo } from "@/lib/progress";
import { setRoleLevel } from "@/app/actions/claims";
import { BENCHMARK_WARNING } from "@/content/market";

// Target role level picker with the pay benchmark for each level (D16, D17).

const rp = (n: number) => `Rp ${(n / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 0 })} jt`;

export function RoleLevelPicker({ levels, currentId, back }: { levels: RoleLevelInfo[]; currentId?: string; back: string }) {
  if (!levels.length) return <p className="text-sm text-white/60">No role levels for this career yet.</p>;
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        {levels.map((l) => {
          const active = l.id === currentId;
          const fig = l.salary?.status === "ok" ? l.salary.figures[0] : null;
          return (
            <form key={l.id} action={setRoleLevel}>
              <input type="hidden" name="roleLevelId" value={l.id} />
              <input type="hidden" name="back" value={back} />
              <button
                className={`h-full w-full rounded-xl border p-4 text-left text-sm ${
                  active ? "border-sun bg-sun/10" : "border-white/15 bg-card-2 hover:border-white/40"
                }`}
                aria-pressed={active}
              >
                <span className="flex items-center justify-between">
                  <span className="font-bold">{l.title}</span>
                  {active && <span className="text-xs font-bold text-sun">✓ Target</span>}
                </span>
                <span className="mt-1 block text-xs text-white/65">{l.summary}</span>
                <span className="mt-3 block text-xs">
                  {fig ? (
                    <>
                      <span className="font-bold text-white">
                        {fig.median ? `Median ${rp(fig.median)}/year` : ""}
                        {fig.p25 && fig.p75 ? ` (middle half ${rp(fig.p25)}–${rp(fig.p75)})` : ""}
                      </span>
                      <span className="block text-white/50">
                        {fig.label} · {fig.basis} · read {fig.retrievedAt}
                      </span>
                    </>
                  ) : (
                    <span className="text-white/55">No pay benchmark yet.</span>
                  )}
                </span>
              </button>
            </form>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-white/50">
        Indonesia only. {BENCHMARK_WARNING}{" "}
        {levels
          .flatMap((l) => (l.salary?.status === "ok" ? l.salary.figures : []))
          .map((f) => (
            <a key={f.url} href={f.url} target="_blank" rel="noreferrer" className="mr-2 underline">
              {f.label}
            </a>
          ))}
      </p>
    </div>
  );
}
