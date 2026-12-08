import { useState } from "react";
import { CONFIG_RULES } from "../presets";
import type { RuleLevel } from "../presets";

const LEVELS: RuleLevel[] = ["error", "warn", "off"];

export function Rules() {
  const [levels, setLevels] = useState<Record<string, RuleLevel>>(
    () => Object.fromEntries(CONFIG_RULES.map((r) => [r.id, r.level])),
  );

  const config = [
    'import { defineConfig } from "designsdk";',
    "",
    "export default defineConfig({",
    "  rules: {",
    ...CONFIG_RULES.map((r) => `    ${r.id}: "${levels[r.id]}",`),
    "  },",
    "});",
  ].join("\n");

  return (
    <div className="split">
      <ul className="rules">
        {CONFIG_RULES.map((r) => (
          <li key={r.id} className={levels[r.id] === "off" ? "is-off" : ""}>
            <div>
              <div className="mono small">{r.id}</div>
              <p>{r.prompt}</p>
            </div>
            <div className="levels" role="radiogroup" aria-label={`${r.label} level`}>
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={levels[r.id] === l}
                  className={`lvl ${l} ${levels[r.id] === l ? "on" : ""}`}
                  onClick={() => setLevels((s) => ({ ...s, [r.id]: l }))}
                >
                  {l}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <pre className="code config">
        <span className="muted">// design.config.ts</span>
        {"\n"}
        {config}
      </pre>
    </div>
  );
}
