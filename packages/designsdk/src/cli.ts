#!/usr/bin/env node
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, watch } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";
import { promisify } from "node:util";
import { loadConfig, loadEnvApiKey } from "./config.js";
import {
  DEFAULT_MODEL,
  lintFiles,
  type LintIssue,
  type LintResult,
} from "./engine.js";
import { BUILTIN_RULES, compileRules, type DesignConfig } from "./rules.js";

const execFileAsync = promisify(execFile);

const DEFAULT_UI_EXTS = [
  ".tsx",
  ".jsx",
  ".vue",
  ".svelte",
  ".html",
  ".htm",
  ".css",
  ".erb",
  ".heex",
];
const STATE_FILE = ".design-sdk/state.json";

interface HookState {
  hashes: Record<string, string>;
}

function sha16(content: string): string {
  return createHash("sha256").update(content).digest("hex").slice(0, 16);
}

function makeExtSet(config: DesignConfig): Set<string> {
  return new Set(
    (config.extensions ?? DEFAULT_UI_EXTS).map((e) => e.toLowerCase()),
  );
}

async function loadState(cwd: string): Promise<HookState> {
  try {
    return JSON.parse(await readFile(join(cwd, STATE_FILE), "utf8"));
  } catch {
    return { hashes: {} };
  }
}

async function saveState(cwd: string, state: HookState): Promise<void> {
  await mkdir(join(cwd, ".design-sdk"), { recursive: true });
  await writeFile(
    join(cwd, STATE_FILE),
    JSON.stringify(state, null, 2),
    "utf8",
  );
}

async function getGitDirtyUiFiles(
  cwd: string,
  exts: Set<string>,
): Promise<string[]> {
  try {
    const { stdout } = await execFileAsync(
      "git",
      ["status", "--porcelain", "-uall"],
      { cwd, maxBuffer: 512 * 1024 },
    );
    const out: string[] = [];
    for (const line of stdout.split("\n")) {
      if (!line.trim()) continue;
      const status = line.slice(0, 2);
      if (status.includes("D")) continue;
      const raw = line.slice(3).trim().replace(/^"|"$/g, "");
      const fp = raw.includes(" -> ") ? raw.split(" -> ").pop()! : raw;
      if (exts.has(extname(fp).toLowerCase())) {
        out.push(resolve(cwd, fp));
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function readStdin(): Promise<string> {
  if (process.stdin.isTTY) return "";
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

function formatResult(cwd: string, res: LintResult): string {
  const rel = res.file ? relative(cwd, res.file) || res.file : "<stdin>";
  return res.issues
    .map((iss: LintIssue) => {
      const loc = iss.line ? `${rel}:${iss.line}` : rel;
      const conf =
        iss.probability != null ? ` p=${iss.probability.toFixed(2)}` : "";
      return [
        `design-sdk [${iss.level}] ${loc} (${iss.ruleId}${conf})`,
        `  ${iss.message}`,
        `  Fix: ${iss.fix} (or // design-sdk-ignore ${iss.ruleId}: <reason>)`,
      ].join("\n");
    })
    .join("\n");
}

async function cmdCheck(args: string[]) {
  const cwd = process.cwd();
  const config = await loadConfig(cwd);
  const exts = makeExtSet(config);

  const staticOnly = args.includes("--static-only");
  const jsonOut = args.includes("--json");
  const modelIdx = args.indexOf("--model");
  const model =
    modelIdx >= 0 && args[modelIdx + 1] ? args[modelIdx + 1] : undefined;

  const rawFiles = args.filter(
    (a, i) => !a.startsWith("--") && (modelIdx < 0 || i !== modelIdx + 1),
  );
  const targets = rawFiles.length
    ? rawFiles.map((f) => resolve(cwd, f))
    : await getGitDirtyUiFiles(cwd, exts);

  if (targets.length === 0) {
    if (jsonOut) console.log(JSON.stringify({ results: [] }));
    else console.log("design-sdk: no modified UI files.");
    process.exit(0);
  }

  const apiKey = staticOnly ? undefined : await loadEnvApiKey(cwd);
  const results = await lintFiles(targets, {
    cwd,
    config,
    staticOnly,
    apiKey,
    model,
  });

  if (jsonOut) {
    console.log(JSON.stringify({ results }, null, 2));
  } else {
    for (const r of results) {
      if (r.issues.length > 0) console.error(formatResult(cwd, r));
      if (r.error) console.error(`design-sdk [note] ${r.error}`);
    }
    const totalErrors = results.reduce(
      (n, r) => n + r.issues.filter((i) => i.level === "error").length,
      0,
    );
    const totalWarns = results.reduce(
      (n, r) => n + r.issues.filter((i) => i.level === "warn").length,
      0,
    );
    if (totalErrors === 0 && totalWarns === 0) {
      const maxMs = Math.max(...results.map((r) => r.latencyMs));
      console.log(
        `design-sdk: clean (${results.length} file${results.length === 1 ? "" : "s"}, ${maxMs}ms)`,
      );
    }
  }

  const hasError = results.some((r) =>
    r.issues.some((i) => i.level === "error"),
  );
  process.exit(hasError ? 2 : 0);
}

async function cmdHook() {
  const cwd = process.cwd();
  const config = await loadConfig(cwd);
  const exts = makeExtSet(config);

  const stdinText = await readStdin();
  const candidates = new Set<string>();

  if (stdinText.trim()) {
    try {
      const payload = JSON.parse(stdinText);
      const fp = payload?.tool_input?.file_path || payload?.file_path;
      if (typeof fp === "string" && exts.has(extname(fp).toLowerCase())) {
        candidates.add(resolve(cwd, fp));
      }
    } catch {}
  }

  // Also check git-dirty UI files so Python/Bash shell edits are always caught
  for (const dirty of await getGitDirtyUiFiles(cwd, exts)) {
    candidates.add(dirty);
  }

  if (candidates.size === 0) process.exit(0);

  const state = await loadState(cwd);
  const changed: string[] = [];

  for (const fp of candidates) {
    try {
      const st = await stat(fp);
      if (!st.isFile()) continue;
      const hash = sha16(await readFile(fp, "utf8"));
      if (state.hashes[fp] !== hash) {
        state.hashes[fp] = hash;
        changed.push(fp);
      }
    } catch {}
  }

  if (changed.length === 0) process.exit(0);

  const apiKey = await loadEnvApiKey(cwd);
  const results = await lintFiles(changed, { cwd, config, apiKey });
  await saveState(cwd, state);

  let hasBlocking = false;
  for (const r of results) {
    if (r.issues.length > 0) {
      console.error(formatResult(cwd, r));
      if (r.issues.some((i) => i.level === "error")) hasBlocking = true;
    }
  }

  process.exit(hasBlocking ? 2 : 0);
}

async function cmdWatch(dirArg?: string) {
  const cwd = process.cwd();
  const config = await loadConfig(cwd);
  const exts = makeExtSet(config);
  const root = resolve(cwd, dirArg || ".");
  const apiKey = await loadEnvApiKey(cwd);
  const hashes = new Map<string, string>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  console.log(
    `design-sdk watch: ${relative(cwd, root) || "."} (model=${config.model ?? DEFAULT_MODEL})`,
  );

  watch(root, { recursive: true }, (_event, filename) => {
    if (!filename) return;
    if (
      filename.includes("node_modules") ||
      filename.includes(".git") ||
      filename.includes(".design-sdk") ||
      filename.includes("dist")
    ) {
      return;
    }
    const full = resolve(root, filename);
    if (!exts.has(extname(full).toLowerCase())) return;

    const prev = timers.get(full);
    if (prev) clearTimeout(prev);
    timers.set(
      full,
      setTimeout(async () => {
        timers.delete(full);
        try {
          const content = await readFile(full, "utf8");
          const h = sha16(content);
          if (hashes.get(full) === h) return;
          hashes.set(full, h);

          const [res] = await lintFiles([full], { cwd, config, apiKey });
          if (res.issues.length > 0) {
            console.error(`\n${formatResult(cwd, res)} (${res.latencyMs}ms)`);
          } else {
            console.log(
              `design-sdk [ok] ${relative(cwd, full)} (${res.latencyMs}ms)`,
            );
          }
        } catch {}
      }, 150),
    );
  });
}

async function cmdInit() {
  const cwd = process.cwd();
  const hookCmd = "npx -y designsdk hook";

  // 1. Wire Claude Code hooks (.claude/settings.json)
  const claudeDir = join(cwd, ".claude");
  const settingsPath = join(claudeDir, "settings.json");
  await mkdir(claudeDir, { recursive: true });

  let settings: any = {};
  try {
    settings = JSON.parse(await readFile(settingsPath, "utf8"));
  } catch {}

  settings.hooks = settings.hooks || {};
  settings.hooks.PostToolUse = settings.hooks.PostToolUse || [];
  if (!JSON.stringify(settings.hooks.PostToolUse).includes("designsdk")) {
    settings.hooks.PostToolUse.push({
      matcher: "Edit|Write|MultiEdit|Bash",
      hooks: [{ type: "command", command: hookCmd }],
    });
  }

  settings.hooks.Stop = settings.hooks.Stop || [];
  if (!JSON.stringify(settings.hooks.Stop).includes("designsdk")) {
    settings.hooks.Stop.push({
      hooks: [{ type: "command", command: hookCmd }],
    });
  }

  await writeFile(settingsPath, JSON.stringify(settings, null, 2) + "\n", "utf8");

  // 2. Create design.config.json if none exists
  const configPath = join(cwd, "design.config.json");
  if (!existsSync(configPath) && !existsSync(join(cwd, "design.config.ts"))) {
    const starter: DesignConfig = {
      model: DEFAULT_MODEL,
      rules: {
        context_leakage: "error",
        marketing_slop: "error",
        fake_telemetry: "error",
        emoji_decoration: "error",
        eyebrow_tactical: "warn",
        purple_aurora: "warn",
        card_inception: "warn",
        second_order_slop: "warn",
      },
      brand: {
        voice: "Plain, literal, concise.",
      },
    };
    await writeFile(configPath, JSON.stringify(starter, null, 2) + "\n", "utf8");
    console.log(`Created ${relative(cwd, configPath)}`);
  }

  console.log(
    `Wired design-sdk hooks into ${relative(cwd, settingsPath)} (Edit|Write|MultiEdit|Bash + Stop).`,
  );
  console.log(
    "Ready. Works immediately on the free hosted tier, or set AI_GATEWAY_API_KEY to go direct.",
  );
}

async function cmdRules() {
  const config = await loadConfig(process.cwd());
  const compiled = compileRules(config);
  for (const r of compiled) {
    console.log(
      `${r.id.padEnd(20)} [${r.level.padEnd(5)}] t=${r.threshold.toFixed(2)}  ${r.name}`,
    );
  }
  console.log(
    `\n${compiled.length} active rules (${Object.keys(BUILTIN_RULES).length} built-in). Customize in design.config.json or design.config.ts.`,
  );
}

const [cmd, ...rest] = process.argv.slice(2);
switch (cmd) {
  case "init":
    await cmdInit();
    break;
  case "check":
    await cmdCheck(rest);
    break;
  case "hook":
    await cmdHook();
    break;
  case "watch":
    await cmdWatch(rest[0]);
    break;
  case "rules":
    await cmdRules();
    break;
  default:
    console.log(
      [
        "designsdk — the design & brand layer for coding agents",
        "",
        "Usage:",
        "  npx designsdk init           Wire PostToolUse (Edit|Write|Bash) + Stop hooks",
        "  npx designsdk check [files]  Lint files or git-dirty UI files",
        "  npx designsdk hook           Agent hook runner (catches shell/Python edits)",
        "  npx designsdk watch [dir]    Live filesystem watcher",
        "  npx designsdk rules          List active built-in & custom rules",
      ].join("\n"),
    );
}
