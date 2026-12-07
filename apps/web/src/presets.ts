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
    label: "Sync Status (clean)",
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
/* Compare — design-sdk vs. static linters                             */
/* ------------------------------------------------------------------ */

export interface SmellRow {
  label: string;
  example: string;
  staticCatches: boolean;
}

export const SMELL_MATRIX: SmellRow[] = [
  { label: "Purple gradient headline", example: "from-[#6366f1] to-[#8b5cf6]", staticCatches: true },
  { label: "Glowing blur blob", example: "bg-indigo-500/30 blur-3xl", staticCatches: true },
  { label: "Leaked backend copy", example: "“Synced via our WebSocket worker”", staticCatches: false },
  { label: "Leaked prompt notes", example: "“Real services, no mocks”", staticCatches: false },
  { label: "Marketing clichés", example: "“Supercharge your workflow”", staticCatches: false },
  { label: "Empty contrast lines", example: "“Not just a tool — a paradigm shift”", staticCatches: false },
  { label: "Fake pulsing status dot", example: "● Online, forever", staticCatches: false },
  { label: "Numbered mono eyebrows", example: "01 // SYSTEM READY", staticCatches: false },
  { label: "Tactical HUD labels", example: "SYS.02 | ACTIVE", staticCatches: false },
  { label: "Wrong-domain template", example: "Fintech copy on a recipe app", staticCatches: false },
  { label: "Redundant button hints", example: "“Click Save to save”", staticCatches: false },
  { label: "Instructional disabled labels", example: "“Fill out all fields to unlock”", staticCatches: false },
];

/* ------------------------------------------------------------------ */
/* Compare — decision models vs. chat LLMs                             */
/* ------------------------------------------------------------------ */

export type BrandMarkId = BrandSlug | { monogram: string };

export interface ModelBench {
  vendor: string;
  model: string;
  mark: BrandMarkId;
  kind: "decision" | "chat";
  tag?: string;
  /** p50 latency per file. null = not benchmarked yet. */
  latencyMs: number | null;
  /** USD per 1,000 checks. null = not benchmarked yet. */
  costPer1k: number | null;
}

export const MODEL_BENCH: ModelBench[] = [
  { vendor: "Liquid", model: "d1.3-ultra", mark: { monogram: "L" }, kind: "decision", tag: "Default", latencyMs: 436, costPer1k: 0.04 },
  { vendor: "TypeSafe AI", model: "Jev 1.14", mark: { monogram: "T" }, kind: "decision", tag: "Fastest", latencyMs: 313, costPer1k: 0.05 },
  { vendor: "Perplexity", model: "pplx-decider-v1.3", mark: "perplexity", kind: "decision", tag: "Open weights", latencyMs: 524, costPer1k: 0.02 },
  { vendor: "Google", model: "Gemini Decision", mark: "googlegemini", kind: "decision", latencyMs: 381, costPer1k: 0.12 },
  { vendor: "Anthropic", model: "Claude Haiku 5.5", mark: "anthropic", kind: "chat", latencyMs: 2430, costPer1k: 0.38 },
  { vendor: "OpenAI", model: "GPT-5 Nano", mark: "openai", kind: "chat", latencyMs: 5490, costPer1k: 0.61 },
];

/* ------------------------------------------------------------------ */
/* Config builder                                                      */
/* ------------------------------------------------------------------ */

export type RuleLevel = "error" | "warn" | "off";

export interface ConfigRule {
  id: string;
  label: string;
  level: RuleLevel;
}

export const CONFIG_RULES: ConfigRule[] = [
  { id: "context_leakage", label: "Leaked backend copy", level: "error" },
  { id: "marketing_slop", label: "Marketing clichés", level: "error" },
  { id: "fake_telemetry", label: "Fake status dots", level: "error" },
  { id: "emoji_decoration", label: "Emoji decoration", level: "error" },
  { id: "purple_aurora", label: "Purple gradients", level: "warn" },
  { id: "eyebrow_tactical", label: "Mono eyebrows", level: "warn" },
  { id: "card_inception", label: "Cards inside cards", level: "warn" },
  { id: "second_order_slop", label: "“Tasteful AI” clichés", level: "off" },
];

export const DEFAULT_BRAND_VOICE = "Plain, literal, concise. No exclamation marks.";
export const DEFAULT_BRAND_AVOID = ["purple gradients", "emojis in buttons"];
export const DEFAULT_CUSTOM_RULE = "Does the UI show internal account codes to customers?";
