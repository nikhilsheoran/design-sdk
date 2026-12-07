import { readFile } from "node:fs/promises";
import { extractLintPayload } from "./diff.js";
import {
  compileRules,
  type CompiledRule,
  type DesignConfig,
  type RuleLevel,
} from "./rules.js";
import { runStaticChecks } from "./static.js";

export const DEFAULT_MODEL = "liquid/d1.3-ultra";
export const DEFAULT_ENDPOINT = "https://design-sdk-gamma.vercel.app/api/lint";
const GATEWAY_DECISIONS_URL = "https://ai-gateway.vercel.sh/v1/decisions";

export interface LintIssue {
  ruleId: string;
  ruleName: string;
  level: Exclude<RuleLevel, "off">;
  source: "static" | "decision";
  probability?: number;
  line?: number;
  message: string;
  fix: string;
}

export interface LintResult {
  file?: string;
  issues: LintIssue[];
  scores: Record<string, number>;
  latencyMs: number;
  mode: "hosted" | "byok" | "static-only";
  model?: string;
  error?: string;
}

export interface LintCodeOptions {
  config?: DesignConfig;
  filePath?: string;
  staticOnly?: boolean;
  apiKey?: string;
  endpoint?: string;
  model?: string;
  timeoutMs?: number;
}

export async function lintCode(
  code: string,
  options: LintCodeOptions = {},
): Promise<LintResult> {
  const started = performance.now();
  const config = options.config ?? {};

  if (code.includes("design-sdk-disable-file") || code.includes("design-lint-disable-file")) {
    return {
      file: options.filePath,
      issues: [],
      scores: {},
      latencyMs: Math.round(performance.now() - started),
      mode: "static-only",
    };
  }

  const compiled = compileRules(config);
  const byId = new Map<string, CompiledRule>(compiled.map((r) => [r.id, r]));

  const issues: LintIssue[] = [];
  const scores: Record<string, number> = {};
  const caughtByStatic = new Set<string>();

  // Tier 0: Instant local static checks (<2ms)
  for (const hit of runStaticChecks(code)) {
    const rule = byId.get(hit.ruleId);
    if (!rule) continue;
    if (isIgnored(code, hit.ruleId)) continue;
    caughtByStatic.add(hit.ruleId);
    scores[hit.ruleId] = 1;
    issues.push({
      ruleId: rule.id,
      ruleName: rule.name,
      level: rule.level,
      source: "static",
      line: hit.line,
      message: hit.reason,
      fix: rule.fix,
    });
  }

  const remaining = compiled.filter(
    (r) => !caughtByStatic.has(r.id) && !isIgnored(code, r.id),
  );

  if (options.staticOnly || remaining.length === 0) {
    return {
      file: options.filePath,
      issues,
      scores,
      latencyMs: Math.round(performance.now() - started),
      mode: "static-only",
    };
  }

  const apiKey = options.apiKey ?? process.env.AI_GATEWAY_API_KEY;
  const model =
    options.model ??
    process.env.DESIGN_SDK_MODEL ??
    config.model ??
    DEFAULT_MODEL;
  const endpoint =
    options.endpoint ??
    process.env.DESIGN_SDK_ENDPOINT ??
    config.endpoint ??
    DEFAULT_ENDPOINT;
  const timeoutMs = options.timeoutMs ?? 8000;

  try {
    const decisionScores = apiKey
      ? await callGatewayDirect(model, code, remaining, apiKey, timeoutMs)
      : await callHostedProxy(endpoint, model, code, remaining, timeoutMs);

    for (const rule of remaining) {
      const p = decisionScores[rule.id] ?? 0;
      scores[rule.id] = p;
      if (p >= rule.threshold) {
        issues.push({
          ruleId: rule.id,
          ruleName: rule.name,
          level: rule.level,
          source: "decision",
          probability: p,
          message: rule.name,
          fix: rule.fix,
        });
      }
    }

    return {
      file: options.filePath,
      issues,
      scores,
      latencyMs: Math.round(performance.now() - started),
      mode: apiKey ? "byok" : "hosted",
      model,
    };
  } catch (err: any) {
    return {
      file: options.filePath,
      issues,
      scores,
      latencyMs: Math.round(performance.now() - started),
      mode: apiKey ? "byok" : "hosted",
      model,
      error: err?.message || String(err),
    };
  }
}

export async function lintFiles(
  filePaths: string[],
  options: Omit<LintCodeOptions, "filePath"> & { cwd?: string } = {},
): Promise<LintResult[]> {
  const cwd = options.cwd ?? process.cwd();
  return Promise.all(
    filePaths.map(async (fp) => {
      const fullCode = await readFile(fp, "utf8");
      const { content } = await extractLintPayload(fp, fullCode, cwd);
      return lintCode(content, { ...options, filePath: fp });
    }),
  );
}

async function callGatewayDirect(
  model: string,
  code: string,
  rules: CompiledRule[],
  apiKey: string,
  timeoutMs: number,
): Promise<Record<string, number>> {
  const res = await fetch(GATEWAY_DECISIONS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: `Review this UI component code for design smells:\n\n\`\`\`tsx\n${code}\n\`\`\``,
      questions: rules.map((r) => ({
        name: r.id,
        type: "predicate",
        instructions: r.instructions,
      })),
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const data: any = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Gateway HTTP ${res.status}`);
  }

  const out: Record<string, number> = {};
  const answers: any[] = data.answers || [];
  for (let i = 0; i < answers.length; i++) {
    const key = answers[i]?.name || rules[i]?.id;
    if (key && typeof answers[i]?.probability === "number") {
      out[key] = answers[i].probability;
    }
  }
  return out;
}

async function callHostedProxy(
  endpoint: string,
  model: string,
  code: string,
  rules: CompiledRule[],
  timeoutMs: number,
): Promise<Record<string, number>> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      code,
      rules: rules.map((r) => ({
        id: r.id,
        instructions: r.instructions,
      })),
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const data: any = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Proxy HTTP ${res.status}`);
  }
  return data.scores || {};
}

function isIgnored(code: string, ruleId: string): boolean {
  return (
    code.includes(`design-sdk-ignore ${ruleId}`) ||
    code.includes(`design-lint-ignore ${ruleId}`)
  );
}
