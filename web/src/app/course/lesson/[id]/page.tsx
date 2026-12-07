import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { lessonContent } from "@/content/data-analyst";
import { AppShell } from "@/components/AppShell";
import { LessonCheck } from "./LessonCheck";
import { SkillTags } from "@/components/CourseView";

// Lesson player (APP_SPEC §5.14): content, knowledge check, mark complete, next lesson.

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, state } = await requireLearner();
  const lesson = await db.lesson.findUnique({
    where: { id },
    include: { module: { include: { skill: true } }, progress: { where: { userId: user.id } } },
  });
  if (!lesson) notFound();
  const content = lessonContent(lesson.contentRef);
  if (!content) notFound();

  const skill = lesson.module.skill;
  const ordered = await db.lesson.findMany({
    where: { module: { skillId: skill.id } },
    orderBy: [{ module: { order: "asc" } }, { order: "asc" }],
    select: { id: true },
  });
  const idx = ordered.findIndex((l) => l.id === lesson.id);
  const nextId = ordered[idx + 1]?.id ?? null;
  const s = state.bySlug[skill.slug];
  const done = lesson.progress[0]?.state === "done";

  return (
    <AppShell user={user} active="course" careerTitle={state.careerTitle}>
      <article className="mx-auto max-w-2xl">
        <nav className="text-sm text-white/60">
          <Link href={`/course/${skill.slug}`} className="hover:text-white">
            ← {skill.title}
          </Link>{" "}
          › {lesson.module.title} › Lesson {idx + 1} of {ordered.length}
        </nav>
        <div className="mt-4 flex items-center gap-2 text-xs">
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-bold capitalize">{lesson.type}</span>
          <span className="text-white/60">⏱ {lesson.minutes} min</span>
          {done && <span className="rounded-full bg-status-completed/20 px-2.5 py-0.5 font-bold text-status-completed">✓ Done</span>}
        </div>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{content.title}</h1>
        <SkillTags slugs={[skill.slug, ...lesson.alsoHelps]} state={state} />

        <div className="mt-6 space-y-4 leading-relaxed text-white/85">
          {content.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {content.code && (
          <pre className="mt-5 overflow-x-auto rounded-xl bg-black/40 p-4 text-sm text-sun">
            <code>{content.code}</code>
          </pre>
        )}

        <LessonCheck
          lessonId={lesson.id}
          check={content.check}
          alreadyDone={done}
          nextHref={nextId ? `/course/lesson/${nextId}` : null}
          testHref={s?.test ? `/lab/skill/${skill.slug}` : null}
          isLast={!nextId}
        />
      </article>
    </AppShell>
  );
}
