import type { PrismaClient } from "@prisma/client";
import benchmarks from "../../../data/benchmarks/id-data-analyst.json";
import demand from "../../../data/demand/id-data-analyst.json";

// Job-market data (D16, D17). The JSON files in web/data/ are the source of truth.
// This module only loads them into the database. It never makes up a number.

export type SalaryFigure = {
  label: string;
  basis: string;
  median?: number;
  p25?: number;
  p75?: number;
  url: string;
  retrievedAt: string;
  sourceDate?: string;
  note?: string;
};
export type Salary = { status: "ok" | "none"; note: string; figures: SalaryFigure[] };
export type DemandSource = { title: string; url: string; retrievedAt: string; note?: string };

export const MARKET_FILES = [{ benchmarks, demand }];
export const BENCHMARK_WARNING = benchmarks.warning;
export const MARKET_WIDE = benchmarks.marketWide as SalaryFigure[];
export const NOT_COVERED = demand.notCoveredByJournee;

// Extra skill tags per lesson (contentRef → skill slugs). Tags never gate progress (D20).
export const LESSON_TAGS: Record<string, string[]> = {
  "statistics-basics/korelasi-kausalitas": ["analytical-thinking"],
  "analytical-thinking/hipotesis-bias": ["statistics-basics"],
  "data-visualization/memilih-grafik": ["dashboard-development"],
  "data-visualization/bercerita-data": ["business-reporting"],
  "dashboard-development/memilih-kpi": ["business-reporting"],
  "business-reporting/menulis-insight": ["real-world-project"],
  "sql-fundamentals/join-dasar": ["data-cleaning"],
};

/** Upsert role levels, skill requirements and lesson tags. Safe to run many times. */
export async function syncMarket(db: PrismaClient) {
  for (const { benchmarks: b, demand: d } of MARKET_FILES) {
    if (b.career !== d.career || b.market !== d.market) throw new Error("Benchmark and demand files disagree on career/market");
    const career = await db.career.findUniqueOrThrow({ where: { slug: b.career }, include: { skills: true } });
    const skillId = Object.fromEntries(career.skills.map((s) => [s.slug, s.id]));
    const sources = d.sources as Record<string, DemandSource>;
    const version = `benchmarks ${b.version} · demand ${d.version}`;

    for (const lvl of b.levels) {
      const level = await db.roleLevel.upsert({
        where: { careerId_market_slug: { careerId: career.id, market: b.market, slug: lvl.slug } },
        create: {
          careerId: career.id,
          market: b.market,
          slug: lvl.slug,
          title: lvl.title,
          order: lvl.order,
          summary: lvl.summary,
          dataVersion: version,
          salary: lvl.salary,
        },
        update: { title: lvl.title, order: lvl.order, summary: lvl.summary, dataVersion: version, salary: lvl.salary },
      });

      const entries = (d.levels as Record<string, { skill: string; importance: string; basis: string; sources?: string[] }[]>)[lvl.slug] ?? [];
      await db.skillRequirement.deleteMany({ where: { roleLevelId: level.id } });
      for (const e of entries) {
        if (!skillId[e.skill]) throw new Error(`Demand file names unknown skill: ${e.skill}`);
        await db.skillRequirement.create({
          data: {
            roleLevelId: level.id,
            skillId: skillId[e.skill],
            importance: e.importance as "required" | "plus",
            basis: e.basis as "market" | "assumption",
            sources: (e.sources ?? []).map((k) => {
              if (!sources[k]) throw new Error(`Demand file names unknown source: ${k}`);
              return sources[k];
            }),
          },
        });
      }
    }
  }

  for (const [ref, tags] of Object.entries(LESSON_TAGS)) {
    await db.lesson.updateMany({ where: { contentRef: ref }, data: { alsoHelps: tags } });
  }
}
