// design-sdk-disable-file: intentional UI smell examples rendered inside the interactive playground and visual gallery
import {
  PaintBrush,
  Pulse,
  TerminalWindow,
  TextAa,
} from "@phosphor-icons/react";

export function SmellGallery() {
  return (
    <div className="gallery-grid">
      <div className="tile">
        <div className="tile-visual">
          <span
            style={{
              fontSize: 11.5,
              color: "#e0453d",
              textDecoration: "line-through",
            }}
          >
            Built with Next.js · No mocks
          </span>
          <span style={{ fontSize: 12, color: "#111110", fontWeight: 500 }}>
            Save changes
          </span>
        </div>
        <div className="tile-foot">
          <span className="tile-title">
            <TextAa size={15} />
            Context leakage
          </span>
          <span
            className="tile-score"
            style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
          >
            0.98
          </span>
        </div>
      </div>

      <div className="tile">
        <div className="tile-visual">
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: 10.5,
                padding: "3px 8px",
                borderRadius: 99,
                background: "#fef2f2",
                color: "#e0453d",
              }}
            >
              SYSTEM READY ✕
            </span>
            <span
              style={{
                fontSize: 10.5,
                padding: "3px 8px",
                borderRadius: 99,
                background: "#eff8ea",
                color: "#2c8a28",
              }}
            >
              Syncing (3) ✓
            </span>
          </div>
        </div>
        <div className="tile-foot">
          <span className="tile-title">
            <Pulse size={15} />
            Fake telemetry
          </span>
          <span
            className="tile-score"
            style={{ background: "var(--ok-soft)", color: "var(--ok)" }}
          >
            0.08
          </span>
        </div>
      </div>

      <div className="tile">
        <div className="tile-visual" style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>
          <div style={{ color: "#71717a" }}>$ python3 edit_ui.py</div>
          <div style={{ color: "#e0453d" }}>hook → hash diff → exit 2</div>
        </div>
        <div className="tile-foot">
          <span className="tile-title">
            <TerminalWindow size={15} />
            Shell &amp; Python edits
          </span>
          <span
            className="tile-score"
            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
          >
            hook
          </span>
        </div>
      </div>

      <div className="tile">
        <div className="tile-visual" style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>
          <div style={{ color: "#71717a" }}>brand.voice:</div>
          <div style={{ color: "#111110" }}>&quot;Plain, literal, concise.&quot;</div>
        </div>
        <div className="tile-foot">
          <span className="tile-title">
            <PaintBrush size={15} />
            Custom brand rules
          </span>
          <span
            className="tile-score"
            style={{ background: "var(--chip)", color: "var(--ink)" }}
          >
            1 pass
          </span>
        </div>
      </div>
    </div>
  );
}

export function LiveComponentPreview({ presetId }: { presetId: string }) {
  if (presetId === "leakage") {
    return (
      <div
        style={{
          width: "100%",
          maxWidth: 320,
          border: "1px solid #e5e5e5",
          borderRadius: 10,
          padding: 14,
          background: "#fff",
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 600 }}>Update payment method</div>
        <p style={{ fontSize: 11.5, color: "#666", marginTop: 6, lineHeight: 1.45 }}>
          Synced via background WebSocket worker with optimistic cache
          invalidation. Connected to live Stripe API (no mocks).
        </p>
        <div
          style={{
            marginTop: 10,
            display: "inline-block",
            padding: "5px 10px",
            borderRadius: 6,
            background: "#111",
            color: "#fff",
            fontSize: 11,
          }}
        >
          Save 3 contacts as known people
        </div>
      </div>
    );
  }

  if (presetId === "slop-hero") {
    return (
      <div
        style={{
          width: "100%",
          maxWidth: 320,
          borderRadius: 10,
          padding: 16,
          background: "#0f172a",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 9.5,
            letterSpacing: "0.14em",
            color: "#a5b4fc",
          }}
        >
          01 // SYSTEM READY
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6, color: "#c4b5fd" }}>
          Supercharge your workflow
        </div>
        <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>
          It&apos;s not just a workspace — it&apos;s a paradigm shift.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "7px 12px",
        borderRadius: 8,
        background: "#fffbeb",
        color: "#92400e",
        fontSize: 12.5,
        fontWeight: 500,
        border: "1px solid #fde68a",
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: 99,
          background: "#f59e0b",
          display: "inline-block",
        }}
      />
      Syncing (3 items left)
    </div>
  );
}
