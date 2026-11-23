import "server-only";
import { db } from "./db";
import { skills as skillContent, stages as stageContent, DATA_ANALYST } from "@/content/data-analyst";
import type { StageRule, Tier } from "@/content/types";

// All of APP_SPEC §7 lives here. Nothing below is stored in the database:
// status, %, level, readiness, stage and recommendation are DERIVED from raw records
// (lesson progress, attempts, evidence, assessment) every time, so they can never go stale.

import type { Level, SkillStatus } from "./labels";
export type { Level, SkillStatus } from "./labels";
export { LEVEL_LABEL, STATUS_LABEL } from "./labels";

export type SkillState = {
  id: string;
  slug: string;
  title: string;
  tier: Tier;
  order: number;
  pos: { x: number; y: number };
  why: string;
  prereqs: string[];
  unlocks: string[];
  totalLessons: number;
  doneLessons: number;
  learningPct: number;
  status: SkillStatus;
  level: Level;
  completedBy: "test" | "evidence" | null;
  bestScore: number | null;
  attempts: number;
  prereqsMet: boolean;
  missingPrereqs: string[];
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
  firstOpenLessonId: string | null;
};

export type Readiness = { knowledge: number; ability: number; evidence: number; total: number };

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
  readiness: Readiness;
  recommendation: { skill: SkillState; reason: string } | null;
  stages: StageState[];
  currentStage: StageState;
  hasAssessment: boolean;
};

export const COOLDOWN_MINUTES = Number(process.env.RETAKE_COOLDOWN_MINUTES ?? 60);
const TIER_RANK: Record<Tier, number> = { foundation: 0, supporting: 1, advanced: 2, capstone: 3 };
const LEVEL_KNOWLEDGE: Record<Level, number> = { not_assessed: 0, beginner: 20, developing: 50, proficient: 80 };
const EVIDENCE_POINTS: Record<string, number> = {
  project: 20,
  experience: 20,
  certificate: 10,
  assignment: 10,
  link: 5,
};
const CAPSTONE_POINTS = 40;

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
    },
  });

  const skillIds = career.skills.map((s) => s.id);
  const [lessonProgress, attempts, evidence, assessment, user] = await Promise.all([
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
    db.evidence.findMany({ where: { userId }, include: { skills: { include: { skill: true } } } }),
    db.assessmentResult.findFirst({
      where: { userId, assessment: { careerId: career.id } },
      orderBy: { createdAt: "desc" },
    }),
    db.user.findUniqueOrThrow({ where: { id: userId } }),
  ]);

  const assessedLevels = (assessment?.perSkillLevels ?? {}) as Record<string, Level>;
  const acceptedEvidence = evidence.filter((e) => e.status === "accepted");

  // ---- Pass 1: raw facts per skill ----
  type Raw = {
    s: (typeof career.skills)[number];
    total: number;
    done: number;
    started: boolean;
    best: number | null;
    attemptCount: number;
    passed: boolean;
    evidenceOk: boolean;
    lastFail: Date | null;
    firstOpenLessonId: string | null;
  };
  const raw: Raw[] = career.skills.map((s) => {
    const lessons = s.modules.flatMap((m) => m.lessons.sort((a, b) => a.order - b.order));
    const lp = lessonProgress.filter((p) => p.lesson.module.skillId === s.id);
    const doneIds = new Set(lp.filter((p) => p.state === "done").map((p) => p.lessonId));
    const at = attempts.filter((a) => a.test.skillId === s.id);
    const scores = at.map((a) => a.score ?? 0);
    return {
      s,
      total: lessons.length,
      done: doneIds.size,
      started: lp.length > 0 || at.length > 0,
      best: scores.length ? Math.max(...scores) : null,
      attemptCount: at.length,
      passed: at.some((a) => a.passed),
      evidenceOk: acceptedEvidence.some((e) => e.skills.some((es) => es.skillId === s.id)),
      // cooldown only applies when the most recent attempt failed
      lastFail: at[0] && at[0].passed === false ? at[0].finishedAt : null,
      firstOpenLessonId: lessons.find((l) => !doneIds.has(l.id))?.id ?? lessons[0]?.id ?? null,
    };
  });

  const completedSlugs = new Set(raw.filter((r) => r.passed || r.evidenceOk).map((r) => r.s.slug));

  // ---- Pass 2: derived state ----
  const states: SkillState[] = raw.map((r) => {
    const content = skillContent.find((c) => c.slug === r.s.slug);
    const prereqs = r.s.requires.map((p) => p.requiresSkill.slug);
    const missing = prereqs.filter((p) => !completedSlugs.has(p));
    const completed = completedSlugs.has(r.s.slug);
    const status: SkillStatus = completed
      ? "completed"
      : missing.length > 0
        ? "locked"
        : r.started
          ? "in_progress"
          : "available";
    const level: Level = completed
      ? "proficient"
      : r.best !== null
        ? levelFromScore(r.best)
        : (assessedLevels[r.s.slug] ?? "not_assessed");
    const test = r.s.tests[0];
    const cooldownUntil =
      r.lastFail && COOLDOWN_MINUTES > 0 ? new Date(r.lastFail.getTime() + COOLDOWN_MINUTES * 60_000) : null;
    return {
      id: r.s.id,
      slug: r.s.slug,
      title: r.s.title,
      tier: r.s.tier as Tier,
      order: r.s.order,
      pos: content?.pos ?? { x: 0, y: 0 },
      why: content?.why ?? "",
      prereqs,
      unlocks: [],
      totalLessons: r.total,
      doneLessons: r.done,
      learningPct: r.total ? Math.round((r.done / r.total) * 100) : 0,
      status,
      level,
      completedBy: r.passed ? "test" : r.evidenceOk ? "evidence" : null,
      bestScore: r.best,
      attempts: r.attemptCount,
      prereqsMet: missing.length === 0,
      missingPrereqs: missing,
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
      firstOpenLessonId: r.firstOpenLessonId,
    };
  });
  const bySlug = Object.fromEntries(states.map((s) => [s.slug, s]));
  for (const s of states) for (const p of s.prereqs) bySlug[p]?.unlocks.push(s.slug);

  // ---- Readiness (D12): 30% knowledge, 40% ability, 30% evidence ----
  const knowledge = Math.round(
    states.reduce((sum, s) => {
      const assessed = LEVEL_KNOWLEDGE[(assessedLevels[s.slug] as Level) ?? "not_assessed"] ?? 0;
      return sum + (s.status === "completed" ? 100 : Math.max(s.learningPct, assessed));
    }, 0) / Math.max(states.length, 1),
  );
  const ability = Math.round((states.filter((s) => s.status === "completed").length / Math.max(states.length, 1)) * 100);
  const capstone = states.find((s) => s.tier === "capstone");
  const evidencePoints = acceptedEvidence.reduce((sum, e) => {
    const isCapstone = e.type === "project" && capstone && e.skills.some((es) => es.skillId === capstone.id);
    return sum + (isCapstone ? CAPSTONE_POINTS : (EVIDENCE_POINTS[e.type] ?? 0));
  }, 0);
  const evidenceScore = Math.min(100, evidencePoints);
  const readiness: Readiness = {
    knowledge,
    ability,
    evidence: evidenceScore,
    total: Math.round(0.3 * knowledge + 0.4 * ability + 0.3 * evidenceScore),
  };

  // ---- Recommendation (§7 rule 7) ----
  const descendants = (slug: string, seen = new Set<string>()): number => {
    for (const u of bySlug[slug]?.unlocks ?? []) if (!seen.has(u)) { seen.add(u); descendants(u, seen); }
    return seen.size;
  };
  const candidates = states
    .filter((s) => s.status === "available" || s.status === "in_progress")
    .sort(
      (a, b) =>
        Number(b.status === "in_progress") - Number(a.status === "in_progress") ||
        TIER_RANK[a.tier] - TIER_RANK[b.tier] ||
        descendants(b.slug) - descendants(a.slug) ||
        a.order - b.order,
    );
  const top = candidates[0];
  let recommendation: CareerState["recommendation"] = null;
  if (top) {
    const unlockNames = top.unlocks.map((u) => bySlug[u]?.title).filter(Boolean);
    const unlockText = unlockNames.length ? ` Completing it unlocks ${unlockNames.join(" and ")}.` : "";
    const reason =
      top.status === "in_progress"
        ? top.learningPct >= 100
          ? `You've finished the lessons. Take the skill test to verify it.${unlockText}`
          : `You're ${top.learningPct}% through the lessons.${unlockText}`
        : `It's available now and it's a ${top.tier} skill, so it supports what comes later.${unlockText}`;
    recommendation = { skill: top, reason };
  }

  // ---- Roadmap stages (§7 rule 8) ----
  const acceptedTypes = acceptedEvidence.map((e) => e.type);
  const capstoneAccepted = capstone ? acceptedEvidence.some((e) => e.skills.some((es) => es.skillId === capstone.id)) : false;
  const evalRule = (rule: StageRule): boolean[] => {
    switch (rule.kind) {
      case "career_chosen":
        return [true, true];
      case "skills_completed":
        return rule.skills.map((sl) => bySlug[sl]?.status === "completed");
      case "evidence":
        return [capstoneAccepted, acceptedEvidence.length >= 1 + rule.extra];
      case "experience":
        return [acceptedTypes.filter((t) => t === "experience").length >= rule.count];
      case "profile_ready":
        return [Boolean(user.name && user.educationLevel && acceptedEvidence.length > 0), readiness.total >= rule.readiness];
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
    readiness,
    recommendation,
    stages,
    currentStage,
    hasAssessment: Boolean(assessment),
  };
}
