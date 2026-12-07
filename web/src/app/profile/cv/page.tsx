import Link from "next/link";
import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { PageTitle, card } from "@/components/ui";
import { getProvider } from "@/ai/provider";
import { CvUploadForm } from "./CvUploadForm";

export const metadata = { title: "Upload CV — Journee" };

export default async function CvPage() {
  const { user, state } = await requireLearner();
  const uploads = await db.cvUpload.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  const provider = getProvider();

  return (
    <AppShell user={user} active="profile" careerTitle={state.careerTitle}>
      <div className="mx-auto max-w-2xl">
        <Link href="/profile" className="text-sm text-white/60 hover:text-white">
          ← Profile
        </Link>
        <PageTitle
          eyebrow="Already have experience?"
          title="Add your CV"
          sub="Journee reads your CV and lists the skills, tools, projects and experience it finds. You check every item. What you keep becomes On paper: it counts as claimed, not proven."
        />

        <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-xs text-white/70">
          <p className="font-bold text-white">How your CV is handled</p>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            <li>The file is stored encrypted on the Journee server and is never public.</li>
            <li>
              {provider.name === "none"
                ? "AI is off. DOCX files and pasted text are matched by keywords. PDFs need the AI reader."
                : `The text is read by an AI model (${provider.name} · ${provider.model}) to find your skills. It is told not to copy contact details.`}
            </li>
            <li>You can delete the file and everything taken from it at any time.</li>
          </ul>
        </div>

        <CvUploadForm />

        {uploads.length > 0 && (
          <section className={`${card} mt-6`}>
            <h2 className="font-bold">Your uploads</h2>
            <ul className="mt-3 divide-y divide-white/5 text-sm">
              {uploads.map((u) => (
                <li key={u.id} className="flex items-center justify-between py-2">
                  <Link href={`/profile/cv/${u.id}`} className="hover:underline">
                    {u.fileName}
                  </Link>
                  <span className="text-xs capitalize text-white/60">
                    {u.status} · {u.createdAt.toLocaleDateString("en-GB")}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </AppShell>
  );
}
