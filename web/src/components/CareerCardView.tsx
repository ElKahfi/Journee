import Link from "next/link";
import {
  BarChart3,
  Box,
  Brain,
  Briefcase,
  Calculator,
  Database,
  Server,
  Shield,
} from "lucide-react";
import type { CareerCard, CareerIcon } from "@/content/careers";

const icons: Record<CareerIcon, React.ComponentType<{ className?: string }>> = {
  chart: BarChart3,
  briefcase: Briefcase,
  database: Database,
  shield: Shield,
  server: Server,
  box: Box,
  calculator: Calculator,
  brain: Brain,
};

export function CareerCardView({ career }: { career: CareerCard }) {
  const Icon = icons[career.icon];
  const available = career.status === "available";
  return (
    <article className="flex flex-col rounded-2xl border border-indigo/20 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="grid size-11 place-items-center rounded-xl bg-sun text-ink">
          <Icon className="size-5" />
        </span>
        {!available && (
          <span className="rounded-full bg-lavender px-2.5 py-1 text-xs font-bold text-muted">
            Coming soon
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-bold text-indigo">{career.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{career.summary}</p>
      <Link
        href={`/careers/${career.slug}`}
        className={`mt-5 self-start rounded-full px-4 py-2 text-sm font-bold ${
          available
            ? "bg-sun text-ink hover:bg-sun-dark"
            : "border border-indigo/30 text-indigo hover:bg-lavender"
        }`}
      >
        {available ? "Explore Path" : "Learn more"}
      </Link>
    </article>
  );
}
