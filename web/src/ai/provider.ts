import "server-only";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import Anthropic from "@anthropic-ai/sdk";
import { tmpdir } from "node:os";
import path from "node:path";

// AI provider interface (D19). The app never calls a model directly: it calls getProvider().
//
//   AI_PROVIDER=claude-code  (default in development) runs the local Claude Code CLI in headless
//                            mode with no tools, no settings, no MCP servers and no saved session.
//                            It bills El's own Claude account. Development only.
//   AI_PROVIDER=anthropic    the Claude API through the official SDK (@anthropic-ai/sdk), for
//                            production. Needs ANTHROPIC_API_KEY on the server. Billed per token.
//   AI_PROVIDER=none         no AI. The counselor is off; CV reading falls back to keywords.
//
// AI_MODEL picks the model (default: claude-opus-5-5).

export type AIMessage = { role: "user" | "assistant"; content: string };
export type AIRequest = {
  system: string;
  messages: AIMessage[];
  /** A local file the model may read (e.g. a decrypted CV in a private temp folder). */
  file?: { path: string };
};
export type AIResult = { text: string; provider: string; model: string; costUsd: number | null };

export interface AIProvider {
  readonly name: string;
  readonly model: string;
  readonly canReadFiles: boolean;
  complete(req: AIRequest): Promise<AIResult>;
}

export class AIUnavailableError extends Error {}

const DEFAULT_MODEL = "claude-opus-5-5";

/** Renders a multi-turn chat as one prompt, because `claude -p` takes a single prompt. */
function renderTranscript(messages: AIMessage[]): string {
  if (messages.length === 1) return messages[0].content;
  const history = messages
    .slice(0, -1)
    .map((m) => `[${m.role === "user" ? "User" : "Counselor"}]\n${m.content}`)
    .join("\n\n");
  return `Conversation so far:\n\n${history}\n\n---\nNew message from the user:\n\n${messages[messages.length - 1].content}`;
}

class ClaudeCodeProvider implements AIProvider {
  readonly name = "claude-code";
  readonly canReadFiles = true;
  constructor(readonly model: string) {}

  complete(req: AIRequest): Promise<AIResult> {
    // Run in an empty folder so no project CLAUDE.md or files are visible.
    const cwd = path.join(tmpdir(), "journee-ai");
    mkdirSync(cwd, { recursive: true, mode: 0o700 });
    const args = [
      "-p",
      "--output-format", "json",
      "--model", this.model,
      "--system-prompt", req.system,
      "--setting-sources", "",
      "--strict-mcp-config",
      "--no-session-persistence",
      "--tools", req.file ? "Read" : "",
    ];
    if (req.file) args.push("--allowedTools", "Read", "--add-dir", path.dirname(req.file.path));

    return new Promise((resolve, reject) => {
      const child = spawn(process.env.CLAUDE_CODE_BIN ?? "claude", args, { cwd, env: process.env });
      let out = "";
      let err = "";
      const timer = setTimeout(() => child.kill("SIGTERM"), 180_000);
      child.stdout.on("data", (d) => (out += d));
      child.stderr.on("data", (d) => (err += d));
      child.on("error", (e) => {
        clearTimeout(timer);
        reject(new AIUnavailableError(`Claude Code CLI could not start: ${e.message}`));
      });
      child.on("close", (code) => {
        clearTimeout(timer);
        try {
          const json = JSON.parse(out) as { result?: string; is_error?: boolean; total_cost_usd?: number };
          if (json.is_error || typeof json.result !== "string") throw new Error(json.result ?? "empty result");
          resolve({ text: json.result, provider: this.name, model: this.model, costUsd: json.total_cost_usd ?? null });
        } catch (e) {
          reject(new AIUnavailableError(`Claude Code CLI failed (exit ${code}): ${(e as Error).message} ${err.slice(0, 300)}`));
        }
      });
      const prompt = req.file
        ? `${renderTranscript(req.messages)}\n\nThe file to read is: ${req.file.path}`
        : renderTranscript(req.messages);
      child.stdin.end(prompt);
    });
  }
}

// USD per million tokens (input, output). Source: claude-api skill pricing table, 2026-12-07.
// Cache writes cost 1.25x input, cache reads 0.1x input. Unknown model → cost reported as null.
const PRICES: Record<string, { in: number; out: number }> = {
  "claude-opus-5-5": { in: 4, out: 20 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
};

function costOf(model: string, u: Anthropic.Usage): number | null {
  const p = PRICES[model];
  if (!p) return null;
  const input =
    u.input_tokens * p.in +
    (u.cache_creation_input_tokens ?? 0) * p.in * 1.25 +
    (u.cache_read_input_tokens ?? 0) * p.in * 0.1;
  return (input + u.output_tokens * p.out) / 1_000_000;
}

class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  readonly canReadFiles = true;
  private client: Anthropic | null = null;
  constructor(readonly model: string) {}

  async complete(req: AIRequest): Promise<AIResult> {
    // The SDK reads ANTHROPIC_API_KEY (or an `ant auth login` profile) from the server environment.
    this.client ??= new Anthropic();
    const messages: Anthropic.MessageParam[] = req.messages.map((m) => ({ role: m.role, content: m.content }));

    // A CV PDF goes in as a base64 document block on the last user turn.
    if (req.file) {
      const data = (await readFile(req.file.path)).toString("base64");
      const last = messages[messages.length - 1];
      last.content = [
        { type: "document", source: { type: "base64", media_type: "application/pdf", data } },
        { type: "text", text: last.content as string },
      ];
    }

    try {
      // Streaming avoids HTTP timeouts on long replies. finalMessage() waits for the whole reply.
      const msg = await this.client.messages
        .stream({
          model: this.model,
          max_tokens: 8000,
          // The system prompt is the same for every user, so it is cached (D19).
          system: [{ type: "text", text: req.system, cache_control: { type: "ephemeral" } }],
          messages,
        })
        .finalMessage();
      if (msg.stop_reason === "refusal") throw new AIUnavailableError("The model declined this request.");
      const text = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
      if (!text) throw new AIUnavailableError(`Empty reply (stop reason: ${msg.stop_reason}).`);
      return { text, provider: this.name, model: this.model, costUsd: costOf(this.model, msg.usage) };
    } catch (e) {
      if (e instanceof AIUnavailableError) throw e;
      if (e instanceof Anthropic.AuthenticationError) {
        throw new AIUnavailableError("Claude API key is missing or invalid. Set ANTHROPIC_API_KEY on the server.");
      }
      if (e instanceof Anthropic.APIError) throw new AIUnavailableError(`Claude API error ${e.status}: ${e.message}`);
      throw new AIUnavailableError(`Claude API call failed: ${(e as Error).message}`);
    }
  }
}

class NoProvider implements AIProvider {
  readonly name = "none";
  readonly model = "none";
  readonly canReadFiles = false;
  async complete(): Promise<AIResult> {
    throw new AIUnavailableError("AI is turned off (AI_PROVIDER=none).");
  }
}

export function getProvider(): AIProvider {
  const model = process.env.AI_MODEL || DEFAULT_MODEL;
  const name = process.env.AI_PROVIDER || (process.env.NODE_ENV === "production" ? "anthropic" : "claude-code");
  if (name === "claude-code") return new ClaudeCodeProvider(model);
  if (name === "anthropic") return new AnthropicProvider(model);
  return new NoProvider();
}

/** Pulls the first JSON object out of a model reply (models sometimes add prose or fences). */
export function extractJson<T>(text: string): T | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
