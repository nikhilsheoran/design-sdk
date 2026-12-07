import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { DesignConfig } from "./rules.js";

const CONFIG_CANDIDATES = [
  "design.config.json",
  "design.config.mjs",
  "design.config.js",
  "design.config.ts",
];

export async function loadConfig(cwd: string): Promise<DesignConfig> {
  for (const name of CONFIG_CANDIDATES) {
    const full = join(cwd, name);
    if (!existsSync(full)) continue;

    if (name.endsWith(".json")) {
      try {
        return JSON.parse(await readFile(full, "utf8")) as DesignConfig;
      } catch {
        return {};
      }
    }

    try {
      const mod = await import(pathToFileURL(full).href);
      return (mod.default ?? mod) as DesignConfig;
    } catch {
      // If Node without TS strip-types tries to load .ts, fallback gracefully
      return {};
    }
  }
  return {};
}

export async function loadEnvApiKey(cwd: string): Promise<string | undefined> {
  if (process.env.AI_GATEWAY_API_KEY) return process.env.AI_GATEWAY_API_KEY;
  try {
    const txt = await readFile(join(cwd, ".env"), "utf8");
    const m = txt.match(/^AI_GATEWAY_API_KEY=(.+)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  } catch {}
  return undefined;
}
