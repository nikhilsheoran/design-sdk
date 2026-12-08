// design-sdk-disable-file: intentional UI smell examples rendered in the hero slider
import type { CSSProperties, ReactNode } from "react";

/** Thin red outline around the part of a "before" fixture that got flagged. */
function Smell({ children, block = false }: { children: ReactNode; block?: boolean }) {
  return (
    <div className="smell" style={{ display: block ? "block" : "inline-block", borderRadius: 4 }}>
      {children}
    </div>
  );
}

function Pulse({ color, size = 6 }: { color: string; size?: number }) {
  return <span className="pulse" style={{ width: size, height: size, background: color }} />;
}

/* Shared --------------------------------------------------------------- */

const INK = "#111110";
const MUTED = "#71717a";
const LINE = "#e4e4e7";

const surface: CSSProperties = {
  width: "100%",
  maxWidth: 400,
  background: "#fff",
  color: INK,
  textAlign: "left",
};

const label: CSSProperties = { fontSize: 11.5, color: MUTED, marginBottom: 6 };
const input: CSSProperties = {
  height: 36,
  padding: "0 12px",
  display: "flex",
  alignItems: "center",
  gap: 10,
  fontSize: 13,
  border: `1px solid ${LINE}`,
  background: "#fff",
};
const btn: CSSProperties = {
  height: 34,
  padding: "0 14px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 12.5,
  fontWeight: 500,
  whiteSpace: "nowrap",
};

/* 1. Billing modal ----------------------------------------------------- */

function BillingBefore() {
  return (
    <div style={{ ...surface, padding: 16, borderRadius: 18, boxShadow: "0 24px 48px -16px #0f172a40", border: "1px solid #eef0f4" }}>
      <div style={{ fontSize: 16, fontWeight: 700 }}>Update Payment Method</div>
      <Smell block>
        <p style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>
          Please enter your card details below to update your payment method.
        </p>
      </Smell>
      <div style={{ marginTop: 10, padding: 12, borderRadius: 14, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
        <Smell block>
          <div style={{ fontFamily: "var(--mono)", fontSize: 10.5, color: "#64748b" }}>
            Synced via WebSocket worker · Live Stripe API (no mocks)
          </div>
        </Smell>
        <div style={{ ...label, marginTop: 10 }}>Card number</div>
        <div style={{ ...input, height: 32, borderRadius: 10 }}>4242 4242 4242 4242</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
          <div style={{ ...input, height: 32, borderRadius: 10 }}>12 / 28</div>
          <div style={{ ...input, height: 32, borderRadius: 10, color: "#a1a1aa" }}>CVC</div>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <Smell block>
          <div style={{ ...btn, width: "100%", borderRadius: 10, color: "#fff", background: "linear-gradient(90deg,#6366f1,#8b5cf6)" }}>
            Save 3 contacts as known people
          </div>
        </Smell>
      </div>
    </div>
  );
}

function BillingAfter() {
  return (
    <div style={{ ...surface, padding: 22, borderRadius: 8, border: `1px solid ${LINE}` }}>
      <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>Update payment method</div>
      <p style={{ fontSize: 12.5, color: MUTED, marginTop: 4 }}>Charged on your next invoice, Jan 1.</p>
      <div style={{ ...label, marginTop: 20 }}>Card</div>
      <div style={{ ...input, borderRadius: 6 }}>
        <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: "0.04em", padding: "2px 5px", border: `1px solid ${LINE}`, borderRadius: 3 }}>
          VISA
        </span>
        <span style={{ fontFamily: "var(--mono)", fontSize: 12.5 }}>•••• 4242</span>
        <span style={{ marginLeft: "auto", color: MUTED, fontSize: 12.5 }}>12 / 28</span>
      </div>
      <div style={{ ...label, marginTop: 14 }}>Name on card</div>
      <div style={{ ...input, borderRadius: 6 }}>Ada Lovelace</div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 22 }}>
        <div style={{ ...btn, borderRadius: 6, border: `1px solid ${LINE}` }}>Cancel</div>
        <div style={{ ...btn, borderRadius: 6, background: INK, color: "#fff" }}>Save card</div>
      </div>
    </div>
  );
}

/* 2. SaaS hero --------------------------------------------------------- */

const heroFrame: CSSProperties = {
  width: "100%",
  height: 290,
  borderRadius: 8,
  position: "relative",
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
};

function HeroBefore() {
  return (
    <div style={{ ...heroFrame, background: "#0f172a", color: "#fff", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 28 }}>
      <div
        style={{
          position: "absolute", width: 260, height: 200, top: -80, left: "50%", transform: "translateX(-50%)",
          borderRadius: 999, background: "#8b5cf6", opacity: 0.6, filter: "blur(70px)", pointerEvents: "none",
        }}
      />
      <Smell>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "3px 8px", fontFamily: "var(--mono)", fontSize: 10, letterSpacing: "0.16em", color: "#c4b5fd", position: "relative" }}>
          <Pulse color="#34d399" />
          01 // SYSTEM READY
        </span>
      </Smell>
      <div style={{ marginTop: 18 }}>
        <Smell>
          <div
            style={{
              fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, position: "relative",
              background: "linear-gradient(90deg,#a78bfa,#818cf8,#f472b6)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
            }}
          >
            Supercharge your workflow.
          </div>
        </Smell>
      </div>
      <div style={{ marginTop: 12 }}>
        <Smell>
          <p style={{ fontSize: 13, color: "#94a3b8", maxWidth: 300, position: "relative" }}>
            It&apos;s not just a tool — it&apos;s a paradigm shift.
          </p>
        </Smell>
      </div>
      <div
        style={{
          ...btn, marginTop: 20, borderRadius: 999, position: "relative", fontWeight: 600,
          background: "linear-gradient(90deg,#6366f1,#a855f7)", boxShadow: "0 0 28px #a855f799",
        }}
      >
        Get Started ✨
      </div>
    </div>
  );
}

function HeroAfter() {
  return (
    <div style={{ ...heroFrame, background: "#fff", color: INK, border: `1px solid ${LINE}`, padding: "18px 28px 28px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 12, color: MUTED }}>
        <span style={{ color: INK, fontWeight: 600, marginRight: "auto" }}>Ledgerline</span>
        <span>Pricing</span>
        <span>Docs</span>
        <span style={{ color: INK }}>Sign in</span>
      </div>
      <div style={{ marginTop: "auto" }}>
        <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.08, maxWidth: 340 }}>
          Close the books in a day, not a week.
        </div>
        <p style={{ fontSize: 13, color: MUTED, marginTop: 10 }}>Bank feeds, reconciliation and reports in one place.</p>
        <div style={{ ...btn, marginTop: 20, borderRadius: 6, background: INK, color: "#fff" }}>Start free trial</div>
      </div>
    </div>
  );
}

/* 3. Status bar -------------------------------------------------------- */

const ORDERS = [
  ["#1042", "Acme Co", "$1,240.00"],
  ["#1041", "Northwind", "$860.50"],
  ["#1040", "Globex", "$3,075.00"],
  ["#1039", "Initech", "$412.00"],
];

function OrderRows() {
  return (
    <div>
      {ORDERS.map(([id, who, amt]) => (
        <div key={id} style={{ display: "grid", gridTemplateColumns: "56px 1fr auto", gap: 12, padding: "10px 16px", borderTop: "1px solid #f0f0f2", fontSize: 12.5 }}>
          <span style={{ fontFamily: "var(--mono)", fontSize: 11.5, color: MUTED }}>{id}</span>
          <span>{who}</span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{amt}</span>
        </div>
      ))}
    </div>
  );
}

const statusFrame: CSSProperties = { ...surface, maxWidth: 420, border: `1px solid ${LINE}`, borderRadius: 8, overflow: "hidden" };
const statusHead: CSSProperties = { display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap", height: 48, padding: "0 16px" };

function StatusBefore() {
  return (
    <div style={statusFrame}>
      <div style={{ ...statusHead, background: "#0b0f19", color: "#fff" }}>
        <span style={{ fontWeight: 700, fontSize: 12.5, letterSpacing: "0.04em", marginRight: 4 }}>ORDERS</span>
        <Smell>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 7px", fontFamily: "var(--mono)", fontSize: 9.5, letterSpacing: "0.06em", color: "#34d399", border: "1px solid #34d39966", borderRadius: 4 }}>
            <Pulse color="#34d399" />
            SYSTEM READY
          </span>
        </Smell>
        <Smell>
          <span style={{ padding: "3px 7px", fontFamily: "var(--mono)", fontSize: 9.5, letterSpacing: "0.06em", color: "#60a5fa", border: "1px solid #60a5fa66", borderRadius: 4 }}>
            ✓ VERIFIED
          </span>
        </Smell>
        <span style={{ marginLeft: "auto", minWidth: 0, overflow: "hidden" }}>
          <Smell>
            <span style={{ fontFamily: "var(--mono)", fontSize: 9.5, letterSpacing: "0.06em", color: "#94a3b8", padding: "3px 4px", display: "inline-block" }}>
              ACTIVE | 37 UNITS
            </span>
          </Smell>
        </span>
      </div>
      <OrderRows />
    </div>
  );
}

function StatusAfter() {
  return (
    <div style={statusFrame}>
      <div style={statusHead}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Orders</span>
        <span style={{ fontSize: 12, color: MUTED }}>37</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#b45309" }}>
          <Pulse color="#f59e0b" />
          Syncing 3 items
        </span>
      </div>
      <OrderRows />
    </div>
  );
}

/* Registry ------------------------------------------------------------- */

export interface HeroScenario {
  id: string;
  label: string;
  caught: string[];
  why: string;
  latencyMs: number;
  Before: () => ReactNode;
  After: () => ReactNode;
}

export const HERO_SCENARIOS: HeroScenario[] = [
  {
    id: "billing", label: "Billing Modal", caught: ["context_leakage", "marketing_slop"], latencyMs: 410,
    why: "Backend details and a DB-shaped label leaked into the UI.", Before: BillingBefore, After: BillingAfter,
  },
  {
    id: "hero", label: "SaaS Hero", caught: ["purple_aurora", "eyebrow_tactical", "marketing_slop"], latencyMs: 436,
    why: "Aurora glow, fake system eyebrow, and copy that says nothing.", Before: HeroBefore, After: HeroAfter,
  },
  {
    id: "status", label: "Status Bar", caught: ["fake_telemetry"], latencyMs: 398,
    why: "Badges that never change aren't status. Show real state only.", Before: StatusBefore, After: StatusAfter,
  },
];
