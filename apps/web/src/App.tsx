import { useState } from "react";
import {
  BENCHMARK_ROWS,
  CONFIG_SNIPPET,
  PLAYGROUND_RULES,
  PRESETS,
} from "./presets";

interface LintApiResponse {
  scores: Record<string, number>;
  model: string;
  latencyMs: number;
  error?: string;
}

const INSTALL_CMD = "npx designsdk init";

export function App() {
  const [copied, setCopied] = useState(false);
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [code, setCode] = useState(PRESETS[0].code);
  const [customRule, setCustomRule] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LintApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  function copyInstall() {
    navigator.clipboard?.writeText(INSTALL_CMD);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function selectPreset(id: string) {
    const found = PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(found.id);
    setCode(found.code);
    setResult(null);
    setError(null);
  }

  async function runPlayground() {
    setLoading(true);
    setError(null);
    const rules = [...PLAYGROUND_RULES];
    if (customRule.trim()) {
      rules.push({
        id: "custom_rule",
        label: "custom_rule",
        instructions: customRule.trim(),
      });
    }

    try {
      const res = await fetch("/api/lint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          rules: rules.map((r) => ({ id: r.id, instructions: r.instructions })),
        }),
      });
      const data: LintApiResponse = await res.json();
      if (!res.ok) {
        setError(data.error || `Request failed (${res.status})`);
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError(err?.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  const activeRuleIds = [
    ...PLAYGROUND_RULES.map((r) => r.id),
    ...(customRule.trim() ? ["custom_rule"] : []),
  ];

  const flaggedCount = result
    ? activeRuleIds.filter((id) => (result.scores[id] ?? 0) >= 0.65).length
    : 0;

  return (
    <div className="page">
      <header className="nav">
        <div className="container nav-inner">
          <a href="#" className="brand">
            <span className="brand-mark" aria-hidden="true" />
            <span>design-sdk</span>
          </a>
          <nav className="nav-links">
            <a href="#how">How it works</a>
            <a href="#config">Rules</a>
            <a href="#benchmark">Benchmark</a>
            <a
              href="https://github.com/nikhilsheoran/design-sdk"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container">
            <h1>The design layer for coding agents.</h1>
            <p className="hero-sub">
              A 400ms decision-model linter and TypeScript SDK that catches AI
              UI smells on every file edit — including shell and Python scripts.
            </p>

            <div className="install-row">
              <div className="cmd-box">
                <span className="cmd-prefix">$</span>
                <span>{INSTALL_CMD}</span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={copyInstall}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <a
                href="https://github.com/nikhilsheoran/design-sdk"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                View source
              </a>
            </div>

            <div className="playground">
              <div className="pg-bar">
                <div className="pg-tabs">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`pg-tab ${presetId === p.id ? "active" : ""}`}
                      onClick={() => selectPreset(p.id)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ height: 34, padding: "0 14px", fontSize: 13 }}
                  onClick={runPlayground}
                  disabled={loading}
                >
                  {loading ? "Checking..." : "Run check"}
                </button>
              </div>

              <div className="pg-grid">
                <div className="pg-editor-pane">
                  <textarea
                    className="pg-textarea"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    spellCheck={false}
                    aria-label="Component code"
                  />
                  <div className="pg-custom-row">
                    <span className="pg-custom-label">Custom rule</span>
                    <input
                      className="pg-custom-input"
                      value={customRule}
                      onChange={(e) => setCustomRule(e.target.value)}
                      placeholder="e.g. Does this copy use exclamation marks?"
                    />
                  </div>
                </div>

                <div className="pg-results-pane">
                  <div className="pg-results-head">
                    <span>
                      {result
                        ? `${result.model} · ${result.latencyMs}ms`
                        : "Calibrated probabilities"}
                    </span>
                    {result && (
                      <span
                        className={`pill ${flaggedCount > 0 ? "pill-err" : "pill-ok"}`}
                      >
                        {flaggedCount > 0
                          ? `${flaggedCount} flagged`
                          : "Clean"}
                      </span>
                    )}
                  </div>

                  {error && (
                    <p style={{ fontSize: 13, color: "var(--danger)" }}>
                      {error}
                    </p>
                  )}

                  {activeRuleIds.map((id) => {
                    const score = result?.scores?.[id] ?? 0;
                    const flagged = score >= 0.65;
                    return (
                      <div key={id} className="score-row">
                        <div>
                          <div className="score-label">
                            <span>{id}</span>
                          </div>
                          <div className="score-bar-track">
                            <div
                              className="score-bar-fill"
                              style={{
                                width: `${Math.round(score * 100)}%`,
                                background: flagged
                                  ? "var(--danger)"
                                  : "var(--ink)",
                              }}
                            />
                          </div>
                        </div>
                        <span
                          className="score-num"
                          style={{
                            color: flagged ? "var(--danger)" : "var(--muted)",
                          }}
                        >
                          {result ? score.toFixed(2) : "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="section">
          <div className="container">
            <h2>Built for how agents actually edit code</h2>
            <p className="section-lead">
              Static CSS linters miss copy leakage and marketing clichés. Chat
              LLMs are too slow for every edit. Decision models sit in between.
            </p>
            <div className="three-col">
              <div className="cell">
                <h3>Tier 0 local checks</h3>
                <p>
                  Mechanical smells (aurora blur blobs, emojis in buttons,
                  static pulsing badges) fail locally in under 2ms with zero
                  network calls.
                </p>
              </div>
              <div className="cell">
                <h3>Single-pass decision model</h3>
                <p>
                  All semantic and brand rules run in one forward pass (~400ms),
                  returning calibrated 0–1 probabilities with zero text
                  generation overhead.
                </p>
              </div>
              <div className="cell">
                <h3>Catches Python &amp; shell edits</h3>
                <p>
                  Hooks run on Edit, Write, and Bash, hashing git-dirty UI files
                  so edits from python3 or sed still trigger immediately.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="config" className="section">
          <div className="container">
            <h2>Every rule is just a prompt you can tune</h2>
            <p className="section-lead">
              Turn built-in rules to error, warn, or off, adjust probability
              thresholds, or add your own brand voice and domain context in one
              file.
            </p>
            <pre className="code-block">{CONFIG_SNIPPET}</pre>
          </div>
        </section>

        <section id="benchmark" className="section">
          <div className="container">
            <h2>Benchmark</h2>
            <p className="section-lead">
              20 TSX fixtures: 12 real AI UI smell cases and 8 clean traps
              (conditional syncing pulse, Postgres CLI docs, literary serif,
              flat purple brand button).
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Approach</th>
                    <th>File F1</th>
                    <th>False positives</th>
                    <th>Smell F1</th>
                    <th>p50 latency</th>
                    <th>Cost / 1k checks</th>
                  </tr>
                </thead>
                <tbody>
                  {BENCHMARK_ROWS.map((row) => (
                    <tr
                      key={row.name}
                      className={row.highlight ? "highlight" : undefined}
                    >
                      <td className="mono">{row.name}</td>
                      <td>{row.fileF1}</td>
                      <td>{row.fp}</td>
                      <td>{row.smellF1}</td>
                      <td>{row.p50}</td>
                      <td>{row.cost}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="two-col">
              <div className="plain-block">
                <h3>Free hosted tier, zero setup</h3>
                <p>
                  Works immediately after <code>npx designsdk init</code> with
                  up to 150 checks/day per IP. Only the changed UI diff is sent;
                  nothing is stored or used for training.
                </p>
              </div>
              <div className="plain-block">
                <h3>Bring your own key or run offline</h3>
                <p>
                  Set <code>AI_GATEWAY_API_KEY</code> to call any decision model
                  directly with zero proxy hop, or pass{" "}
                  <code>--static-only</code> to run 100% offline.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="container footer">
        <span>design-sdk — MIT License</span>
        <a
          href="https://github.com/nikhilsheoran/design-sdk"
          target="_blank"
          rel="noreferrer"
        >
          github.com/nikhilsheoran/design-sdk
        </a>
      </footer>
    </div>
  );
}
