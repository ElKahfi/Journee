import { PublicPage } from "@/components/PublicPage";

// FAQ (APP_SPEC §5.4). Payment question removed (D5: free in v1).
export const metadata = { title: "FAQ — Journee" };

const faqs = [
  {
    q: "How do I choose a career path?",
    a: "Read the career pages, then pick the one that interests you most. Your choice is not permanent. You can switch and your progress is kept.",
  },
  { q: "Is Journee free?", a: "Yes. Everything in Journee is free right now." },
  {
    q: "How do I know what level I'm at?",
    a: "Take the initial assessment for a starting estimate. Then each skill test shows your level for that skill.",
  },
  {
    q: "What does the readiness score mean?",
    a: "It's a guidance score based on what you know, what you can do, and the evidence you've shown. It is not a guarantee of getting a job.",
  },
  { q: "Can I retake a test?", a: "Yes, as often as you like. After a failed attempt, wait a short while first." },
  { q: "Who reviews my projects?", a: "The Journee team checks submitted evidence and gives feedback." },
  {
    q: "What language is the content in?",
    a: "The interface is in English. Lessons and questions are in Bahasa Indonesia; career titles and technical terms stay in English.",
  },
];

export default function FaqPage() {
  return (
    <PublicPage tone="lavender">
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-indigo">Frequently asked questions</h1>
        <div className="mt-8 space-y-3">
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0} className="rounded-xl border border-indigo/15 bg-white p-4">
              <summary className="cursor-pointer font-bold text-indigo">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </PublicPage>
  );
}
