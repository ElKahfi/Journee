// Seed: loads all content into the database and creates demo accounts.
// Run with: npx prisma db seed   (this RESETS content and demo users)
//
// Demo accounts (test values for local/demo use only):
//   learner : demo@journee.id     / journee123   (progress matches the Figma skill map)
//   reviewer: reviewer@journee.id / journee123   (can accept/return evidence at /review)

import { PrismaClient } from "@prisma/client";
import { careers } from "../src/content/careers";
import { assessmentQuestions, skills, stages, DATA_ANALYST } from "../src/content/data-analyst";
import { hashPassword } from "../src/lib/password";
import { shuffleQuestion } from "../src/content/shuffle";
import { syncMarket } from "../src/content/market";

const db = new PrismaClient();

async function main() {
  // Reset content (cascades to skills, lessons, tests, questions, progress) and demo users.
  await db.user.deleteMany({ where: { email: { in: ["demo@journee.id", "reviewer@journee.id"] } } });
  await db.career.deleteMany({});

  // Careers
  for (const c of careers) {
    await db.career.create({
      data: { slug: c.slug, title: c.title, summary: c.summary, status: c.status },
    });
  }
  const da = await db.career.findUniqueOrThrow({ where: { slug: DATA_ANALYST } });

  // Skills, modules, lessons, tests, questions
  const skillId: Record<string, string> = {};
  for (const s of skills) {
    const created = await db.skill.create({
      data: { careerId: da.id, slug: s.slug, title: s.title, tier: s.tier, order: s.order },
    });
    skillId[s.slug] = created.id;

    for (const [mi, m] of s.modules.entries()) {
      await db.module.create({
        data: {
          skillId: created.id,
          title: m.title,
          order: mi + 1,
          lessons: {
            create: m.lessons.map((l, li) => ({
              type: l.type,
              title: l.title,
              minutes: l.minutes,
              contentRef: `${s.slug}/${l.slug}`,
              order: li + 1,
            })),
          },
        },
      });
    }

    await db.test.create({
      data: {
        skillId: created.id,
        title: s.test.title,
        type: s.test.type,
        difficulty: s.test.difficulty,
        minutes: s.test.minutes,
        passMark: 70,
        questions: {
          create: s.test.questions.map(shuffleQuestion).map((q, qi) => ({
            skillId: created.id,
            type: "mcq",
            prompt: q.prompt,
            options: q.options,
            answerKey: q.answer,
            explanation: q.explanation,
            order: qi + 1,
          })),
        },
      },
    });
  }

  for (const s of skills) {
    for (const p of s.prereqs) {
      await db.skillPrereq.create({ data: { skillId: skillId[s.slug], requiresSkillId: skillId[p] } });
    }
  }

  // Initial assessment
  await db.assessment.create({
    data: {
      careerId: da.id,
      version: 1,
      questions: {
        create: assessmentQuestions.map(shuffleQuestion).map((q, i) => ({
          skillId: skillId[q.skill],
          type: "mcq",
          prompt: q.prompt,
          options: q.options,
          answerKey: q.answer,
          explanation: q.explanation,
          order: i + 1,
        })),
      },
    },
  });

  // Roadmap stages
  for (const st of stages) {
    await db.roadmapStage.create({
      data: { careerId: da.id, order: st.order, title: st.title, doneRule: st.rule },
    });
  }

  // Job market: role levels, skill demand, lesson tags (data/benchmarks, data/demand)
  await syncMarket(db);

  // ---- Demo learner: state matches the Figma skill map ----
  const demo = await db.user.create({
    data: {
      name: "Alya Putri",
      email: "demo@journee.id",
      passwordHash: hashPassword("journee123"),
      educationLevel: "University (year 3)",
      weeklyHours: "3–5 hours",
      careers: { create: { careerId: da.id, state: "active" } },
    },
  });

  const assessment = await db.assessment.findFirstOrThrow({ where: { careerId: da.id } });
  await db.assessmentResult.create({
    data: {
      userId: demo.id,
      assessmentId: assessment.id,
      perSkillLevels: {
        "data-literacy": "proficient",
        "spreadsheet-analysis": "beginner",
        "statistics-basics": "developing",
        "sql-fundamentals": "beginner",
        "data-visualization": "beginner",
        "analytical-thinking": "developing",
      },
      answers: [],
      createdAt: new Date(Date.now() - 14 * 86400_000),
    },
  });

  const lessonsFor = async (slug: string) =>
    db.lesson.findMany({ where: { module: { skillId: skillId[slug] } }, orderBy: [{ module: { order: "asc" } }, { order: "asc" }] });

  const markDone = async (slug: string, count: number) => {
    const ls = await lessonsFor(slug);
    for (const l of ls.slice(0, count)) {
      await db.lessonProgress.create({ data: { userId: demo.id, lessonId: l.id, state: "done" } });
    }
  };
  await markDone("data-literacy", 3); // 100%
  await markDone("statistics-basics", 2); // ~67%
  await markDone("sql-fundamentals", 1); // 20%

  const dlTest = await db.test.findFirstOrThrow({ where: { skillId: skillId["data-literacy"] } });
  await db.attempt.create({
    data: {
      userId: demo.id,
      testId: dlTest.id,
      score: 100,
      passed: true,
      startedAt: new Date(Date.now() - 10 * 86400_000),
      finishedAt: new Date(Date.now() - 10 * 86400_000 + 12 * 60_000),
    },
  });

  // A pending piece of evidence, so the reviewer queue has something to show.
  await db.evidence.create({
    data: {
      userId: demo.id,
      type: "project",
      title: "Coffee shop sales analysis in Google Sheets",
      description:
        "Cleaned 3 months of sales data from a campus coffee shop, built pivot tables by product and hour, and found that 40% of revenue comes between 7 and 9 am.",
      url: "https://docs.google.com/spreadsheets/d/example",
      skills: { create: [{ skillId: skillId["spreadsheet-analysis"] }] },
    },
  });

  // ---- Demo reviewer ----
  await db.user.create({
    data: {
      name: "Journee Reviewer",
      email: "reviewer@journee.id",
      passwordHash: hashPassword("journee123"),
      role: "reviewer",
    },
  });

  console.log("Seeded careers, Data Analyst content, and demo accounts.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
