import { useEffect, useRef, useState } from "react";
import { animate, motion } from "motion/react";
import { ChatText, CheckCircle, Play, WarningCircle } from "@phosphor-icons/react";
import {
  CUSTOM_RULE_EXAMPLE,
  FLAG_THRESHOLD,
  PLAYGROUND_RULES,
  PRESETS,
} from "../presets";

interface LintApiResponse {
  scores: Record<string, number>;
  model: string;
  latencyMs: number;
  error?: string;
}

type Status = "idle" | "loading" | "done" | "error";

const CUSTOM_ID = "custom_rule";

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const controls = animate(0, value, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString();
      },
    });
    return () => controls.stop();
  }, [value]);
  return <span ref={ref}>0</span>;
}

export function Playground() {
  const [presetId, setPresetId] = useState<string>(PRESETS[0].id);
  const [code, setCode] = useState(PRESETS[0].code);
  const [customRule, setCustomRule] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<LintApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const trimmedRule = customRule.trim();
  const rules = [
    ...PLAYGROUND_RULES,
    ...(trimmedRule ? [{ id: CUSTOM_ID, label: trimmedRule, instructions: trimmedRule }] : []),
  ];

  const flagged = result
    ? rules.filter((r) => (result.scores[r.id] ?? 0) >= FLAG_THRESHOLD).length
    : 0;

  function selectPreset(id: string) {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(preset.id);
    setCode(preset.code);
    setResult(null);
    setError(null);
    setStatus("idle");
  }

  async function run() {
    if (!code.trim() || status === "loading") return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("loading");
    setError(null);

    try {
      const res = await fetch("/api/lint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          rules: rules.map((r) => ({ id: r.id, instructions: r.instructions })),
        }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => ({}))) as Partial<LintApiResponse>;
      if (!res.ok || !data.scores) {
        setError(data.error || `Request failed (${res.status}).`);
        setStatus("error");
        return;
      }
      setResult(data as LintApiResponse);
      setStatus("done");
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Network error.");
      setStatus("error");
    }
  }

  const lineCount = code.split("\n").length;

  return (
    <section id="demo" className="section">
      <header className="section-head">
        <h2>Test your own component.</h2>
        <p>Paste any TSX, add a rule in plain English, and run the same check your agent gets.</p>
      </header>

      <div className="pg">
        <div className="pg-editor">
          <div className="pg-bar">
            <div className="tabs" role="tablist" aria-label="Presets">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={presetId === p.id}
                  className={`tab ${presetId === p.id ? "is-active" : ""}`}
                  onClick={() => selectPreset(p.id)}
                >
                  {presetId === p.id && (
                    <motion.span
                      layoutId="pg-tab"
                      className="tab-bg"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <span className="tab-label">{p.label}</span>
                </button>
              ))}
              {presetId === "custom" && (
                <button type="button" role="tab" aria-selected className="tab is-active">
                  <motion.span layoutId="pg-tab" className="tab-bg" />
                  <span className="tab-label">Your code</span>
                </button>
              )}
            </div>
          </div>

          <div className="code-area">
            <div className="gutter" aria-hidden="true">
              {Array.from({ length: lineCount }, (_, i) => (
                <span key={i}>{i + 1}</span>
              ))}
            </div>
            <textarea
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
              rows={Math.max(lineCount, 16)}
            />
          </div>

          <label className="rule-input">
            <ChatText size={16} />
            <input
              value={customRule}
              onChange={(e) => setCustomRule(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
              placeholder={`Add a rule, e.g. “${CUSTOM_RULE_EXAMPLE}”`}
              aria-label="Custom rule"
            />
            {!customRule && (
              <button type="button" className="chip-btn" onClick={() => setCustomRule(CUSTOM_RULE_EXAMPLE)}>
                Try it
              </button>
            )}
          </label>
        </div>

        <div className="pg-results">
          <div className="pg-results-head">
            <div>
              <div className="latency">
                {result ? <CountUp value={result.latencyMs} /> : "—"}
                <span className="latency-unit">ms</span>
              </div>
              <div className="muted-sm">{result ? result.model : "Decision model latency"}</div>
            </div>
            {status === "done" && result && (
              <motion.span
                key={`${result.latencyMs}-${flagged}`}
                className={`verdict ${flagged ? "is-flagged" : "is-clean"}`}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 520, damping: 26 }}
              >
                {flagged ? <WarningCircle size={14} weight="fill" /> : <CheckCircle size={14} weight="fill" />}
                {flagged ? `${flagged} flagged` : "Clean"}
              </motion.span>
            )}
          </div>

          <ul className={`bars ${status === "loading" ? "is-loading" : ""}`}>
            {rules.map((r, i) => {
              const score = result?.scores[r.id] ?? 0;
              const isFlagged = score >= FLAG_THRESHOLD;
              return (
                <li key={r.id} className="bar-row">
                  <div className="bar-top">
                    <span className="bar-label" title={r.label}>
                      {r.label}
                    </span>
                    <span className={`bar-val ${result && isFlagged ? "c-danger" : ""}`}>
                      {result ? score.toFixed(2) : "—"}
                    </span>
                  </div>
                  <div className="bar-track">
                    <motion.div
                      className={`bar-fill ${isFlagged ? "is-flagged" : ""}`}
                      initial={false}
                      animate={{ width: `${Math.round(score * 100)}%` }}
                      transition={{ type: "spring", stiffness: 140, damping: 22, delay: result ? i * 0.04 : 0 }}
                    />
                    <span className="bar-threshold" style={{ left: `${FLAG_THRESHOLD * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>

          {error && <p className="pg-error">{error}</p>}

          <motion.button
            type="button"
            className="btn-primary btn-run"
            onClick={run}
            disabled={status === "loading" || !code.trim()}
            whileTap={{ scale: 0.98 }}
          >
            {status === "loading" ? (
              <span className="spinner on-accent" aria-hidden="true" />
            ) : (
              <Play size={14} weight="fill" />
            )}
            <span>{status === "loading" ? "Checking" : "Run check"}</span>
            <kbd>⌘↵</kbd>
          </motion.button>
          <p className="muted-sm center">Flags anything at or above {FLAG_THRESHOLD.toFixed(2)}.</p>
        </div>
      </div>
    </section>
  );
}
