import { PublicPage } from "@/components/PublicPage";
import { CareerCardView } from "@/components/CareerCardView";
import { careers } from "@/content/careers";
import { CareerFilter } from "./CareerFilter";

// Career list (APP_SPEC §5.2).
export const metadata = { title: "Careers — Journee" };

const category: Record<string, string> = {
  "data-analyst": "Data",
  "data-engineer": "Data",
  "data-scientist": "Data",
  "crm-analyst": "Data",
  "stock-broker": "Finance",
  "risk-fraud-analyst": "Finance",
  "financial-analyst": "Finance",
  "product-analyst": "Product",
};

export default function CareersPage() {
  return (
    <PublicPage>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-indigo">Explore careers</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Read what each career does day to day. Data Analyst is fully available now; the others are coming soon.
        </p>
        <CareerFilter
          items={careers.map((c) => ({ slug: c.slug, title: c.title, category: category[c.slug] ?? "Other" }))}
        >
          {careers.map((c) => (
            <div key={c.slug} data-slug={c.slug}>
              <CareerCardView career={c} />
            </div>
          ))}
        </CareerFilter>
      </section>
    </PublicPage>
  );
}
