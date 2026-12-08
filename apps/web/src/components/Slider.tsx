import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { HERO_SCENARIOS } from "../DemoFixtures";

export function Slider() {
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(50);
  const stage = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const s = HERO_SCENARIOS[active];

  function moveTo(clientX: number) {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }

  function onDown(e: PointerEvent<HTMLDivElement>) {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
    if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
  }

  return (
    <div className="slider">
      <div className="tabs" role="tablist" aria-label="Examples">
        {HERO_SCENARIOS.map((x, i) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            className="tab"
            onClick={() => setActive(i)}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div
        ref={stage}
        className="stage"
        onPointerDown={onDown}
        onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
      >
        <div className="layer">
          <s.After />
        </div>
        <div className="layer" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <s.Before />
        </div>
        <div
          className="divider"
          style={{ left: `${pos}%` }}
          role="slider"
          tabIndex={0}
          aria-label="Compare before and after"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          onKeyDown={onKey}
        />
        <span className="corner l">Before</span>
        <span className="corner r">After</span>
      </div>
      <p className="slider-foot small">
        <span className="pill mono">
          <i className="dot err" />
          Caught: {s.caught.join(", ")} · {s.latencyMs}ms
        </span>
        <span className="muted">{s.why}</span>
      </p>
    </div>
  );
}
