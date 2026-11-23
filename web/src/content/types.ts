export type Tier = "foundation" | "supporting" | "advanced" | "capstone";

export type McqQuestion = {
  prompt: string;
  options: string[];
  answer: number; // index into options
  explanation: string;
};

export type LessonContent = {
  slug: string;
  title: string;
  type: "article" | "exercise" | "video";
  minutes: number;
  body: string[];
  code?: string;
  check: McqQuestion; // knowledge check at the end of the lesson
};

export type ModuleContent = {
  title: string;
  lessons: LessonContent[];
};

export type TestContent = {
  title: string;
  type: "mcq" | "practical" | "case_study" | "project";
  difficulty: 1 | 2 | 3;
  minutes: number;
  questions: McqQuestion[]; // empty for project tests (proved by evidence)
};

export type SkillContent = {
  slug: string;
  title: string;
  tier: Tier;
  order: number;
  pos: { x: number; y: number }; // position on the skill map (viewBox 920 x 540)
  why: string;
  prereqs: string[];
  modules: ModuleContent[];
  test: TestContent;
};

export type AssessmentQuestion = McqQuestion & { skill: string };

export type StageRule =
  | { kind: "career_chosen" }
  | { kind: "skills_completed"; skills: string[] }
  | { kind: "evidence"; capstone: boolean; extra: number }
  | { kind: "experience"; count: number }
  | { kind: "profile_ready"; readiness: number };

export type StageContent = {
  order: number;
  title: string;
  summary: string;
  rule: StageRule;
  milestones: string[];
};
