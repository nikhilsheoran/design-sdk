import { useEffect, useRef, useState } from "react";
import { Play } from "@phosphor-icons/react";
import { Segmented } from "../components/Segmented";
import { CUSTOM_RULE_EXAMPLE, FLAG_THRESHOLD, PLAYGROUND_RULES, PRESETS } from "../presets";

interface LintResponse {
  scores: Record<string, number>;
  model: string;
  latencyMs: number;
  error?: string;
}

const CUSTOM_ID = "custom_rule";

export function Playground() {
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [code, setCode] = useState(PRESETS[0].code);
  const [customRule, setCustomRule] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LintResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const rule = customRule.trim();
  const rules = [...PLAYGROUND_RULES, ...(rule ? [{ id: CUSTOM_ID, label: rule, instructions: rule }] : [])];

  function pick(id: string) {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setCode(p.code);
    setResult(null);
    setError(null);
  }

  async function run() {
    if (!code.trim() || loading) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/lint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, rules: rules.map(({ id, instructions }) => ({ id, instructions })) }),
        signal: ctrl.signal,
      });
      const data = (await res.json().catch(() => ({}))) as Partial<LintResponse>;
      if (!res.ok || !data.scores) setError(data.error || `Request failed (${res.status}).`);
      else setResult(data as LintResponse);
    } catch (err) {
      if (!ctrl.signal.aborted) setError(err instanceof Error ? err.message : "Network error.");
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  }

  return (
    <div className="split">
      <div className="col">
        <Segmented
          className="sm"
          label="Presets"
          options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
          value={presetId}
          onChange={pick}
        />
        <textarea
          className="well editor"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setPresetId("custom");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              run();
            }
          }}
          spellCheck={false}
          wrap="off"
          aria-label="Component source"
        />
        <div className="ask">
          <input
            className="ask-input"
            value={customRule}
            onChange={(e) => setCustomRule(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && run()}
            placeholder={`Add a rule: ${CUSTOM_RULE_EXAMPLE}`}
            aria-label="Custom rule"
          />
          <button type="button" className="btn primary sm" onClick={run} disabled={loading || !code.trim()}>
            <Play size={11} weight="fill" />
            {loading ? "Checking" : "Run"}
          </button>
        </div>
      </div>

      <div className="col">
        <div className="meta">
          <span>{result ? result.model : "Scores appear here"}</span>
          <span>{result ? `${result.latencyMs}ms` : "Cmd + Enter to run"}</span>
        </div>
        <ul className={`bars ${loading ? "is-loading" : ""}`}>
          {rules.map((r, i) => {
            const score = result?.scores[r.id] ?? 0;
            const tone = !result ? "" : score >= FLAG_THRESHOLD ? "err" : "ok";
            return (
              <li key={r.id}>
                <span className="bar-label" title={r.label}>
                  {r.label}
                </span>
                <span className="track">
                  <span
                    className={`fill ${tone}`}
                    style={{ width: `${Math.max(score * 100, result ? 3 : 0)}%`, transitionDelay: `${i * 60}ms` }}
                  />
                </span>
                <span className={`num ${tone}`}>{result ? score.toFixed(2) : "—"}</span>
              </li>
            );
          })}
        </ul>
        {error && <p className="fail">{error}</p>}
        <p className="hint">
          Flags at <span className="threshold">{FLAG_THRESHOLD.toFixed(2)}</span> or higher. Real model, real request.
        </p>
      </div>
    </div>
  );
}
