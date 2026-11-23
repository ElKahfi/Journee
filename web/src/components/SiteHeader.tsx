import Link from "next/link";
import { Logo } from "./Logo";
import { getCurrentUser } from "@/lib/auth";

// Public header (APP_SPEC §4). Shows "Open app" instead of Sign In when logged in.
export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="bg-indigo">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" aria-label="Journee home">
          <Logo />
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/careers" className="hidden px-3 py-2 text-sm font-semibold text-white/90 hover:text-white sm:block">
            Careers
          </Link>
          <Link href="/faq" className="hidden px-3 py-2 text-sm font-semibold text-white/90 hover:text-white sm:block">
            FAQ
          </Link>
          {user ? (
            <Link
              href={user.role === "reviewer" ? "/review" : "/lab"}
              className="rounded-full bg-ember px-4 py-2 text-sm font-bold text-white hover:brightness-110"
            >
              Open app
            </Link>
          ) : (
            <>
              <Link href="/signin" className="rounded-full bg-ember px-4 py-2 text-sm font-bold text-white hover:brightness-110">
                Sign In
              </Link>
              <Link
                href="/signup"
                className="rounded-full border border-white/40 px-4 py-2 text-sm font-bold text-white hover:bg-white/10"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
