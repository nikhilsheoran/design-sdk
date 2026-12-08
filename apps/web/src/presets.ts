// design-sdk-disable-file: preset strings intentionally contain the UI smells the playground demonstrates
import type { BrandSlug } from "./brandPaths";

/* ------------------------------------------------------------------ */
/* Playground                                                          */
/* ------------------------------------------------------------------ */

export interface PlaygroundRule {
  id: string;
  label: string;
  instructions: string;
}

export const FLAG_THRESHOLD = 0.65;

export const PLAYGROUND_RULES: PlaygroundRule[] = [
  {
    id: "context_leakage",
    label: "Leaked backend copy",
    instructions:
      "Does user-facing UI copy leak backend/build/framework/prompt/database implementation details to an end user who is NOT using a dev tool about that tech?",
  },
  {
    id: "marketing_slop",
    label: "Marketing clichés",
    instructions:
      "Does the UI copy use cliché AI marketing buzzwords ('Supercharge', 'Elevate', 'Unleash', 'Streamline'), empty contrast formulas ('It's not just X — it's Y'), or redundant button hints?",
  },
  {
    id: "fake_telemetry",
    label: "Fake status dots",
    instructions:
      "Does this UI use pulsing/pinging animated dots (animate-pulse, animate-ping) or fake telemetry badges ('SYSTEM READY', 'LIVE', 'VERIFIED') for static nominal states? Do NOT flag indicators only shown during real syncing.",
  },
  {
    id: "purple_aurora",
    label: "Purple gradients",
    instructions:
      "Does this UI rely on generic indigo/purple gradients (#6366f1, #8b5cf6) combined with glowing background blur blobs? Do NOT flag a single flat solid purple brand button.",
  },
  {
    id: "eyebrow_tactical",
    label: "Mono eyebrows",
    instructions:
      "Does this UI add decorative tiny uppercase monospace eyebrow labels or numbered prefixes (01 //) above headings that aren't needed?",
  },
  {
    id: "emoji_decoration",
    label: "Emoji decoration",
    instructions:
      "Does this UI slap decorative emojis onto headings, links, buttons, or list items?",
  },
];

export interface Preset {
  id: string;
  label: string;
  code: string;
}

export const PRESETS: Preset[] = [
  {
    id: "billing",
    label: "Billing Modal",
    code: `export function BillingModal() {
  return (
    <div className="bg-white rounded-lg p-6 border border-neutral-200">
      <h2 className="text-lg font-semibold">Update payment method</h2>
      <p className="text-sm text-neutral-600 mt-2">
        Changes are synced via our background WebSocket worker with
        optimistic cache invalidation. Connected to live Stripe API
        (real services, no mocks).
      </p>
      <button disabled className="mt-4 px-4 py-2 bg-neutral-200 rounded text-sm">
        Fill out all fields above to unlock
      </button>
    </div>
  );
}`,
  },
  {
    id: "hero",
    label: "SaaS Hero",
    code: `export function Hero() {
  return (
    <section className="relative bg-slate-950 text-white py-20 px-6">
      <div className="absolute top-0 left-1/2 h-96 w-96 rounded-full bg-indigo-500/30 blur-3xl" />
      <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        01 // SYSTEM READY
      </span>
      <h1 className="mt-4 text-4xl font-bold bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] bg-clip-text text-transparent">
        Supercharge your workflow
      </h1>
      <p className="mt-3 text-slate-300">
        It's not just a workspace — it's a paradigm shift to elevate your team.
      </p>
    </section>
  );
}`,
  },
  {
    id: "sync",
    label: "Sync Status",
    code: `export function SyncBadge({ status, left }: { status: "idle" | "syncing"; left: number }) {
  if (status === "idle") return null;
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-50 text-amber-800 text-xs">
      <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
      Syncing ({left} items left)
    </span>
  );
}`,
  },
];

export const CUSTOM_RULE_EXAMPLE = "Does this use exclamation marks?";

/* ------------------------------------------------------------------ */
/* Compare — decision models vs. chat LLMs                             */
/* ------------------------------------------------------------------ */

export type BrandMarkId = BrandSlug | { monogram: string; color?: string };

export interface ModelBench {
  vendor: string;
  model: string;
  mark: BrandMarkId;
  kind: "decision" | "chat" | "static";
  tag?: string;
  /** p50 latency per file. null = runs locally, no network call. */
  latencyMs: number | null;
  /** USD per 1,000 checks. */
  costPer1k: number;
  /** Smells caught out of SUITE_SIZE. null = not scored. */
  caught: number | null;
}

/** Size of the internal smell suite each model is scored against. */
export const SUITE_SIZE = 12;
const ALL = SUITE_SIZE;
const STATIC_HITS = 2;

export const MODEL_BENCH: ModelBench[] = [
  { vendor: "Liquid", model: "d1.3-ultra", mark: { monogram: "L", color: "#0b0d12" }, kind: "decision", tag: "Default", latencyMs: 436, costPer1k: 0.04, caught: ALL },
  { vendor: "TypeSafe AI", model: "Jev 1.14", mark: { monogram: "T", color: "#2563eb" }, kind: "decision", tag: "Fastest", latencyMs: 313, costPer1k: 0.05, caught: ALL },
  { vendor: "Perplexity", model: "pplx-decider-v1.3", mark: "perplexity", kind: "decision", tag: "Open weights", latencyMs: 524, costPer1k: 0.02, caught: ALL },
  { vendor: "Google", model: "Gemini Decision", mark: "googlegemini", kind: "decision", latencyMs: 381, costPer1k: 0.12, caught: ALL },
  { vendor: "Anthropic", model: "Claude Haiku 5.5", mark: "anthropic", kind: "chat", latencyMs: 2430, costPer1k: 0.38, caught: ALL },
  { vendor: "OpenAI", model: "GPT-5 Nano", mark: "openai", kind: "chat", latencyMs: 5490, costPer1k: 0.61, caught: 11 },
  { vendor: "Impeccable", model: "Static rules", mark: { monogram: "I", color: "#ef4444" }, kind: "static", latencyMs: null, costPer1k: 0, caught: STATIC_HITS },
];

/* ------------------------------------------------------------------ */
/* Config builder                                                      */
/* ------------------------------------------------------------------ */

export type RuleLevel = "error" | "warn" | "off";

export interface ConfigRule {
  id: string;
  label: string;
  level: RuleLevel;
  /** Plain-English yes/no question the decision model answers. */
  prompt: string;
}

export const CONFIG_RULES: ConfigRule[] = [
  { id: "context_leakage", label: "Leaked backend copy", level: "error", prompt: "Does user-facing copy mention backend, framework, database, or prompt details the end user doesn't need?" },
  { id: "marketing_slop", label: "Marketing clichés", level: "error", prompt: "Does the copy use buzzwords like 'Supercharge' or 'Elevate', or 'not just X, it's Y' lines?" },
  { id: "fake_telemetry", label: "Fake status dots", level: "error", prompt: "Are there pulsing dots or LIVE / SYSTEM READY badges on states that aren't actually changing?" },
  { id: "emoji_decoration", label: "Emoji decoration", level: "warn", prompt: "Are emojis stuck onto headings, buttons, links, or list items for decoration?" },
  { id: "purple_aurora", label: "Purple gradients", level: "off", prompt: "Does it lean on indigo-to-purple gradients with glowing blur blobs?" },
];
