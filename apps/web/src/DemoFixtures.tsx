// design-sdk-disable-file: intentional UI smell examples rendered in the hero slider and compare section
import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";

/* ------------------------------------------------------------------ */
/* Scan timing — shared with the hero scan line                        */
/* ------------------------------------------------------------------ */

export const SCAN_DELAY = 0.25;
export const SCAN_DURATION = 1.25;

/** Outlines an element and pops a rule tag once the scan line passes it. */
function SmellMark({
  rule,
  score,
  at,
  children,
  block = false,
  dark = false,
}: {
  rule: string;
  score: number;
  /** Vertical position (0–1) of the element inside the scenario, drives reveal timing. */
  at: number;
  children: ReactNode;
  block?: boolean;
  dark?: boolean;
}) {
  const delay = SCAN_DELAY + at * SCAN_DURATION;
  return (
    <div className="smell" style={{ display: block ? "block" : "inline-block" }}>
      {children}
      <motion.span
        className={`smell-box ${dark ? "on-dark" : ""}`}
        initial={{ opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay, duration: 0.22, ease: "easeOut" }}
        aria-hidden="true"
      />
      <motion.span
        className="smell-tag"
        initial={{ opacity: 0, y: 6, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: delay + 0.06, type: "spring", stiffness: 520, damping: 26 }}
      >
        <span className="smell-rule">{rule}</span>
        <span className="smell-score">{score.toFixed(2)}</span>
      </motion.span>
    </div>
  );
}

function PulseDot({ color, size = 7 }: { color: string; size?: number }) {
  return (
    <span style={{ position: "relative", width: size, height: size, display: "inline-block", flexShrink: 0 }}>
      <motion.span
        style={{ position: "absolute", inset: 0, borderRadius: 99, background: color }}
        animate={{ scale: [1, 2.4], opacity: [0.55, 0] }}
        transition={{ duration: 1.3, repeat: Infinity, ease: "easeOut" }}
      />
      <span style={{ position: "absolute", inset: 0, borderRadius: 99, background: color }} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const card: CSSProperties = {
  width: "100%",
  background: "#fff",
  border: "1px solid #e7e7e4",
  borderRadius: 14,
  padding: 22,
  boxShadow: "0 1px 2px rgba(17,17,16,0.04), 0 12px 32px -12px rgba(17,17,16,0.12)",
  color: "#111110",
  textAlign: "left",
};

const fieldLabel: CSSProperties = { fontSize: 11.5, color: "#71717a", marginBottom: 5 };
const field: CSSProperties = {
  height: 34,
  borderRadius: 8,
  border: "1px solid #e4e4e7",
  padding: "0 10px",
  display: "flex",
  alignItems: "center",
  fontSize: 13,
  color: "#111110",
  background: "#fff",
};

function CardFields() {
  return (
    <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
      <div>
        <div style={fieldLabel}>Card number</div>
        <div style={field}>4242 4242 4242 4242</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          <div style={fieldLabel}>Expiry</div>
          <div style={field}>12 / 28</div>
        </div>
        <div>
          <div style={fieldLabel}>CVC</div>
          <div style={{ ...field, color: "#a1a1aa" }}>123</div>
        </div>
      </div>
    </div>
  );
}

function FileRow({ name, size, last }: { name: string; size: string; last?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 0",
        borderBottom: last ? "none" : "1px solid #f0f0ee",
        fontSize: 13,
      }}
    >
      <span>{name}</span>
      <span style={{ color: "#a1a1aa" }}>{size}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scenario 1 — Billing modal                                          */
/* ------------------------------------------------------------------ */

function BillingBefore() {
  return (
    <div style={card}>
      <div style={{ fontSize: 15, fontWeight: 600 }}>Update payment method</div>
      <SmellMark rule="context_leakage" score={0.99} at={0.3} block>
        <p style={{ fontSize: 12.5, color: "#71717a", marginTop: 18, lineHeight: 1.5 }}>
          Synced via our background WebSocket worker with optimistic cache invalidation. Connected to
          live Stripe API (real services, no mocks).
        </p>
      </SmellMark>
      <CardFields />
      <div style={{ marginTop: 22 }}>
        <SmellMark rule="marketing_slop" score={0.97} at={0.88}>
          <div
            style={{
              height: 34,
              padding: "0 14px",
              borderRadius: 8,
              background: "#f0f0ee",
              color: "#a1a1aa",
              fontSize: 12.5,
              display: "flex",
              alignItems: "center",
            }}
          >
            Fill out all fields above to unlock
          </div>
        </SmellMark>
      </div>
    </div>
  );
}

function BillingAfter() {
  return (
    <div style={card}>
      <div style={{ fontSize: 15, fontWeight: 600 }}>Update payment method</div>
      <p style={{ fontSize: 12.5, color: "#71717a", marginTop: 6, lineHeight: 1.5 }}>
        Your new card will be charged on your next invoice, January 1.
      </p>
      <CardFields />
      <div style={{ marginTop: 16, display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <div style={{ height: 34, padding: "0 14px", borderRadius: 8, border: "1px solid #e4e4e7", fontSize: 12.5, display: "flex", alignItems: "center" }}>
          Cancel
        </div>
        <div style={{ height: 34, padding: "0 14px", borderRadius: 8, background: "#111110", color: "#fff", fontSize: 12.5, display: "flex", alignItems: "center" }}>
          Save card
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scenario 2 — SaaS hero                                              */
/* ------------------------------------------------------------------ */

const heroFrame: CSSProperties = {
  width: "100%",
  minHeight: 300,
  borderRadius: 14,
  padding: "34px 26px",
  position: "relative",
  overflow: "visible",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
};

function HeroBefore() {
  return (
    <div style={{ ...heroFrame, background: "#0b0b1a", color: "#fff" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 14, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            width: 240,
            height: 240,
            left: "50%",
            top: -90,
            transform: "translateX(-50%)",
            borderRadius: 999,
            background: "#6366f1",
            opacity: 0.55,
            filter: "blur(70px)",
          }}
        />
      </div>
      <SmellMark rule="eyebrow_tactical" score={0.96} at={0.15} dark>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            letterSpacing: "0.16em",
            color: "#a5b4fc",
            position: "relative",
          }}
        >
          <PulseDot color="#34d399" size={6} />
          01 // SYSTEM READY
        </span>
      </SmellMark>
      <div style={{ marginTop: 34 }}>
        <SmellMark rule="purple_aurora" score={0.99} at={0.42} dark>
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
              background: "linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              position: "relative",
            }}
          >
            Supercharge your workflow
          </div>
        </SmellMark>
      </div>
      <div style={{ marginTop: 30 }}>
        <SmellMark rule="marketing_slop" score={1.0} at={0.66} dark>
          <p style={{ fontSize: 13, color: "#94a3b8", maxWidth: 280, lineHeight: 1.5, position: "relative" }}>
            It&apos;s not just a workspace — it&apos;s a paradigm shift to elevate your team.
          </p>
        </SmellMark>
      </div>
      <div
        style={{
          marginTop: 20,
          padding: "9px 16px",
          borderRadius: 999,
          fontSize: 12.5,
          fontWeight: 600,
          background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
          boxShadow: "0 0 24px rgba(139,92,246,0.55)",
          position: "relative",
        }}
      >
        Unlock seamless productivity →
      </div>
    </div>
  );
}

function HeroAfter() {
  return (
    <div style={{ ...heroFrame, background: "#fff", color: "#111110", border: "1px solid #e7e7e4" }}>
      <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.1 }}>
        Plan the sprint in one doc.
      </div>
      <p style={{ fontSize: 13, color: "#71717a", maxWidth: 280, lineHeight: 1.5, marginTop: 12 }}>
        Tickets, specs, and standup notes on the same page. Free for teams up to 10.
      </p>
      <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
        <div style={{ padding: "9px 16px", borderRadius: 999, fontSize: 12.5, fontWeight: 500, background: "#111110", color: "#fff" }}>
          Start free
        </div>
        <div style={{ padding: "9px 16px", borderRadius: 999, fontSize: 12.5, fontWeight: 500, border: "1px solid #e4e4e7" }}>
          See pricing
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scenario 3 — Sync status                                            */
/* ------------------------------------------------------------------ */

function SyncBefore() {
  return (
    <div style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>Project files</span>
        <SmellMark rule="fake_telemetry" score={0.98} at={0.12}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 9px",
              borderRadius: 99,
              background: "#ecfdf5",
              color: "#047857",
              fontSize: 10.5,
              fontWeight: 600,
              letterSpacing: "0.06em",
            }}
          >
            <PulseDot color="#10b981" size={6} />
            LIVE · ONLINE
          </span>
        </SmellMark>
      </div>
      <div style={{ marginTop: 12 }}>
        <FileRow name="Q3-report.pdf" size="2.4 MB" />
        <FileRow name="brand-kit.zip" size="18 MB" />
        <FileRow name="meeting-notes.md" size="4 KB" last />
      </div>
      <SmellMark rule="context_leakage" score={0.93} at={0.9} block>
        <div style={{ marginTop: 20, fontSize: 11.5, color: "#a1a1aa" }}>
          Powered by CRDT sync engine v2 (Yjs + Redis pub/sub)
        </div>
      </SmellMark>
    </div>
  );
}

function SyncAfter() {
  return (
    <div style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>Project files</span>
        <span style={{ fontSize: 12, color: "#a1a1aa" }}>Saved 2 min ago</span>
      </div>
      <div style={{ marginTop: 12 }}>
        <FileRow name="Q3-report.pdf" size="2.4 MB" />
        <FileRow name="brand-kit.zip" size="18 MB" />
        <FileRow name="meeting-notes.md" size="4 KB" last />
      </div>
      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10, fontSize: 11.5, color: "#92400e" }}>
        <PulseDot color="#f59e0b" size={6} />
        <span>Uploading 1 of 3</span>
        <span style={{ flex: 1, height: 4, borderRadius: 99, background: "#fef3c7", overflow: "hidden" }}>
          <span style={{ display: "block", width: "62%", height: "100%", background: "#f59e0b" }} />
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scenario registry                                                   */
/* ------------------------------------------------------------------ */

export interface HeroScenario {
  id: string;
  label: string;
  smells: number;
  latencyMs: number;
  Before: () => ReactNode;
  After: () => ReactNode;
}

export const HERO_SCENARIOS: HeroScenario[] = [
  { id: "billing", label: "Billing Modal", smells: 2, latencyMs: 412, Before: BillingBefore, After: BillingAfter },
  { id: "hero", label: "SaaS Hero", smells: 3, latencyMs: 436, Before: HeroBefore, After: HeroAfter },
  { id: "sync", label: "Sync Status", smells: 2, latencyMs: 398, Before: SyncBefore, After: SyncAfter },
];

/* ------------------------------------------------------------------ */
/* Compare — same pulsing dot, different meaning                       */
/* ------------------------------------------------------------------ */

const contrastBadge: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "5px 11px",
  borderRadius: 99,
  fontSize: 12,
  fontWeight: 500,
};

function FakeOnlineBadge() {
  return (
    <span style={{ ...contrastBadge, background: "#ecfdf5", color: "#047857" }}>
      <PulseDot color="#10b981" size={6} />
      Online
    </span>
  );
}

function RealSyncBadge() {
  return (
    <span style={{ ...contrastBadge, background: "#fffbeb", color: "#92400e" }}>
      <PulseDot color="#f59e0b" size={6} />
      Syncing 3 of 12 files
    </span>
  );
}

export function TelemetryContrast() {
  return (
    <div className="contrast">
      <div className="contrast-copy">
        <h3>Same pulsing dot. Only one is real.</h3>
        <p>Static rules flag both or neither. design-sdk reads the context.</p>
      </div>
      <div className="contrast-cases">
        <div className="contrast-case">
          <FakeOnlineBadge />
          <span className="verdict is-flagged">fake_telemetry 0.98</span>
        </div>
        <div className="contrast-case">
          <RealSyncBadge />
          <span className="verdict is-clean">Passes 0.04</span>
        </div>
      </div>
    </div>
  );
}
