import { notFound } from "next/navigation";
import { requireLearner } from "@/lib/current";
import { AppShell } from "@/components/AppShell";
import { CourseView } from "@/components/CourseView";

export default async function CourseSkillPage({ params }: { params: Promise<{ skill: string }> }) {
  const { skill } = await params;
  const { user, state } = await requireLearner();
  const selected = state.bySlug[skill];
  if (!selected) notFound();
  return (
    <AppShell user={user} active="course" careerTitle={state.careerTitle}>
      <CourseView state={state} userId={user.id} selected={selected} />
    </AppShell>
  );
}
