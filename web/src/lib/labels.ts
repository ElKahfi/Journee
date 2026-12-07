// Labels shared by server and client code (no server-only imports here).
// Skill Lab status (D14): proof only. Course learning never changes it.
export type SkillStatus = "not_proven" | "on_paper" | "attempted" | "verified";
export type Level = "not_assessed" | "beginner" | "developing" | "proficient";

export const LEVEL_LABEL: Record<Level, string> = {
  not_assessed: "Not assessed",
  beginner: "Beginner",
  developing: "Developing",
  proficient: "Proficient",
};

export const STATUS_LABEL: Record<SkillStatus, string> = {
  not_proven: "Not proven",
  on_paper: "On paper",
  attempted: "Tested, not passed",
  verified: "Verified",
};

export const STATUS_HINT: Record<SkillStatus, string> = {
  not_proven: "No claim and no proof yet.",
  on_paper: "You claim it (CV, yourself, or the counselor). Not proven yet.",
  attempted: "You took the test but did not reach the pass mark yet.",
  verified: "Proven by a passed test or accepted evidence.",
};

export type ClaimSourceKey = "cv" | "self" | "counselor";
export const CLAIM_SOURCE_LABEL: Record<ClaimSourceKey, string> = {
  cv: "your CV",
  self: "your own declaration",
  counselor: "a counselor chat",
};

export const IMPORTANCE_LABEL = { required: "Required", plus: "Plus" } as const;

export const TIER_LABEL = {
  foundation: "Foundation",
  supporting: "Supporting",
  advanced: "Advanced",
  capstone: "Capstone",
} as const;

export const TEST_TYPE_LABEL: Record<string, string> = {
  mcq: "Quiz",
  practical: "Practical",
  case_study: "Case study",
  project: "Project (evidence review)",
};
