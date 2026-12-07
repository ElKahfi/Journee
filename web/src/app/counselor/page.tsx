import { requireLearner } from "@/lib/current";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { PageTitle, card } from "@/components/ui";
import { acceptSuggestedClaim, deleteCounselorMemory } from "@/app/actions/counselor";
import { getProvider } from "@/ai/provider";
import { ChatForm } from "./ChatForm";

// Career counselor (D19): scoped guidance with per-user memory the user can see and delete.
export const metadata = { title: "Counselor — Journee" };

export default async function CounselorPage() {
  const { user, state } = await requireLearner();
  const [messages, memory] = await Promise.all([
    db.chatMessage.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" }, take: 100 }),
    db.counselorMemory.findUnique({ where: { userId: user.id } }),
  ]);
  const facts = (memory?.facts ?? []) as string[];
  const provider = getProvider();

  return (
    <AppShell user={user} active="counselor" careerTitle={state.careerTitle}>
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div>
          <PageTitle
            eyebrow="Career counselor"
            title="Talk through your next step"
            sub={`It knows your ${state.careerTitle} profile, your target level and your recommended path. It cannot see other users, and it cannot mark a skill as verified.`}
          />
          <p className="rounded-xl bg-sun/10 px-4 py-2 text-xs text-sun">Guidance only, not a job guarantee.</p>

          <ul className="mt-4 space-y-3">
            {messages.length === 0 && (
              <li className={`${card} text-sm text-white/70`}>
                Try: “Apa yang harus saya pelajari dulu untuk entry level?” or “I used Excel pivot tables in my internship. Does that count?”
              </li>
            )}
            {messages.map((m) => (
              <li key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${
                    m.role === "user" ? "bg-ember text-white" : "border border-white/10 bg-card text-white/90"
                  }`}
                >
                  {m.role === "assistant" ? <BoldText text={m.content} /> : m.content}
                  {m.role === "assistant" && m.suggestedClaims.length > 0 && (
                    <div className="mt-3 border-t border-white/10 pt-3">
                      <p className="text-xs text-white/60">Add to your profile as On paper (claimed, not proven)?</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.suggestedClaims.map((slug) => (
                          <form key={slug} action={acceptSuggestedClaim}>
                            <input type="hidden" name="messageId" value={m.id} />
                            <input type="hidden" name="skill" value={slug} />
                            <button className="rounded-full border border-dashed border-status-available px-3 py-1 text-xs font-bold text-status-available hover:bg-status-available/10">
                              + {state.bySlug[slug]?.title ?? slug}
                            </button>
                          </form>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <ChatForm />
        </div>

        <aside className="space-y-4">
          <section className={card}>
            <h2 className="font-bold">What the counselor remembers</h2>
            <p className="mt-2 text-sm text-white/75">{memory?.summary || "Nothing yet."}</p>
            {facts.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-white/65">
                {facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-white/50">
              It also reads your current profile (skills, claims, tests, target level) each time you send a message.
            </p>
            <form action={deleteCounselorMemory} className="mt-3">
              <button className="text-xs font-bold text-white/60 hover:text-red-300">Delete memory and chat history</button>
            </form>
          </section>
          <section className={`${card} text-xs text-white/60`}>
            <p>
              Model: {provider.name} · {provider.model}. Your messages and profile summary are sent to this model to get a
              reply.
            </p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}

// Renders **bold** only. Everything else stays plain text (no HTML injection).
function BoldText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <span key={i}>{part}</span>,
      )}
    </>
  );
}
