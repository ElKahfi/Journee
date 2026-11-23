import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CareerCardView } from "@/components/CareerCardView";
import { careers } from "@/content/careers";

// Landing page (APP_SPEC §5.1).

const steps = [
  {
    title: "Discover careers",
    body: "Explore what people do in each career. Choose a path that interests you—you do not need to have your future figured out.",
  },
  {
    title: "Assess your skills",
    body: "Take our practical skill assessments to identify your strengths and the gaps you need to fill to succeed in your chosen path.",
  },
  {
    title: "Learn and practice",
    body: "Access our Course library to learn the specific skills you need. Our content is designed to be flexible and non-linear.",
  },
  {
    title: "Follow your roadmap",
    body: "See your progress and your next steps. Explore available skills at your own pace; advanced skills may need foundations first.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="bg-indigo text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-[1.2fr_1fr] md:pb-24 md:pt-16">
            <div>
              <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
                Discover your future career path
              </h1>
              <p className="mt-5 max-w-xl text-lg text-white/85">
                For high school and university students. Explore careers, discover your
                current skills, and build a personal plan for what to learn next.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="#careers"
                  className="rounded-full bg-sun px-6 py-3 font-bold text-ink hover:bg-sun-dark"
                >
                  Explore Careers
                </Link>
                <Link
                  href="#how-it-works"
                  className="rounded-full border border-white/50 px-6 py-3 font-bold hover:bg-white/10"
                >
                  How It Works
                </Link>
              </div>
            </div>
            <HeroIllustration />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-lavender">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-center text-3xl font-bold text-indigo">How Journee works</h2>
            <p className="mt-2 text-center text-muted">
              A simple, student-friendly process to help you find the right fit.
            </p>
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  className="rounded-2xl border border-indigo/20 bg-white p-5 shadow-sm"
                >
                  <span className="grid size-9 place-items-center rounded-full bg-sun font-bold text-ink">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-indigo">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Careers */}
        <section id="careers" className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-center text-3xl font-bold text-indigo">Available Career Paths</h2>
            <p className="mt-2 text-center text-muted">
              Choose a path that fits your interests and strengths.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {careers.map((c) => (
                <CareerCardView key={c.slug} career={c} />
              ))}
            </div>
          </div>
        </section>

        {/* Not sure? */}
        <section className="bg-lavender">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-xl font-bold text-indigo">Not sure which career?</h2>
              <p className="mt-1 text-muted">
                Read what each career does day to day, then pick the one that interests you
                most. You can switch at any time.
              </p>
            </div>
            <Link
              href="/careers"
              className="shrink-0 rounded-full bg-indigo px-5 py-2.5 font-bold text-white hover:bg-indigo-deep"
            >
              Browse careers
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

// Simple stand-in for the Figma "Navigate your future" illustration:
// a winding path with milestone pins.
function HeroIllustration() {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-xl">
      <p className="text-center text-sm font-extrabold tracking-wide text-indigo">
        NAVIGATE YOUR FUTURE
      </p>
      <svg viewBox="0 -14 320 200" className="mt-3 w-full" role="img" aria-label="A path with milestones">
        <path
          d="M20 170 C 90 170, 60 110, 140 110 S 200 50, 300 40"
          fill="none"
          stroke="#7b7fe0"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M20 170 C 90 170, 60 110, 140 110 S 200 50, 300 40"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeDasharray="6 8"
        />
        {(
          [
            [28, 170, "#3fbf7f", "Explore"],
            [140, 110, "#f2c14e", "Assess"],
            [220, 66, "#8b8ff0", "Learn"],
            [292, 42, "#e8742a", "Prove"],
          ] as const
        ).map(([x, y, c, label]) => (
          <g key={label}>
            <circle cx={x} cy={y - 18} r="11" fill={c} />
            <circle cx={x} cy={y - 18} r="4" fill="#fff" />
            <text
              x={x}
              y={y - 36}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#5f5c7a"
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
