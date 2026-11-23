import { requireLearner } from "@/lib/current";
import { AppShell } from "@/components/AppShell";
import { CourseView } from "@/components/CourseView";

export const metadata = { title: "Course — Journee" };

export default async function CoursePage() {
  const { user, state } = await requireLearner();
  return (
    <AppShell user={user} active="course" careerTitle={state.careerTitle}>
      <CourseView state={state} userId={user.id} selected={null} />
    </AppShell>
  );
}
