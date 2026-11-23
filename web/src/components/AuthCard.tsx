import Link from "next/link";
import { Logo } from "./Logo";

export function AuthCard({ title, children, footer }: { title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-navy">
      <header className="bg-indigo">
        <div className="mx-auto flex max-w-6xl px-4 py-4 sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="grid flex-1 place-items-center px-4 py-10">
        <div className="w-full max-w-sm rounded-2xl bg-indigo p-6 text-white shadow-2xl">
          <h1 className="text-xl font-extrabold">{title}</h1>
          <div className="mt-5">{children}</div>
          {footer && <div className="mt-5 text-center text-sm text-white/75">{footer}</div>}
        </div>
      </main>
    </div>
  );
}

export const inputCls =
  "w-full rounded-lg bg-white px-3.5 py-2.5 text-sm text-ink outline-none ring-sun placeholder:text-muted/70 focus:ring-2";
