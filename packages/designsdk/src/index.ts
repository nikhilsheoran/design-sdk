import type { DesignConfig } from "./rules.js";

export function defineConfig(config: DesignConfig): DesignConfig {
  return config;
}

export {
  BUILTIN_RULES,
  compileRules,
  type BrandConfig,
  type BuiltinRuleId,
  type CompiledRule,
  type CustomRuleDef,
  type DesignConfig,
  type RuleLevel,
  type RuleOverride,
} from "./rules.js";

export {
  DEFAULT_ENDPOINT,
  DEFAULT_MODEL,
  lintCode,
  lintFiles,
  type LintCodeOptions,
  type LintIssue,
  type LintResult,
} from "./engine.js";

export { runStaticChecks, type StaticFinding } from "./static.js";
