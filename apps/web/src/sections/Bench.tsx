import { useState } from "react";
import type { CSSProperties } from "react";
import { BrandMark } from "../components/BrandMark";
import { Tile } from "../components/Tile";
import { MODEL_BENCH, SUITE_SIZE } from "../presets";

/** Each vendor gets its own ink, like a printed ledger. */
const INK: Record<string, string> = {
  Liquid: "#111110",
  "TypeSafe AI": "#2563eb",
  Perplexity: "#0284c7",
  Google: "#3b82f6",
  Anthropic: "#c2410c",
  OpenAI: "#059669",
  Impeccable: "#dc2626",
};

function fmtMs(ms: number | null) {
  if (ms === null) return "local";
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;
}

interface Frame {
  y: number;
  w: number;
  h: number;
}

export function Bench() {
  const [frame, setFrame] = useState<Frame | null>(null);
  const [visible, setVisible] = useState(false);

  function frameRow(row: HTMLElement) {
    setFrame({ y: row.offsetTop, w: row.offsetWidth, h: row.offsetHeight });
    setVisible(true);
  }

  return (
    <ul className="ledger" onMouseLeave={() => setVisible(false)}>
      {frame && (
        <svg
          className={`march ${visible ? "on" : ""}`}
          width={frame.w}
          height={frame.h}
          style={{ transform: `translateY(${frame.y}px)` }}
          aria-hidden
        >
          <rect x={1} y={1} width={frame.w - 2} height={frame.h - 2} rx={(frame.h - 2) / 2} />
        </svg>
      )}
      {MODEL_BENCH.map((m) => (
        <li
          key={m.vendor}
          className={`ledger-row ${m.kind}`}
          style={{ "--c": INK[m.vendor] } as CSSProperties}
          onMouseEnter={(e) => frameRow(e.currentTarget)}
        >
          <Tile size={30} color={INK[m.vendor]}>
            <BrandMark mark={m.mark} label={m.vendor} size={15} />
          </Tile>
          <span className="ledger-name">{m.vendor}</span>
          <span className="ledger-model">
            {m.model}
            {m.tag && <span className="ledger-tag">{m.tag}</span>}
          </span>
          <span className="ledger-stats">
            {m.caught === null ? "—" : `${m.caught}/${SUITE_SIZE}`}
            <i>·</i>
            {fmtMs(m.latencyMs)}
            <i>·</i>${m.costPer1k.toFixed(2)}/1k
          </span>
        </li>
      ))}
    </ul>
  );
}
