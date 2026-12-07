import Link from "next/link";
import { BookOpen, FlaskConical, Map, MessageCircle, UserRound } from "lucide-react";
import { Logo } from "./Logo";
import { signOut } from "@/app/actions/auth";

// Logged-in layout (APP_SPEC §4): header with career switcher + tabs; bottom tab bar on mobile.

export type Tab = "lab" | "course" | "roadmap" | "counselor" | "profile" | "none";

const tabs: { key: Tab; href: string; label: string; Icon: typeof Map }[] = [
  { key: "lab", href: "/lab", label: "Skill Lab", Icon: FlaskConical },
  { key: "course", href: "/course", label: "Course", Icon: BookOpen },
  { key: "roadmap", href: "/roadmap", label: "Roadmap", Icon: Map },
  { key: "counselor", href: "/counselor", label: "Counselor", Icon: MessageCircle },
  { key: "profile", href: "/profile", label: "Profile", Icon: UserRound },
];

export function AppShell({
  user,
  active,
  careerTitle,
  children,
}: {
  user: { name: string; role: string };
  active: Tab;
  careerTitle?: string;
  children: React.ReactNode;
}) {
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="min-h-dvh bg-navy text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-indigo">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/lab" aria-label="Journee home" className="shrink-0">
            <Logo />
          </Link>

          {careerTitle && (
            <details className="relative">
              <summary className="cursor-pointer list-none rounded-full border border-white/25 px-3 py-1.5 text-sm font-bold hover:bg-white/10">
                {careerTitle} ▾
              </summary>
              <div className="absolute left-0 mt-2 w-60 rounded-xl border border-white/10 bg-card p-2 shadow-xl">
                <p className="px-3 py-1 text-xs uppercase tracking-wider text-white/50">Active career</p>
                <p className="px-3 py-2 text-sm font-bold">✓ {careerTitle}</p>
                <Link href="/careers" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/10">
                  Browse careers
                </Link>
              </div>
            </details>
          )}

          <nav className="ml-auto hidden items-center gap-2 md:flex" aria-label="Main">
            {(user.role === "reviewer" ? [] : tabs).map((t) => (
              <Link
                key={t.key}
                href={t.href}
                className={`rounded-full px-4 py-2 text-sm font-bold ${
                  active === t.key ? "bg-ember text-white" : "border border-white/20 text-sun hover:bg-white/10"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>

          <details className="relative ml-auto md:ml-2">
            <summary
              className="grid size-9 cursor-pointer list-none place-items-center rounded-full bg-sun text-sm font-extrabold text-ink"
              aria-label="Account menu"
            >
              {initials}
            </summary>
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-card p-2 shadow-xl">
              <p className="truncate px-3 py-2 text-sm font-bold">{user.name}</p>
              <Link href="/settings" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/10">
                Settings
              </Link>
              {user.role === "reviewer" && (
                <Link href="/review" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/10">
                  Review queue
                </Link>
              )}
              <form action={signOut}>
                <button className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10">Sign out</button>
              </form>
            </div>
          </details>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-12">{children}</main>

      <nav
        className={`fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-white/10 bg-indigo md:hidden ${user.role === "reviewer" ? "hidden" : ""}`}
        aria-label="Main"
      >
        {tabs.map(({ key, href, label, Icon }) => (
          <Link
            key={key}
            href={href}
            className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold ${
              active === key ? "text-sun" : "text-white/70"
            }`}
          >
            <Icon className="size-5" />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
