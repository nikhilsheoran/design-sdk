import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CloudCheck, Copy, Key, WifiSlash } from "@phosphor-icons/react";
import { useCopy } from "../components/CopyCommand";
import {
  CONFIG_RULES,
  DEFAULT_BRAND_AVOID,
  DEFAULT_BRAND_VOICE,
  DEFAULT_CUSTOM_RULE,
} from "../presets";
import type { RuleLevel } from "../presets";

const LEVELS: RuleLevel[] = ["error", "warn", "off"];

type TokenKind = "kw" | "str" | "key" | "punct" | RuleLevel;
type Token = { text: string; kind?: TokenKind };
type Line = Token[];

const quote = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

function buildLines(levels: Record<string, RuleLevel>, voice: string, custom: string): Line[] {
  const lines: Line[] = [
    [
      { text: "import", kind: "kw" },
      { text: " { defineConfig } " },
      { text: "from", kind: "kw" },
      { text: " " },
      { text: quote("designsdk"), kind: "str" },
      { text: ";", kind: "punct" },
    ],
    [],
    [{ text: "export default", kind: "kw" }, { text: " defineConfig({" }],
    [{ text: "  rules", kind: "key" }, { text: ": {" }],
    ...CONFIG_RULES.map<Line>((r) => [
      { text: `    ${r.id}`, kind: "key" },
      { text: ": " },
      { text: quote(levels[r.id]), kind: levels[r.id] },
      { text: ",", kind: "punct" },
    ]),
    [{ text: "  }," }],
    [{ text: "  brand", kind: "key" }, { text: ": {" }],
    [{ text: "    voice", kind: "key" }, { text: ": " }, { text: quote(voice.trim()), kind: "str" }, { text: ",", kind: "punct" }],
    [
      { text: "    avoid", kind: "key" },
      { text: ": [" },
      { text: DEFAULT_BRAND_AVOID.map(quote).join(", "), kind: "str" },
      { text: "]," },
    ],
    [{ text: "  }," }],
  ];

  if (custom.trim()) {
    lines.push(
      [{ text: "  custom", kind: "key" }, { text: ": {" }],
      [{ text: "    my_rule", kind: "key" }, { text: ": " }, { text: quote(custom.trim()), kind: "str" }, { text: ",", kind: "punct" }],
      [{ text: "  }," }],
    );
  }

  lines.push([{ text: "});" }]);
  return lines;
}

const lineText = (l: Line) => l.map((t) => t.text).join("");

export function ConfigBuilder() {
  const [levels, setLevels] = useState<Record<string, RuleLevel>>(() =>
    Object.fromEntries(CONFIG_RULES.map((r) => [r.id, r.level])),
  );
  const [voice, setVoice] = useState(DEFAULT_BRAND_VOICE);
  const [custom, setCustom] = useState(DEFAULT_CUSTOM_RULE);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);

  const lines = buildLines(levels, voice, custom);
  const texts = lines.map(lineText);
  const source = texts.join("\n");
  const seen = new Map<string, number>();
  const keys = texts.map((t) => {
    const n = seen.get(t) ?? 0;
    seen.set(t, n + 1);
    return `${n}:${t}`;
  });
  const { copied, copy } = useCopy(source);

  return (
    <section id="config" className="section">
      <header className="section-head">
        <h2>
          Rules are just prompts.
          <span className="h-muted"> Tune them.</span>
        </h2>
        <p>Set each check to error, warn, or off. Add your own in plain English.</p>
      </header>

      <div className="cfg">
        <div className="cfg-controls">
          <ul className="cfg-rules">
            {CONFIG_RULES.map((r) => (
              <li key={r.id} className="cfg-rule">
                <div className="cfg-rule-name">
                  <span>{r.label}</span>
                  <span className="mono muted-xs">{r.id}</span>
                </div>
                <div className="seg" role="radiogroup" aria-label={r.label}>
                  {LEVELS.map((lvl) => {
                    const active = levels[r.id] === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`seg-btn lvl-${lvl} ${active ? "is-active" : ""}`}
                        onClick={() => setLevels((prev) => ({ ...prev, [r.id]: lvl }))}
                      >
                        {active && (
                          <motion.span
                            layoutId={`seg-${r.id}`}
                            className="seg-bg"
                            transition={{ type: "spring", stiffness: 600, damping: 40 }}
                          />
                        )}
                        <span className="seg-label">{lvl}</span>
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>

          <label className="field">
            <span className="field-label">
              Brand voice <span className="mono muted-xs">brand.voice</span>
            </span>
            <input value={voice} onChange={(e) => setVoice(e.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">
              Your own rule <span className="mono muted-xs">custom</span>
            </span>
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Ask any yes/no question about the UI"
            />
          </label>
        </div>

        <div className="code-card">
          <div className="code-card-head">
            <span className="mono">design.config.ts</span>
            <button type="button" className="ghost-btn" onClick={copy}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={copied ? "y" : "n"}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ type: "spring", stiffness: 700, damping: 32 }}
                  className="icon-inline"
                >
                  {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
                </motion.span>
              </AnimatePresence>
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <pre className="code" aria-label="design.config.ts">
            {lines.map((line, i) => (
              <motion.span
                key={keys[i]}
                className="code-line"
                initial={ready ? { backgroundColor: "rgba(48,116,254,0.14)" } : false}
                animate={{ backgroundColor: "rgba(48,116,254,0)" }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              >
                {line.length === 0
                  ? " "
                  : line.map((tok, j) => (
                      <span key={j} className={tok.kind ? `tk-${tok.kind}` : undefined}>
                        {tok.text}
                      </span>
                    ))}
              </motion.span>
            ))}
          </pre>
        </div>
      </div>

      <div className="setup-line">
        <span>
          <CloudCheck size={16} />
          Free hosted tier: 150 checks/day per IP, nothing stored
        </span>
        <span>
          <Key size={16} />
          <code>AI_GATEWAY_API_KEY</code> to go direct
        </span>
        <span>
          <WifiSlash size={16} />
          <code>--static-only</code> to run offline
        </span>
      </div>
    </section>
  );
}
