import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Logo } from "@/components/Logo";
import { QuestionRunner } from "@/components/QuestionRunner";
import { submitAssessment } from "@/app/actions/assessment";

// Assessment question runner (APP_SPEC §5.7). No right/wrong feedback until the result.

export default async function AssessmentRun({ params }: { params: Promise<{ career: string }> }) {
  const user = await requireUser();
  const { career: slug } = await params;
  const assessment = await db.assessment.findFirst({
    where: { career: { slug } },
    orderBy: { version: "desc" },
    include: { questions: { include: { skill: true }, orderBy: { order: "asc" } } },
  });
  if (!assessment) notFound();

  return (
    <div className="min-h-dvh bg-navy text-white">
      <header className="bg-indigo">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo />
          <span className="text-sm text-white/70">Initial Career Assessment</span>
        </div>
      </header>
      <main className="px-4 py-8">
        <QuestionRunner
          questions={assessment.questions.map((q) => ({
            id: q.id,
            prompt: q.prompt,
            options: q.options as string[],
            skillTitle: q.skill.title,
          }))}
          action={submitAssessment}
          hidden={{ career: slug }}
          withConfidence
          draftKey={`journee-assessment-${user.id}-${slug}`}
          exitHref="/lab"
          submitLabel="See my result"
        />
      </main>
    </div>
  );
}
