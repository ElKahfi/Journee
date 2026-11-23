// Labels shared by server and client code (no server-only imports here).
export type SkillStatus = "locked" | "available" | "in_progress" | "completed";
export type Level = "not_assessed" | "beginner" | "developing" | "proficient";

export const LEVEL_LABEL: Record<Level, string> = {
  not_assessed: "Not assessed",
  beginner: "Beginner",
  developing: "Developing",
  proficient: "Proficient",
};

export const STATUS_LABEL: Record<SkillStatus, string> = {
  locked: "Locked",
  available: "Available",
  in_progress: "In Progress",
  completed: "Completed",
};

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
