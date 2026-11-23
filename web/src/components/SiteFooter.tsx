import Link from "next/link";
import { Logo } from "./Logo";

const platform = [
  { href: "/careers", label: "Career Path" },
  { href: "/lab", label: "Skill Lab" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/profile", label: "Profile" },
];
const company = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
];

export function SiteFooter() {
  return (
    <footer className="bg-indigo text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-[2fr_1fr_1fr] sm:px-6">
        <div>
          <Logo />
          <p className="mt-4 text-sm text-white/80">
            Empowering students to build their future careers.
          </p>
        </div>
        <FooterList title="Platform" links={platform} />
        <FooterList title="Company" links={company} />
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-white/70 sm:flex-row sm:justify-between sm:px-6">
          <span>Journee · Career exploration and skill development for students</span>
          <span className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms of Service</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

function FooterList({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="text-sm font-bold text-sun">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-white/80 hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
