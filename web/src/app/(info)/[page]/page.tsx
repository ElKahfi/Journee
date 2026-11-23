import { notFound } from "next/navigation";
import { PublicPage } from "@/components/PublicPage";

// Footer pages (About, Contact, Privacy, Terms). Short placeholder copy for the demo.
const pages: Record<string, { title: string; body: string[] }> = {
  about: {
    title: "About Journee",
    body: [
      "Journee helps Indonesian students choose a career, see the skills it needs, learn them, prove them, and track how close they are to being ready.",
      "Courses teach. Skill Lab tests. Roadmap directs. Profile proves.",
    ],
  },
  contact: { title: "Contact", body: ["Questions or feedback? Email hello@journee.example (placeholder address)."] },
  privacy: {
    title: "Privacy Policy",
    body: [
      "Draft. Journee stores your account details, learning progress, test results and the evidence you submit, only to run the service.",
      "You can download or delete your data from Settings. A full policy will be published before public launch.",
    ],
  },
  terms: {
    title: "Terms of Service",
    body: [
      "Draft. Readiness scores are guidance estimates, not a guarantee of employment. Career outcomes depend on many factors outside Journee.",
      "Full terms will be published before public launch.",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(pages).map((page) => ({ page }));
}

export default async function InfoPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const p = pages[page];
  if (!p) notFound();
  return (
    <PublicPage>
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-indigo">{p.title}</h1>
        {p.body.map((b) => (
          <p key={b} className="mt-4 leading-relaxed text-muted">
            {b}
          </p>
        ))}
      </section>
    </PublicPage>
  );
}
