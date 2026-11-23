import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function PublicPage({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "lavender" }) {
  return (
    <>
      <SiteHeader />
      <main className={tone === "lavender" ? "bg-lavender" : "bg-white"}>{children}</main>
      <SiteFooter />
    </>
  );
}
