import { useState } from "react";
import { Segmented } from "../components/Segmented";
import { CONFIG_RULES } from "../presets";
import type { RuleLevel } from "../presets";

const LEVELS: { value: RuleLevel; label: string }[] = [
  { value: "error", label: "Error" },
  { value: "warn", label: "Warn" },
  { value: "off", label: "Off" },
];

export function Rules() {
  const [levels, setLevels] = useState<Record<string, RuleLevel>>(
    () => Object.fromEntries(CONFIG_RULES.map((r) => [r.id, r.level])),
  );

  return (
    <div className="split">
      <ul className="rules">
        {CONFIG_RULES.map((r) => (
          <li key={r.id} className={levels[r.id] === "off" ? "is-off" : ""}>
            <div className="rule-text">
              <code className="rule-id">{r.id}</code>
              <p>{r.prompt}</p>
            </div>
            <Segmented
              mode="radio"
              className="sm levels"
              label={`${r.label} level`}
              options={LEVELS}
              value={levels[r.id]}
              onChange={(l) => setLevels((s) => ({ ...s, [r.id]: l }))}
            />
          </li>
        ))}
      </ul>

      <pre className="well config">
        <span className="c-mut">{"// design.config.ts"}</span>
        {"\n"}
        <span className="c-key">import</span> {"{ defineConfig }"} <span className="c-key">from</span>{" "}
        <span className="c-str">&quot;designsdk&quot;</span>;{"\n\n"}
        <span className="c-key">export default</span> defineConfig({"{"}
        {"\n  rules: {"}
        {CONFIG_RULES.map((r) => (
          <span key={`${r.id}-${levels[r.id]}`} className="cfg-line">
            {"    "}
            {r.id}: <span className={`c-lvl ${levels[r.id]}`}>&quot;{levels[r.id]}&quot;</span>,
          </span>
        ))}
        {"  },\n});"}
      </pre>
    </div>
  );
}
