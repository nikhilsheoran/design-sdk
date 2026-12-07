import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import type { AnimationPlaybackControls } from "motion/react";
import { ArrowClockwise, CaretLeft, CaretRight, CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { HERO_SCENARIOS, SCAN_DELAY, SCAN_DURATION } from "../DemoFixtures";

const SCAN_TOTAL_MS = (SCAN_DELAY + SCAN_DURATION) * 1000;
const clamp = (v: number) => Math.min(100, Math.max(0, v));

export function BeforeAfter() {
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [scanning, setScanning] = useState(true);
  const [interacted, setInteracted] = useState(false);
  const reduceMotion = useReducedMotion();

  const scenario = HERO_SCENARIOS[index];
  const { Before, After } = scenario;

  const target = useMotionValue(50);
  const pos = useSpring(target, { stiffness: 380, damping: 40, mass: 0.6 });
  const clipPath = useTransform(pos, (v) => `inset(0 ${100 - v}% 0 0)`);
  const left = useTransform(pos, (v) => `${v}%`);
  const beforeLabel = useTransform(pos, [4, 16], [0, 1]);
  const afterLabel = useTransform(pos, [84, 96], [1, 0]);

  const frameRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const demo = useRef<AnimationPlaybackControls | null>(null);
  const demoPlayed = useRef(false);

  useMotionValueEvent(pos, "change", (v) => {
    handleRef.current?.setAttribute("aria-valuenow", String(Math.round(v)));
  });

  // Scan state per scenario / replay
  useEffect(() => {
    setScanning(true);
    const t = window.setTimeout(() => setScanning(false), SCAN_TOTAL_MS);
    return () => window.clearTimeout(t);
  }, [index, run]);

  // One-time auto demo sweep after the first scan, unless the visitor already grabbed the handle
  useEffect(() => {
    if (reduceMotion || demoPlayed.current) return;
    const t = window.setTimeout(() => {
      if (interacted) return;
      demoPlayed.current = true;
      demo.current = animate(target, [50, 80, 22, 50], {
        duration: 2.6,
        ease: "easeInOut",
        times: [0, 0.35, 0.72, 1],
      });
    }, SCAN_TOTAL_MS + 250);
    return () => window.clearTimeout(t);
  }, [reduceMotion, interacted, target]);

  function takeControl() {
    demo.current?.stop();
    demoPlayed.current = true;
    if (!interacted) setInteracted(true);
  }

  function percentFrom(clientX: number) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return target.get();
    return clamp(((clientX - rect.left) / rect.width) * 100);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    takeControl();
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    target.set(percentFrom(e.clientX));
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (dragging.current) target.set(percentFrom(e.clientX));
  }

  function endDrag() {
    dragging.current = false;
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 20 : 5;
    const map: Record<string, number> = {
      ArrowLeft: target.get() - step,
      ArrowRight: target.get() + step,
      Home: 0,
      End: 100,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    takeControl();
    target.set(clamp(map[e.key]));
  }

  function selectScenario(i: number) {
    if (i === index) return;
    setIndex(i);
  }

  return (
    <div className="stage">
      <div className="stage-bar">
        <div className="tabs" role="tablist" aria-label="Example components">
          {HERO_SCENARIOS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={`tab ${i === index ? "is-active" : ""}`}
              onClick={() => selectScenario(i)}
            >
              {i === index && (
                <motion.span
                  layoutId="hero-tab"
                  className="tab-bg"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className="tab-label">{s.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="ghost-btn"
          onClick={() => setRun((r) => r + 1)}
          disabled={scanning}
        >
          <ArrowClockwise size={14} />
          <span>Rerun</span>
        </button>
      </div>

      <div
        ref={frameRef}
        className="compare"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="layer layer-after">
          <motion.div
            key={`after-${scenario.id}`}
            className="fixture"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <After />
          </motion.div>
        </div>

        <motion.div className="layer layer-before" style={{ clipPath }}>
          <motion.div
            key={`before-${scenario.id}-${run}`}
            className="fixture"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Before />
          </motion.div>

          {!reduceMotion && (
            <motion.div
              key={`scan-${scenario.id}-${run}`}
              className="scan"
              initial={{ top: "0%", opacity: 0 }}
              animate={{ top: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
              transition={{
                delay: SCAN_DELAY,
                duration: SCAN_DURATION,
                ease: "linear",
                opacity: { delay: SCAN_DELAY, duration: SCAN_DURATION, times: [0, 0.08, 0.85, 1] },
              }}
              aria-hidden="true"
            />
          )}
        </motion.div>

        <motion.span className="side-label side-before" style={{ opacity: beforeLabel }}>
          Before<span className="label-sub"> · Raw agent output</span>
        </motion.span>
        <motion.span className="side-label side-after" style={{ opacity: afterLabel }}>
          After<span className="label-sub"> · Fixed in {scenario.latencyMs}ms</span>
        </motion.span>

        <motion.div className="divider" style={{ left }}>
          <div
            ref={handleRef}
            className="handle"
            role="slider"
            tabIndex={0}
            aria-label="Before and after comparison"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={50}
            onKeyDown={onKeyDown}
          >
            <CaretLeft size={12} weight="bold" />
            <CaretRight size={12} weight="bold" />
          </div>
          {!interacted && (
            <motion.span
              className="drag-hint"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: SCAN_TOTAL_MS / 1000 }}
            >
              Drag to compare
            </motion.span>
          )}
        </motion.div>
      </div>

      <div className="stage-foot">
        <span className="foot-state">
          {scanning ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Checking {scenario.label.toLowerCase()}
            </>
          ) : (
            <>
              <WarningCircle size={15} weight="fill" className="c-danger" />
              {scenario.smells} smells caught in {scenario.latencyMs}ms
            </>
          )}
        </span>
        <span className="foot-state">
          <CheckCircle size={15} weight="fill" className="c-ok" />
          0 smells after fix
        </span>
      </div>
    </div>
  );
}
