import { useState } from "react";
import {
  Check,
  CheckCircle,
  Code,
  Copy,
  Eye,
  Gauge,
  Play,
  SlidersHorizontal,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { PLAYGROUND_RULES, PRESETS } from "./presets";
import { LiveComponentPreview, SmellGallery } from "./DemoFixtures";

interface LintApiResponse {
  scores: Record<string, number>;
  model: string;
  latencyMs: number;
  error?: string;
}

const INSTALL_CMD = "npx designsdk init";

const BRAND_LOGOS = [
  { name: "Claude", slug: "claude" },
  { name: "Cursor", slug: "cursor" },
  { name: "OpenAI", slug: "openai" },
  { name: "Vercel", slug: "vercel" },
  { name: "GitHub", slug: "github" },
  { name: "TypeScript", slug: "typescript" },
];

const VISUAL_BENCH = [
  { name: "liquid/d1.3-ultra", f1: 100, meta: "436ms · $0.04/1k · 0 FP", primary: true },
  { name: "typesafe-ai/jev-1.14", f1: 100, meta: "313ms · $0.05/1k · 0 FP", primary: false },
  { name: "pplx-decider-v1.3", f1: 100, meta: "524ms · $0.02/1k · 0 FP", primary: false },
  { name: "claude-haiku-5.5", f1: 100, meta: "2,430ms · $0.38/1k · 0 FP", primary: false },
  { name: "impeccable (static)", f1: 29, meta: "62ms · $0 · missed 10/12", primary: false },
];

const SHORT_CONFIG = `import { defineConfig } from "designsdk";

export default defineConfig({
  model: "liquid/d1.3-ultra",
  rules: {
    context_leakage: "error",
    marketing_slop: "error",
    eyebrow_tactical: "warn",
    second_order_slop: "off",
  },
  brand: {
    voice: "Plain, literal, concise.",
    avoid: ["purple gradients", "emojis in buttons"],
  },
  custom: {
    no_jargon: "Does this expose internal codes to users?",
  },
});`;

export function App() {
  const [copied, setCopied] = useState(false);
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [code, setCode] = useState(PRESETS[0].code);
  const [viewMode, setViewMode] = useState<"visual" | "code">("visual");
  const [customRule, setCustomRule] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LintApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  function copyInstall() {
    navigator.clipboard?.writeText(INSTALL_CMD);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function selectPreset(id: string) {
    const found = PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(found.id);
    setCode(found.code);
    setResult(null);
    setError(null);
  }

  async function runCheck() {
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
      if (!res.ok) setError(data.error || `Error ${res.status}`);
      else setResult(data);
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
    <div className="shell">
      <header className="nav">
        <div className="pad nav-inner">
          <a href="#" className="brand">
            <span className="brand-icon" aria-hidden="true">
              <Sparkle size={14} weight="fill" />
            </span>
            <span>design-sdk</span>
          </a>

          <nav className="nav-pills">
            <a href="#playground" className="nav-pill">
              Playground
            </a>
            <a href="#gallery" className="nav-pill">
              Checks
            </a>
            <a href="#bench" className="nav-pill">
              Bench
            </a>
            <a href="#config" className="nav-pill">
              Config
            </a>
          </nav>

          <div className="nav-right">
            <a
              href="https://github.com/nikhilsheoran/design-sdk"
              target="_blank"
              rel="noreferrer"
              className="icon-btn"
              aria-label="GitHub"
            >
              <img
                src="https://cdn.simpleicons.org/github/111110"
                alt="GitHub"
                width={17}
                height={17}
              />
            </a>
            <button type="button" className="pill-cta" onClick={copyInstall}>
              {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Install"}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section id="playground" className="hero pad">
          <div className="hero-top">
            <h1>
              Agents ship UI slop.{" "}
              <span className="muted-line">Catch it in 400ms.</span>
            </h1>

            <div className="hero-actions">
              <div className="cmd-pill">
                <span>$ {INSTALL_CMD}</span>
                <button
                  type="button"
                  className="cmd-copy"
                  onClick={copyInstall}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="logos-row" aria-label="Works with">
                {BRAND_LOGOS.map((b) => (
                  <span key={b.slug} className="logo-chip" title={b.name}>
                    <img
                      src={`https://cdn.simpleicons.org/${b.slug}/111110`}
                      alt={b.name}
                      width={16}
                      height={16}
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="dark-stage">
            <div className="stage-bar">
              <div className="tab-group">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`dark-tab ${presetId === p.id ? "active" : ""}`}
                    onClick={() => selectPreset(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="tab-group">
                <button
                  type="button"
                  className="pill-dark"
                  onClick={() =>
                    setViewMode(viewMode === "visual" ? "code" : "visual")
                  }
                >
                  {viewMode === "visual" ? (
                    <>
                      <Code size={14} />
                      <span>TSX</span>
                    </>
                  ) : (
                    <>
                      <Eye size={14} />
                      <span>Preview</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="pill-cta"
                  style={{ height: 34 }}
                  onClick={runCheck}
                  disabled={loading}
                >
                  <Play size={13} weight="fill" />
                  <span>{loading ? "Checking" : "Run"}</span>
                </button>
              </div>
            </div>

            <div className="stage-body">
              <div className="stage-left">
                {viewMode === "visual" ? (
                  <div className="preview-canvas">
                    <LiveComponentPreview presetId={presetId} />
                  </div>
                ) : (
                  <textarea
                    className="dark-textarea"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    spellCheck={false}
                    aria-label="TSX code"
                  />
                )}

                <div className="custom-bar">
                  <SlidersHorizontal size={14} color="#71717a" />
                  <input
                    value={customRule}
                    onChange={(e) => setCustomRule(e.target.value)}
                    placeholder="Add any custom rule prompt..."
                  />
                </div>
              </div>

              <div className="stage-right">
                <div className="scores-head">
                  <span>
                    {result ? `${result.latencyMs}ms · ${result.model}` : "Decision scores"}
                  </span>
                  {result && (
                    <span
                      className={`status-tag ${flaggedCount > 0 ? "err" : "ok"}`}
                    >
                      {flaggedCount > 0 ? (
                        <WarningCircle size={13} weight="fill" />
                      ) : (
                        <CheckCircle size={13} weight="fill" />
                      )}
                      {flaggedCount > 0 ? `${flaggedCount} flagged` : "Clean"}
                    </span>
                  )}
                </div>

                {error && (
                  <p style={{ fontSize: 12, color: "#f87171" }}>{error}</p>
                )}

                {activeRuleIds.map((id) => {
                  const score = result?.scores?.[id] ?? 0;
                  const flagged = score >= 0.65;
                  return (
                    <div key={id} className="meter-row">
                      <div>
                        <div className="meter-name">{id}</div>
                        <div className="meter-track">
                          <div
                            className="meter-fill"
                            style={{
                              width: `${Math.round(score * 100)}%`,
                              background: flagged
                                ? "var(--danger)"
                                : "var(--accent)",
                            }}
                          />
                        </div>
                      </div>
                      <span
                        className="meter-val"
                        style={{
                          color: flagged ? "#f87171" : "#a1a1aa",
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
        </section>

        <div className="hatch" />

        <section id="gallery" className="gallery-section pad">
          <SmellGallery />
        </section>

        <div className="hatch" />

        <section id="bench" className="bottom-grid pad">
          <div className="panel">
            <div className="panel-head">
              <h2>
                <Gauge size={16} />
                Benchmark
              </h2>
              <span className="panel-meta">20 TSX fixtures</span>
            </div>

            <div className="bench-list">
              {VISUAL_BENCH.map((b) => (
                <div key={b.name} className="bench-item">
                  <div className="bench-top">
                    <span className="bench-name">{b.name}</span>
                    <span className="bench-stats">{b.meta}</span>
                  </div>
                  <div className="bench-bar">
                    <div
                      className="bench-fill"
                      style={{
                        width: `${b.f1}%`,
                        background: b.primary ? "var(--accent)" : "#a1a1aa",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="config" className="panel">
            <div className="panel-head">
              <h2>
                <SlidersHorizontal size={16} />
                design.config.ts
              </h2>
              <span className="panel-meta">Editable prompts</span>
            </div>

            <pre className="config-pre">{SHORT_CONFIG}</pre>

            <p className="config-note">
              Free hosted tier (150/day, zero storage). Set{" "}
              <code>AI_GATEWAY_API_KEY</code> to go direct, or{" "}
              <code>--static-only</code> offline.
            </p>
          </div>
        </section>
      </main>

      <footer className="pad footer">
        <span>design-sdk · MIT</span>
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
