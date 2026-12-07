import "server-only";
import { db } from "./db";
import { skills as skillContent, stages as stageContent, DATA_ANALYST } from "@/content/data-analyst";
import type { StageRule, Tier } from "@/content/types";
import type { Salary } from "@/content/market";

// All derived state lives here. Nothing below is stored: status, readiness, stage and the
// recommended path are computed from raw records (claims, attempts, evidence, lesson progress)
// every time, so they can never go stale.
//
// Rules (PRODUCT_DECISIONS D14–D17):
// - Skill Lab status is proof only: Not proven → On paper (a claim) → Verified (passed test or
//   accepted evidence). "Tested, not passed" shows a failed attempt. Lessons never change it.
// - No skill is locked. Prerequisites only order the recommended path.
// - Readiness is measured against the user's target role level (Entry / Mid / Senior) in one
//   market, and always shows On paper and Verified as separate figures.

import type { ClaimSourceKey, Level, SkillStatus } from "./labels";
export type { Level, SkillStatus } from "./labels";
export { LEVEL_LABEL, STATUS_LABEL } from "./labels";

export type Importance = "required" | "plus";

export type SkillState = {
  id: string;
  slug: string;
  title: string;
  tier: Tier;
  order: number;
  pos: { x: number; y: number };
  why: string;
  /** Skills this one builds on. Guidance only, never a gate. */
  prereqs: string[];
  /** Skills that build on this one. */
  unlocks: string[];
  /** Course only. Never affects status or readiness. */
  totalLessons: number;
  doneLessons: number;
  learningPct: number;
  firstOpenLessonId: string | null;
  status: SkillStatus;
  claims: { source: ClaimSourceKey; note: string | null }[];
  verifiedBy: "test" | "evidence" | null;
  /** Initial-assessment estimate, or test-based level. */
  level: Level;
  bestScore: number | null;
  attempts: number;
  importance: Importance | null;
  basis: "market" | "assumption" | null;
  test: {
    id: string;
    title: string;
    type: string;
    difficulty: number;
    minutes: number;
    passMark: number;
    questionCount: number;
  } | null;
  cooldownUntil: Date | null;
};

export type RoleLevelInfo = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  market: string;
  dataVersion: string;
  salary: Salary | null;
};

export type Readiness = {
  roleLevel: RoleLevelInfo | null;
  requiredCount: number;
  /** % of required skills proven (passed test or accepted evidence). */
  verifiedPct: number;
  /** % of required skills you claim or have proven. Always ≥ verifiedPct. */
  onPaperPct: number;
  /** Accepted evidence points, capped at 100. */
  evidenceScore: number;
  evidence: { accepted: number; pending: number; returned: number };
  strengths: SkillState[]; // verified skills, required first
  toVerify: SkillState[]; // required skills on paper only
  gaps: SkillState[]; // required skills with no claim and no proof
  plusGaps: SkillState[];
};

export type PathStep = {
  skill: SkillState;
  kind: "gap" | "retry" | "verify" | "plus";
  reason: string;
};

export type StageState = {
  order: number;
  title: string;
  summary: string;
  milestones: { label: string; done: boolean }[];
  done: boolean;
};

export type CareerState = {
  careerId: string;
  careerSlug: string;
  careerTitle: string;
  skills: SkillState[];
  bySlug: Record<string, SkillState>;
  roleLevels: RoleLevelInfo[];
  readiness: Readiness;
  /** Recommended order of skills to work on next. A suggestion, never a gate. */
  path: PathStep[];
  recommendation: PathStep | null;
  stages: StageState[];
  currentStage: StageState;
  hasAssessment: boolean;
};

export const COOLDOWN_MINUTES = Number(process.env.RETAKE_COOLDOWN_MINUTES ?? 60);
const TIER_RANK: Record<Tier, number> = { foundation: 0, supporting: 1, advanced: 2, capstone: 3 };
const EVIDENCE_POINTS: Record<string, number> = {
  project: 20,
  experience: 20,
  certificate: 10,
  assignment: 10,
  link: 5,
};
const CAPSTONE_POINTS = 40;
const PATH_LENGTH = 4;

import { levelFromScore } from "./scoring";
export { levelFromScore };

export async function loadCareerState(
  userId: string,
  opts: { careerSlug?: string; excludeAttemptId?: string } = {},
): Promise<CareerState> {
  const careerSlug = opts.careerSlug ?? DATA_ANALYST;
  const career = await db.career.findUniqueOrThrow({
    where: { slug: careerSlug },
    include: {
      skills: {
        include: {
          requires: { include: { requiresSkill: true } },
          modules: { include: { lessons: true }, orderBy: { order: "asc" } },
          tests: { include: { _count: { select: { questions: true } } } },
        },
        orderBy: { order: "asc" },
      },
      roleLevels: { include: { requirements: true }, orderBy: { order: "asc" } },
    },
  });

  const skillIds = career.skills.map((s) => s.id);
  const [lessonProgress, attempts, evidence, assessment, user, userCareer, claims] = await Promise.all([
    db.lessonProgress.findMany({
      where: { userId, lesson: { module: { skillId: { in: skillIds } } } },
      include: { lesson: { include: { module: true } } },
    }),
    db.attempt.findMany({
      where: {
        userId,
        test: { skillId: { in: skillIds } },
        finishedAt: { not: null },
        ...(opts.excludeAttemptId ? { id: { not: opts.excludeAttemptId } } : {}),
      },
      include: { test: true },
      orderBy: { finishedAt: "desc" },
    }),
    db.evidence.findMany({ where: { userId }, include: { skills: true } }),
    db.assessmentResult.findFirst({
      where: { userId, assessment: { careerId: career.id } },
      orderBy: { createdAt: "desc" },
    }),
    db.user.findUniqueOrThrow({ where: { id: userId } }),
    db.userCareer.findUnique({ where: { userId_careerId: { userId, careerId: career.id } } }),
    db.skillClaim.findMany({ where: { userId, skillId: { in: skillIds } }, orderBy: { createdAt: "asc" } }),
  ]);

  // ---- Target role level: the user's choice, else the first level (Entry) ----
  const levelRow =
    career.roleLevels.find((l) => l.id === userCareer?.roleLevelId) ?? career.roleLevels[0] ?? null;
  const toInfo = (l: (typeof career.roleLevels)[number]): RoleLevelInfo => ({
    id: l.id,
    slug: l.slug,
    title: l.title,
    summary: l.summary,
    market: l.market,
    dataVersion: l.dataVersion,
    salary: (l.salary as Salary | null) ?? null,
  });
  const requirementBySkill = new Map((levelRow?.requirements ?? []).map((r) => [r.skillId, r]));

  const assessedLevels = (assessment?.perSkillLevels ?? {}) as Record<string, Level>;
  const acceptedEvidence = evidence.filter((e) => e.status === "accepted");

  // ---- Per-skill state ----
  const states: SkillState[] = career.skills.map((s) => {
    const content = skillContent.find((c) => c.slug === s.slug);
    const lessons = s.modules.flatMap((m) => [...m.lessons].sort((a, b) => a.order - b.order));
    const lp = lessonProgress.filter((p) => p.lesson.module.skillId === s.id);
    const doneIds = new Set(lp.filter((p) => p.state === "done").map((p) => p.lessonId));
    const at = attempts.filter((a) => a.test.skillId === s.id);
    const scores = at.map((a) => a.score ?? 0);
    const best = scores.length ? Math.max(...scores) : null;
    const passed = at.some((a) => a.passed);
    const evidenceOk = acceptedEvidence.some((e) => e.skills.some((es) => es.skillId === s.id));
    const myClaims = claims.filter((c) => c.skillId === s.id).map((c) => ({ source: c.source as ClaimSourceKey, note: c.note }));
    const status: SkillStatus =
      passed || evidenceOk ? "verified" : myClaims.length ? "on_paper" : at.length ? "attempted" : "not_proven";
    const lastFail = at[0] && at[0].passed === false ? at[0].finishedAt : null;
    const cooldownUntil =
      lastFail && COOLDOWN_MINUTES > 0 ? new Date(lastFail.getTime() + COOLDOWN_MINUTES * 60_000) : null;
    const req = requirementBySkill.get(s.id);
    const test = s.tests[0];
    return {
      id: s.id,
      slug: s.slug,
      title: s.title,
      tier: s.tier as Tier,
      order: s.order,
      pos: content?.pos ?? { x: 0, y: 0 },
      why: content?.why ?? "",
      prereqs: s.requires.map((p) => p.requiresSkill.slug),
      unlocks: [],
      totalLessons: lessons.length,
      doneLessons: doneIds.size,
      learningPct: lessons.length ? Math.round((doneIds.size / lessons.length) * 100) : 0,
      firstOpenLessonId: lessons.find((l) => !doneIds.has(l.id))?.id ?? lessons[0]?.id ?? null,
      status,
      claims: myClaims,
      verifiedBy: passed ? "test" : evidenceOk ? "evidence" : null,
      level: status === "verified" ? "proficient" : best !== null ? levelFromScore(best) : (assessedLevels[s.slug] ?? "not_assessed"),
      bestScore: best,
      attempts: at.length,
      importance: (req?.importance as Importance | undefined) ?? null,
      basis: (req?.basis as "market" | "assumption" | undefined) ?? null,
      test: test
        ? {
            id: test.id,
            title: test.title,
            type: test.type,
            difficulty: test.difficulty,
            minutes: test.minutes,
            passMark: test.passMark,
            questionCount: test._count.questions,
          }
        : null,
      cooldownUntil: cooldownUntil && cooldownUntil > new Date() ? cooldownUntil : null,
    };
  });
  const bySlug = Object.fromEntries(states.map((s) => [s.slug, s]));
  for (const s of states) for (const p of s.prereqs) bySlug[p]?.unlocks.push(s.slug);

  // ---- Readiness against the target role level ----
  const required = states.filter((s) => s.importance === "required");
  const pct = (n: number) => (required.length ? Math.round((n / required.length) * 100) : 0);
  const capstone = states.find((s) => s.tier === "capstone");
  const evidencePoints = acceptedEvidence.reduce((sum, e) => {
    const isCapstone = e.type === "project" && capstone && e.skills.some((es) => es.skillId === capstone.id);
    return sum + (isCapstone ? CAPSTONE_POINTS : (EVIDENCE_POINTS[e.type] ?? 0));
  }, 0);
  const byImportance = (a: SkillState, b: SkillState) =>
    Number(b.importance === "required") - Number(a.importance === "required") || a.order - b.order;
  const readiness: Readiness = {
    roleLevel: levelRow ? toInfo(levelRow) : null,
    requiredCount: required.length,
    verifiedPct: pct(required.filter((s) => s.status === "verified").length),
    onPaperPct: pct(required.filter((s) => s.status === "verified" || s.status === "on_paper").length),
    evidenceScore: Math.min(100, evidencePoints),
    evidence: {
      accepted: acceptedEvidence.length,
      pending: evidence.filter((e) => e.status === "pending").length,
      returned: evidence.filter((e) => e.status === "returned").length,
    },
    strengths: states.filter((s) => s.status === "verified").sort(byImportance),
    toVerify: required.filter((s) => s.status === "on_paper"),
    gaps: required.filter((s) => s.status === "not_proven" || s.status === "attempted"),
    plusGaps: states.filter((s) => s.importance === "plus" && s.status !== "verified"),
  };

  // ---- Recommended path (a suggestion, never a gate) ----
  // Order: required gaps first, then required skills to verify, then "plus" skills.
  // Inside each group: skills whose foundations you already have (on paper or verified)
  // come first, then lower tiers, then skills that more other skills build on.
  const covered = (slug: string) => ["verified", "on_paper"].includes(bySlug[slug]?.status ?? "");
  const descendants = (slug: string, seen = new Set<string>()): number => {
    for (const u of bySlug[slug]?.unlocks ?? []) if (!seen.has(u)) { seen.add(u); descendants(u, seen); }
    return seen.size;
  };
  const rank = (s: SkillState) =>
    s.importance === "required" && s.status !== "on_paper" ? 0 : s.importance === "required" ? 1 : s.importance === "plus" ? 2 : 3;
  const levelName = levelRow ? `${levelRow.title.toLowerCase()} ${career.title} roles` : `${career.title} roles`;
  const candidates = states
    .filter((s) => s.status !== "verified" && s.importance !== null)
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        Number(b.prereqs.every(covered)) - Number(a.prereqs.every(covered)) ||
        TIER_RANK[a.tier] - TIER_RANK[b.tier] ||
        descendants(b.slug) - descendants(a.slug) ||
        a.order - b.order,
    );
  const path: PathStep[] = candidates.slice(0, PATH_LENGTH).map((s) => {
    const missing = s.prereqs.filter((p) => !covered(p)).map((p) => bySlug[p]?.title);
    const buildsOn = missing.length ? ` It builds on ${missing.join(" and ")}, which you may want to look at first.` : "";
    if (s.status === "on_paper") {
      const src = s.claims.map((c) => (c.source === "cv" ? "CV" : c.source === "self" ? "own claim" : "counselor chat")).join(" and ");
      return { skill: s, kind: "verify", reason: `On paper from your ${src}. Take the test to make it Verified.` };
    }
    if (s.status === "attempted" && s.test) {
      return {
        skill: s,
        kind: "retry",
        reason: `Required for ${levelName}. Your best score is ${s.bestScore}%; ${s.test.passMark}% verifies it.${buildsOn}`,
      };
    }
    if (s.importance === "plus") return { skill: s, kind: "plus", reason: `A plus for ${levelName}.${buildsOn}` };
    return { skill: s, kind: "gap", reason: `Required for ${levelName}, and you have no claim or proof yet.${buildsOn}` };
  });

  // ---- Roadmap stages ----
  const acceptedTypes = acceptedEvidence.map((e) => e.type);
  const capstoneAccepted = capstone ? acceptedEvidence.some((e) => e.skills.some((es) => es.skillId === capstone.id)) : false;
  const evalRule = (rule: StageRule): boolean[] => {
    switch (rule.kind) {
      case "career_chosen":
        return [true, true];
      case "skills_completed":
        return rule.skills.map((sl) => bySlug[sl]?.status === "verified");
      case "evidence":
        return [capstoneAccepted, acceptedEvidence.length >= 1 + rule.extra];
      case "experience":
        return [acceptedTypes.filter((t) => t === "experience").length >= rule.count];
      case "profile_ready":
        return [Boolean(user.name && user.educationLevel && acceptedEvidence.length > 0), readiness.verifiedPct >= rule.readiness];
    }
  };
  const stages: StageState[] = stageContent.map((st) => {
    const flags = evalRule(st.rule);
    return {
      order: st.order,
      title: st.title,
      summary: st.summary,
      milestones: st.milestones.map((label, i) => ({ label, done: flags[i] ?? false })),
      done: flags.every(Boolean),
    };
  });
  const currentStage = stages.find((s) => !s.done) ?? stages[stages.length - 1];

  return {
    careerId: career.id,
    careerSlug: career.slug,
    careerTitle: career.title,
    skills: states,
    bySlug,
    roleLevels: career.roleLevels.map(toInfo),
    readiness,
    path,
    recommendation: path[0] ?? null,
    stages,
    currentStage,
    hasAssessment: Boolean(assessment),
  };
}
