import "server-only";
import { redirect } from "next/navigation";
import { db } from "./db";
import { requireUser } from "./auth";
import { loadCareerState } from "./progress";

// Logged-in page helper: the user plus their active career's derived state.
// No active career yet → send them to choose one.
export async function requireLearner() {
  const user = await requireUser();
  const active = await db.userCareer.findFirst({
    where: { userId: user.id, state: "active" },
    include: { career: true },
  });
  if (!active) redirect("/careers");
  const state = await loadCareerState(user.id, { careerSlug: active.career.slug });
  return { user, state };
}
