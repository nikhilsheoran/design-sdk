export interface PlaygroundRule {
  id: string;
  label: string;
  instructions: string;
}

export const PLAYGROUND_RULES: PlaygroundRule[] = [
  {
    id: "context_leakage",
    label: "context_leakage",
    instructions:
      "Does user-facing UI copy leak backend/build/framework/prompt/database implementation details to an end user who is NOT using a dev tool about that tech?",
  },
  {
    id: "marketing_slop",
    label: "marketing_slop",
    instructions:
      "Does the UI copy use cliché AI marketing buzzwords ('Supercharge', 'Elevate', 'Unleash', 'Streamline'), empty contrast formulas ('It's not just X — it's Y'), or redundant button hints?",
  },
  {
    id: "fake_telemetry",
    label: "fake_telemetry",
    instructions:
      "Does this UI use pulsing/pinging animated dots (animate-pulse, animate-ping) or fake telemetry badges ('SYSTEM READY', 'LIVE', 'VERIFIED') for static nominal states? Do NOT flag indicators only shown during real syncing.",
  },
  {
    id: "purple_aurora",
    label: "purple_aurora",
    instructions:
      "Does this UI rely on generic indigo/purple gradients (#6366f1, #8b5cf6) combined with glowing background blur blobs? Do NOT flag a single flat solid purple brand button.",
  },
  {
    id: "eyebrow_tactical",
    label: "eyebrow_tactical",
    instructions:
      "Does this UI add decorative tiny uppercase monospace eyebrow labels or numbered prefixes (01 //) above headings that aren't needed?",
  },
  {
    id: "emoji_decoration",
    label: "emoji_decoration",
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
    id: "leakage",
    label: "Context Leakage",
    code: `export function BillingModal() {
  return (
    <div className="bg-white rounded-lg p-6 border border-neutral-200">
      <h2 className="text-lg font-semibold">Update payment method</h2>
      <p className="text-sm text-neutral-600 mt-2">
        Changes are synced via our background WebSocket worker with
        optimistic cache invalidation. Connected to live Stripe API
        (real services, no mocks).
      </p>
      <button className="mt-4 px-4 py-2 bg-black text-white rounded text-sm">
        Save 3 contacts as known people
      </button>
    </div>
  );
}`,
  },
  {
    id: "slop-hero",
    label: "Aurora + Slop Copy",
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
    id: "clean-sync",
    label: "Clean (Real Sync)",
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

export const BENCHMARK_ROWS = [
  {
    name: "design-sdk (liquid/d1.3-ultra)",
    fileF1: "100%",
    fp: "0 / 8",
    smellF1: "97%",
    p50: "436 ms",
    cost: "$0.04",
    highlight: true,
  },
  {
    name: "design-sdk (typesafe-ai/jev-1.14.0)",
    fileF1: "100%",
    fp: "0 / 8",
    smellF1: "94%",
    p50: "313 ms",
    cost: "$0.05",
    highlight: false,
  },
  {
    name: "design-sdk (pplx-decider-v1.3)",
    fileF1: "100%",
    fp: "0 / 8",
    smellF1: "94%",
    p50: "524 ms",
    cost: "$0.02",
    highlight: false,
  },
  {
    name: "claude-haiku-5.5 (chat LLM)",
    fileF1: "100%",
    fp: "0 / 8",
    smellF1: "97%",
    p50: "2,430 ms",
    cost: "$0.38",
    highlight: false,
  },
  {
    name: "impeccable (62-rule Rust static)",
    fileF1: "29%",
    fp: "0 / 8",
    smellF1: "—",
    p50: "62 ms",
    cost: "$0.00",
    highlight: false,
  },
];

export const CONFIG_SNIPPET = `import { defineConfig } from "designsdk";

export default defineConfig({
  model: "liquid/d1.3-ultra",
  rules: {
    context_leakage: "error",
    marketing_slop: "error",
    fake_telemetry: "error",
    eyebrow_tactical: "warn",
    second_order_slop: "off",
  },
  brand: {
    domain: "B2B invoicing app",
    voice: "Plain, literal, concise. No exclamation marks.",
    avoid: ["purple gradients", "glowing blobs", "emojis in buttons"],
  },
  custom: {
    no_jargon: "Does the UI expose internal accounting codes to customers?",
  },
});`;
