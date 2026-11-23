import type { Level } from "./labels";

// Score → level thresholds (APP_SPEC §7 rule 3). Shared by assessment and tests.
export function levelFromScore(score: number): Level {
  if (score >= 70) return "proficient";
  if (score >= 40) return "developing";
  return "beginner";
}
