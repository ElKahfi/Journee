import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Info } from "lucide-react";
import { PublicPage } from "@/components/PublicPage";
import { careers } from "@/content/careers";
import { careerDetails } from "@/content/career-details";
import { chooseCareer } from "@/app/actions/career";

// Career detail (APP_SPEC §5.3).

export function generateStaticParams() {
  return careers.map((c) => ({ slug: c.slug }));
}

export default async function CareerDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const career = careers.find((c) => c.slug === slug);
  const d = careerDetails[slug];
  if (!career || !d) notFound();
  const available = career.status === "available";

  return (
    <PublicPage>
      <section className="bg-indigo text-white">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <Link href="/careers" className="text-sm text-white/70 hover:text-white">
            ← All careers
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold sm:text-4xl">{career.title}</h1>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${available ? "bg-sun text-ink" : "bg-white/15 text-white"}`}
            >
              {available ? "Available" : "Coming soon"}
            </span>
          </div>
          <p className="mt-3 max-w-2xl text-white/85">{career.summary}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-4xl gap-10 px-4 py-12 pb-32 sm:px-6">
        <Section title="What you'll do day to day">
          <ul className="grid gap-2 sm:grid-cols-2">
            {d.dayToDay.map((x) => (
              <li key={x} className="flex gap-2 text-sm text-ink">
                <Check className="mt-0.5 size-4 shrink-0 text-status-completed" /> {x}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Tools you'll use">
          <div className="flex flex-wrap gap-2">
            {d.tools.map((t) => (
              <span key={t} className="rounded-full bg-lavender px-3 py-1.5 text-sm font-semibold text-indigo">
                {t}
              </span>
            ))}
          </div>
        </Section>

        <div className="grid gap-6 sm:grid-cols-2">
          <Section title="Required skills">
            <ul className="space-y-1.5 text-sm">
              {d.required.map((x) => (
                <li key={x}>• {x}</li>
              ))}
            </ul>
          </Section>
          <Section title="Helpful, not required">
            <ul className="space-y-1.5 text-sm text-muted">
              {d.helpful.map((x) => (
                <li key={x}>• {x}</li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Section title="How people get in">
            <ul className="space-y-1.5 text-sm">
              {d.entryRoutes.map((x) => (
                <li key={x}>• {x}</li>
              ))}
            </ul>
          </Section>
          <Section title="Entry-level roles">
            <ul className="space-y-1.5 text-sm">
              {d.entryRoles.map((x) => (
                <li key={x}>• {x}</li>
              ))}
            </ul>
          </Section>
        </div>

        <Section title="Honest challenges">
          <ul className="space-y-1.5 text-sm">
            {d.challenges.map((x) => (
              <li key={x} className="flex gap-2">
                <Info className="mt-0.5 size-4 shrink-0 text-ember" /> {x}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Questions about this career">
          <div className="space-y-2">
            {d.faq.map((f) => (
              <details key={f.q} className="rounded-xl border border-indigo/15 bg-white p-4">
                <summary className="cursor-pointer font-bold text-indigo">{f.q}</summary>
                <p className="mt-2 text-sm text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-indigo/15 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="hidden text-sm text-muted sm:block">
            {available ? "Your choice isn't permanent. You can switch any time." : "We'll let you know when this path opens."}
          </p>
          {available ? (
            <form action={chooseCareer} className="w-full sm:w-auto">
              <input type="hidden" name="slug" value={career.slug} />
              <button className="w-full rounded-full bg-sun px-6 py-3 font-bold text-ink hover:bg-sun-dark">
                Choose this career
              </button>
            </form>
          ) : (
            <Link
              href="/careers/data-analyst"
              className="w-full rounded-full border border-indigo/30 px-6 py-3 text-center font-bold text-indigo sm:w-auto"
            >
              Notify me · Explore Data Analyst meanwhile
            </Link>
          )}
        </div>
      </div>
    </PublicPage>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-indigo">{title}</h2>
      {children}
    </section>
  );
}
