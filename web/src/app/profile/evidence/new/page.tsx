import Link from "next/link";
import { requireLearner } from "@/lib/current";
import { AppShell } from "@/components/AppShell";
import { EvidenceForm } from "./EvidenceForm";

export default async function NewEvidencePage({ searchParams }: { searchParams: Promise<{ skill?: string }> }) {
  const { user, state } = await requireLearner();
  const { skill } = await searchParams;
  const preset = skill ? state.bySlug[skill] : null;
  return (
    <AppShell user={user} active="profile" careerTitle={state.careerTitle}>
      <div className="mx-auto max-w-2xl">
        <Link href="/profile" className="text-sm text-white/60 hover:text-white">
          ← Profile
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold">Add evidence</h1>
        <p className="mt-1 text-sm text-white/70">
          Show your own work. A reviewer checks it; once accepted, it can verify a skill and raise your readiness.
        </p>
        <EvidenceForm
          skills={state.skills.map((s) => ({ id: s.id, title: s.title }))}
          presetSkillId={preset?.id ?? null}
          presetType={preset?.test?.type === "project" ? "project" : null}
        />
      </div>
    </AppShell>
  );
}
