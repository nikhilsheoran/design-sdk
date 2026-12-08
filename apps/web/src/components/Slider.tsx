import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { HERO_SCENARIOS } from "../DemoFixtures";
import { Segmented } from "./Segmented";

export function Slider({ active, onChange }: { active: number; onChange: (index: number) => void }) {
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [shown, setShown] = useState(active);
  const stage = useRef<HTMLDivElement>(null);
  const s = HERO_SCENARIOS[active];

  // Re-centre the handle whenever a new example comes in (tabs or hero keywords).
  if (shown !== active) {
    setShown(active);
    setPos(50);
  }

  function moveTo(clientX: number) {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }

  function onDown(e: PointerEvent<HTMLDivElement>) {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
    if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
  }

  return (
    <div className="showcase">
      <Segmented
        className="dark"
        label="Examples"
        options={HERO_SCENARIOS.map((x) => ({ value: x.id, label: x.label }))}
        value={s.id}
        onChange={(id) => onChange(HERO_SCENARIOS.findIndex((x) => x.id === id))}
      />

      <div
        ref={stage}
        className={`stage ${dragging ? "is-dragging" : ""}`}
        onPointerDown={onDown}
        onPointerMove={(e) => dragging && moveTo(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <div key={`after-${s.id}`} className="layer">
          <s.After />
        </div>
        <div key={`before-${s.id}`} className="layer before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <s.Before />
        </div>
        <div
          className="handle"
          style={{ left: `${pos}%` }}
          role="slider"
          tabIndex={0}
          aria-label="Compare before and after"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          onKeyDown={onKey}
        >
          <span className="knob">
            <CaretLeft size={11} weight="bold" />
            <CaretRight size={11} weight="bold" />
          </span>
        </div>
        <span className="corner">Before</span>
        <span className="corner r">After</span>
      </div>

      <div className="caught">
        <span key={s.id} className="caught-pill">
          <i className="dot" />
          Caught: {s.caught.join(", ")} · {s.latencyMs}ms
        </span>
        <span className="why">{s.why}</span>
      </div>
    </div>
  );
}
