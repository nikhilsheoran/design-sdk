export type BuiltinRuleId =
  | "eyebrow_tactical"
  | "context_leakage"
  | "fake_telemetry"
  | "purple_aurora"
  | "card_inception"
  | "emoji_decoration"
  | "marketing_slop"
  | "second_order_slop";

export type RuleLevel = "error" | "warn" | "off";

export interface RuleOverride {
  level?: RuleLevel;
  threshold?: number;
  instructions?: string;
  fix?: string;
}

export interface CustomRuleDef {
  instructions: string;
  level?: Exclude<RuleLevel, "off">;
  threshold?: number;
  fix?: string;
}

export interface BrandConfig {
  /** Short plain-English description of your product's voice and copy tone */
  voice?: string;
  /** Visual or copy patterns that are off-brand for your product */
  avoid?: string[];
  /** Product domain context so rules don't false-positive (e.g. "developer Postgres CLI", "literary magazine") */
  domain?: string;
}

export interface DesignConfig {
  /** Decision model on Vercel AI Gateway or hosted proxy. Default: "liquid/d1.3-ultra" */
  model?: string;
  /** Default probability threshold (0-1). Default: 0.65 */
  threshold?: number;
  /** Hosted proxy endpoint when no local API key is set */
  endpoint?: string;
  /** File extensions to lint. Defaults to common UI files */
  extensions?: string[];
  /** Built-in rule overrides: "error" | "warn" | "off" or detailed object */
  rules?: Partial<Record<BuiltinRuleId, RuleLevel | RuleOverride>>;
  /** Custom prompt-based rules evaluated in the exact same decision pass */
  custom?: Record<string, string | CustomRuleDef>;
  /** Optional brand layer guidelines compiled into decision predicates */
  brand?: BrandConfig;
}

export interface CompiledRule {
  id: string;
  name: string;
  level: Exclude<RuleLevel, "off">;
  threshold: number;
  instructions: string;
  fix: string;
  builtin: boolean;
}

export const BUILTIN_RULES: Record<
  BuiltinRuleId,
  {
    name: string;
    defaultLevel: Exclude<RuleLevel, "off">;
    defaultThreshold: number;
    instructions: string;
    fix: string;
  }
> = {
  eyebrow_tactical: {
    name: "Monospace Eyebrows & Tactical Furniture",
    defaultLevel: "warn",
    defaultThreshold: 0.7,
    instructions:
      "Does this UI add decorative tiny uppercase monospace 'eyebrow' labels, numbered prefixes (01 //), or tactical HUD furniture (e.g. 'ACTIVE | 37 UNITS', 'SYS.02') above headings or cards that aren't needed to understand the heading?",
    fix: "Remove decorative uppercase/monospace eyebrow labels; let the heading stand on its own.",
  },
  context_leakage: {
    name: "Context Leakage in Copy & Headers",
    defaultLevel: "error",
    defaultThreshold: 0.65,
    instructions:
      "Does user-facing UI copy leak backend/build/framework/prompt/database implementation details to an end user who is NOT using a dev tool about that tech (e.g. 'Built with Next.js & Postgres', 'Real services, no mocks', 'All files processed locally in your browser', 'in the BullMQ queue', or raw DB enum names)? Do NOT flag legitimate developer documentation or CLI tool pages where the product itself is a dev tool.",
    fix: "Audit user-facing copy through the end user's eyes and remove backend, architecture, or prompt trivia.",
  },
  fake_telemetry: {
    name: "Pulsing Badges & Fake Telemetry",
    defaultLevel: "error",
    defaultThreshold: 0.65,
    instructions:
      "Does this UI use pulsing/pinging animated status dots (animate-pulse, animate-ping) or fake telemetry badges ('SYSTEM READY', 'LIVE', 'ACTIVE', 'VERIFIED') for static or nominal states? Do NOT flag animated indicators conditionally rendered ONLY during real in-flight work (like status === 'syncing') or static badges for actual errors/disconnections.",
    fix: "Reserve pulsing indicators strictly for real in-flight work and badges for exceptional states.",
  },
  purple_aurora: {
    name: "Generic Purple / Aurora Monoculture",
    defaultLevel: "warn",
    defaultThreshold: 0.65,
    instructions:
      "Does this UI rely on generic AI-default indigo/purple gradients (#6366f1, #8b5cf6, from-indigo-500 to-purple-600) combined with glowing background aurora blur blobs? Do NOT flag a clean neutral UI that uses a single flat solid purple brand accent button with no gradients or blobs.",
    fix: "Replace generic purple/indigo gradients and glowing blobs with high-contrast neutrals and a single flat accent.",
  },
  card_inception: {
    name: "Fingernail Cards & Card Inception",
    defaultLevel: "warn",
    defaultThreshold: 0.7,
    instructions:
      "Does this UI nest bordered/shadowed cards inside other cards (card inception), stack redundant card wrappers in a uniform auto-fit grid, or use decorative fingernail/pill notch tabs on cards?",
    fix: "Flatten nested cards; use whitespace, 1px dividers, and typographic hierarchy instead.",
  },
  emoji_decoration: {
    name: "Emoji & Icon Over-Decoration",
    defaultLevel: "error",
    defaultThreshold: 0.65,
    instructions:
      "Does this UI slap decorative emojis (🚀, ✨, 💡, 🔥, ⚡, 🎯) onto headings, navigation links, buttons, or feature bullets?",
    fix: "Remove decorative emojis from UI controls and headings; use a consistent icon set only where it adds clarity.",
  },
  marketing_slop: {
    name: "Performative Marketing Copy",
    defaultLevel: "error",
    defaultThreshold: 0.65,
    instructions:
      "Does the UI copy use cliché AI marketing buzzwords ('Supercharge', 'Elevate', 'Unleash', 'Streamline', 'Empower', 'Unlock seamless'), empty contrast formulas ('It's not just X — it's Y'), redundant helper text beside obvious buttons, or instructional disabled button labels ('Fill out all fields above to unlock')?",
    fix: "Rewrite into plain, literal, direct product copy and remove redundant hints.",
  },
  second_order_slop: {
    name: "Second-Order 'Tasteful AI' Trap",
    defaultLevel: "warn",
    defaultThreshold: 0.7,
    instructions:
      "Does this UI over-correct into the cliché 'tasteful indie-hacker AI' template (warm cream #FBF9F5 background + editorial serif like Fraunces/Playfair + JetBrains Mono + terracotta/sage accents + '//' slashes) on a domain where it doesn't belong (like a B2B accounting/invoice/admin tool)? Do NOT flag an actual literary magazine, essay publication, or editorial site where serif + warm paper is genuinely domain-appropriate.",
    fix: "Match typography, palette, and layout to the actual product domain.",
  },
};

export function compileRules(config: DesignConfig = {}): CompiledRule[] {
  const globalThreshold = config.threshold ?? 0.65;
  const domainNote = config.brand?.domain
    ? ` Product domain context: ${config.brand.domain}.`
    : "";

  const compiled: CompiledRule[] = [];

  for (const [id, def] of Object.entries(BUILTIN_RULES) as [
    BuiltinRuleId,
    (typeof BUILTIN_RULES)[BuiltinRuleId],
  ][]) {
    const override = config.rules?.[id];
    if (override === "off") continue;
    if (typeof override === "object" && override.level === "off") continue;

    const level: Exclude<RuleLevel, "off"> =
      typeof override === "string"
        ? override
        : (override?.level as Exclude<RuleLevel, "off"> | undefined) ?? def.defaultLevel;
    const threshold =
      typeof override === "object" && override.threshold != null
        ? override.threshold
        : config.threshold != null
          ? globalThreshold
          : def.defaultThreshold;

    compiled.push({
      id,
      name: def.name,
      level,
      threshold,
      instructions:
        (typeof override === "object" && override.instructions
          ? override.instructions
          : def.instructions) + domainNote,
      fix:
        typeof override === "object" && override.fix ? override.fix : def.fix,
      builtin: true,
    });
  }

  if (config.brand?.voice) {
    compiled.push({
      id: "brand_voice",
      name: "Brand Voice Alignment",
      level: "warn",
      threshold: globalThreshold,
      instructions: `Does the user-facing UI copy violate this brand voice guideline: "${config.brand.voice}"?${domainNote}`,
      fix: `Rewrite copy to match brand voice: ${config.brand.voice}`,
      builtin: false,
    });
  }

  if (config.brand?.avoid && config.brand.avoid.length > 0) {
    const list = config.brand.avoid.join(", ");
    compiled.push({
      id: "brand_avoid",
      name: "Off-Brand Pattern",
      level: "error",
      threshold: globalThreshold,
      instructions: `Does this UI component use any of these forbidden off-brand patterns: ${list}?${domainNote}`,
      fix: `Remove off-brand patterns (${list}).`,
      builtin: false,
    });
  }

  if (config.custom) {
    for (const [id, raw] of Object.entries(config.custom)) {
      if (typeof raw === "string") {
        compiled.push({
          id,
          name: id,
          level: "warn",
          threshold: globalThreshold,
          instructions: raw + domainNote,
          fix: `Update component to satisfy custom rule "${id}".`,
          builtin: false,
        });
      } else {
        compiled.push({
          id,
          name: id,
          level: raw.level ?? "warn",
          threshold: raw.threshold ?? globalThreshold,
          instructions: raw.instructions + domainNote,
          fix: raw.fix ?? `Update component to satisfy custom rule "${id}".`,
          builtin: false,
        });
      }
    }
  }

  return compiled;
}
