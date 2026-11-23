"use client";

import { Children, isValidElement, useState } from "react";

type Item = { slug: string; title: string; category: string };

export function CareerFilter({ items, children }: { items: Item[]; children: React.ReactNode }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = ["All", ...Array.from(new Set(items.map((i) => i.category)))];
  const visible = new Set(
    items
      .filter((i) => (cat === "All" || i.category === cat) && i.title.toLowerCase().includes(q.toLowerCase()))
      .map((i) => i.slug),
  );
  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search careers"
          aria-label="Search careers"
          className="w-full rounded-full border border-indigo/20 px-4 py-2.5 text-sm outline-none focus:border-indigo sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                cat === c ? "bg-indigo text-white" : "bg-lavender text-indigo hover:bg-indigo/10"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Children.toArray(children).filter(
          (child) => isValidElement<{ "data-slug": string }>(child) && visible.has(child.props["data-slug"]),
        )}
      </div>
      {visible.size === 0 && <p className="mt-8 text-muted">No careers match your search.</p>}
    </>
  );
}
