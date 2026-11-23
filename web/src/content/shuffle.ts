import type { McqQuestion } from "./types";

// Content was written with the correct answer mostly in position B.
// Shuffle options deterministically (same question → same order every time),
// so "always pick B" stops working, and results stay stable across reseeds.

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffleQuestion<T extends McqQuestion>(q: T): T {
  const h = hash(q.prompt);
  const target = h % q.options.length; // where the correct answer goes
  const distractors = q.options.filter((_, i) => i !== q.answer);
  // rotate distractors by a second hash-derived amount so their order also varies
  const rot = (h >>> 8) % Math.max(distractors.length, 1);
  const rotated = [...distractors.slice(rot), ...distractors.slice(0, rot)];
  const options = [...rotated];
  options.splice(target, 0, q.options[q.answer]);
  return { ...q, options, answer: target };
}
