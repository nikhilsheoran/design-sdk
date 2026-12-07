import { useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { Check, Minus } from "@phosphor-icons/react";
import { BrandMark } from "../components/BrandMark";
import { TelemetryContrast } from "../DemoFixtures";
import { MODEL_BENCH, SMELL_MATRIX } from "../presets";
import type { ModelBench } from "../presets";

const TOTAL = SMELL_MATRIX.length;
const STATIC_CAUGHT = SMELL_MATRIX.filter((s) => s.staticCatches).length;

const DEFAULT_MODEL = MODEL_BENCH[0];
const CHAT_BASELINE = MODEL_BENCH.find((m) => m.kind === "chat" && m.latencyMs !== null)!;
const SPEEDUP = (CHAT_BASELINE.latencyMs! / DEFAULT_MODEL.latencyMs!).toFixed(1);
const COST_RATIO = Math.floor(CHAT_BASELINE.costPer1k! / DEFAULT_MODEL.costPer1k!);

const inView = { once: true, margin: "-80px" } as const;

function ScoreCells({ caught, accent }: { caught: number; accent: boolean }) {
  return (
    <div className="cells" aria-hidden="true">
      {Array.from({ length: TOTAL }, (_, i) => (
        <motion.span
          key={i}
          className={`cell ${i < caught ? (accent ? "is-hit-accent" : "is-hit") : ""}`}
          initial={{ scale: 0.6, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={inView}
          transition={{ delay: i * 0.035, type: "spring", stiffness: 500, damping: 28 }}
        />
      ))}
    </div>
  );
}

function StatBars({
  title,
  ratio,
  ours,
  theirs,
  oursLabel,
  theirsLabel,
}: {
  title: string;
  ratio: string;
  ours: number;
  theirs: number;
  oursLabel: string;
  theirsLabel: string;
}) {
  const rows = [
    { name: `${DEFAULT_MODEL.vendor} ${DEFAULT_MODEL.model}`, value: ours, label: oursLabel, accent: true },
    { name: CHAT_BASELINE.model, value: theirs, label: theirsLabel, accent: false },
  ];
  return (
    <div className="stat">
      <div className="stat-head">
        <span className="stat-ratio">{ratio}</span>
        <span className="muted-sm">{title}</span>
      </div>
      {rows.map((r) => (
        <div key={r.name} className="stat-row">
          <div className="stat-row-top">
            <span>{r.name}</span>
            <span className="mono">{r.label}</span>
          </div>
          <div className="bar-track tall">
            <motion.div
              className={`bar-fill ${r.accent ? "" : "is-muted"}`}
              initial={{ width: 0 }}
              whileInView={{ width: `${(r.value / theirs) * 100}%` }}
              viewport={inView}
              transition={{ type: "spring", stiffness: 70, damping: 18 }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

type Metric = "latency" | "cost";

function metricValue(m: ModelBench, metric: Metric) {
  return metric === "latency" ? m.latencyMs : m.costPer1k;
}

function formatMetric(v: number, metric: Metric) {
  return metric === "latency" ? `${v.toLocaleString()}ms` : `$${v.toFixed(2)}`;
}

function ModelTable() {
  const [metric, setMetric] = useState<Metric>("latency");
  const listRef = useRef<HTMLUListElement>(null);
  const seen = useInView(listRef, inView);
  const max = Math.max(...MODEL_BENCH.map((m) => metricValue(m, metric) ?? 0));

  return (
    <div className="models">
      <div className="models-head">
        <span className="muted-sm">
          {metric === "latency" ? "Median latency per file" : "Cost per 1,000 checks"}
        </span>
        <div className="tabs small" role="tablist" aria-label="Metric">
          {(["latency", "cost"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={metric === m}
              className={`tab ${metric === m ? "is-active" : ""}`}
              onClick={() => setMetric(m)}
            >
              {metric === m && (
                <motion.span layoutId="metric-tab" className="tab-bg" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
              )}
              <span className="tab-label">{m === "latency" ? "Speed" : "Cost"}</span>
            </button>
          ))}
        </div>
      </div>

      <ul ref={listRef} className="model-list">
        {MODEL_BENCH.map((m) => {
          const value = metricValue(m, metric);
          return (
            <li key={m.model} className={`model-row ${m.kind === "chat" ? "is-chat" : ""}`}>
              <span className="logo-tile">
                <BrandMark mark={m.mark} label={m.vendor} size={17} />
              </span>
              <div className="model-name">
                <span className="model-vendor">{m.vendor}</span>
                <span className="model-id">{m.model}</span>
              </div>
              <div className="model-tags">
                <span className={`kind ${m.kind === "chat" ? "is-chat" : ""}`}>
                  {m.kind === "chat" ? "Chat LLM" : "Decision"}
                </span>
                {m.tag && <span className="tag">{m.tag}</span>}
              </div>
              <div className="model-bar">
                {value === null ? (
                  <span className="muted-sm">Not benchmarked yet</span>
                ) : (
                  <>
                    <div className="bar-track">
                      <motion.div
                        className={`bar-fill ${m.kind === "chat" ? "is-muted" : ""}`}
                        initial={{ width: 0 }}
                        animate={{ width: seen ? `${(value / max) * 100}%` : 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 20 }}
                      />
                    </div>
                    <span className="mono model-val">{formatMetric(value, metric)}</span>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Compare() {
  return (
    <section id="compare" className="section">
      <header className="section-head">
        <h2>
          Catches {TOTAL}/{TOTAL} real AI UI smells.
          <span className="h-muted"> Static rules catch {STATIC_CAUGHT}.</span>
        </h2>
        <p>Tested on 20 agent-written components. 0 false positives on the clean ones.</p>
      </header>

      <div className="score-cards">
        <div className="score-card is-ours">
          <div className="score-top">
            <span className="score-name">design-sdk</span>
            <span className="score-num">
              {TOTAL}
              <span>/{TOTAL}</span>
            </span>
          </div>
          <ScoreCells caught={TOTAL} accent />
        </div>
        <div className="score-card">
          <div className="score-top">
            <span className="score-name">Static linter (Impeccable)</span>
            <span className="score-num">
              {STATIC_CAUGHT}
              <span>/{TOTAL}</span>
            </span>
          </div>
          <ScoreCells caught={STATIC_CAUGHT} accent={false} />
        </div>
      </div>

      <div className="matrix" role="table" aria-label="Smells caught">
        <div className="matrix-row matrix-head" role="row">
          <span role="columnheader">Smell</span>
          <span role="columnheader" className="hide-sm">
            Looks like
          </span>
          <span role="columnheader" className="matrix-col">
            Static
          </span>
          <span role="columnheader" className="matrix-col">
            design-sdk
          </span>
        </div>
        {SMELL_MATRIX.map((s) => (
          <div key={s.label} className="matrix-row" role="row">
            <span role="cell" className="matrix-label">
              {s.label}
            </span>
            <span role="cell" className="matrix-example hide-sm">
              {s.example}
            </span>
            <span role="cell" className="matrix-col">
              {s.staticCatches ? (
                <Check size={16} weight="bold" aria-label="Caught" />
              ) : (
                <Minus size={16} className="c-faint" aria-label="Missed" />
              )}
            </span>
            <span role="cell" className="matrix-col">
              <span className="check-accent">
                <Check size={12} weight="bold" aria-label="Caught" />
              </span>
            </span>
          </div>
        ))}
      </div>

      <TelemetryContrast />

      <div className="subsection">
        <header className="section-head">
          <h2>
            {SPEEDUP}× faster, {COST_RATIO}× cheaper
            <span className="h-muted"> than asking a chat LLM.</span>
          </h2>
          <p>Decision models return one calibrated yes/no score per rule instead of writing an answer.</p>
        </header>

        <div className="stats">
          <StatBars
            title="per file"
            ratio={`${SPEEDUP}× faster`}
            ours={DEFAULT_MODEL.latencyMs!}
            theirs={CHAT_BASELINE.latencyMs!}
            oursLabel={formatMetric(DEFAULT_MODEL.latencyMs!, "latency")}
            theirsLabel={formatMetric(CHAT_BASELINE.latencyMs!, "latency")}
          />
          <StatBars
            title="per 1,000 checks"
            ratio={`${COST_RATIO}× cheaper`}
            ours={DEFAULT_MODEL.costPer1k!}
            theirs={CHAT_BASELINE.costPer1k!}
            oursLabel={formatMetric(DEFAULT_MODEL.costPer1k!, "cost")}
            theirsLabel={formatMetric(CHAT_BASELINE.costPer1k!, "cost")}
          />
        </div>

        <ModelTable />
      </div>
    </section>
  );
}
