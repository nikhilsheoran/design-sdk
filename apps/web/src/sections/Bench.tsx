import { BrandMark } from "../components/BrandMark";
import { MODEL_BENCH, SUITE_SIZE } from "../presets";

const MAX_MS = Math.max(...MODEL_BENCH.map((m) => m.latencyMs ?? 0));

function fmtMs(ms: number | null) {
  if (ms === null) return "local";
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;
}

export function Bench() {
  return (
    <div className="bench">
      <div className="bench-row muted small">
        <span>Model</span>
        <span>Caught</span>
        <span>Speed</span>
        <span className="right">Cost / 1k</span>
      </div>
      {MODEL_BENCH.map((m) => (
        <div key={m.vendor} className={`bench-row ${m.kind === "decision" ? "" : "dim"}`}>
          <span className="who">
            <BrandMark mark={m.mark} label={m.vendor} size={16} />
            <b>{m.vendor}</b>
            <span className="muted small">{m.model}</span>
          </span>
          <span className="cell">
            <span className="track sm">
              <span className="fill" style={{ width: `${((m.caught ?? 0) / SUITE_SIZE) * 100}%` }} />
            </span>
            <span className="mono">{m.caught === null ? "—" : `${m.caught}/${SUITE_SIZE}`}</span>
          </span>
          <span className="cell">
            <span className="track sm">
              <span className="fill" style={{ width: `${((m.latencyMs ?? 0) / MAX_MS) * 100}%` }} />
            </span>
            <span className="mono">{fmtMs(m.latencyMs)}</span>
          </span>
          <span className="mono right">${m.costPer1k.toFixed(2)}</span>
        </div>
      ))}
    </div>
  );
}
