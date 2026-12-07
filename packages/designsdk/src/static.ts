import type { BuiltinRuleId } from "./rules.js";

export interface StaticFinding {
  ruleId: BuiltinRuleId;
  line: number;
  reason: string;
}

const DECORATIVE_EMOJI_RE =
  /[\u{1F680}\u{2728}\u{1F4A1}\u{1F525}\u{26A1}\u{1F3AF}\u{1F48E}\u{1F3E0}\u{1F4DA}\u{1F389}\u{1F9E0}\u{1F512}]/u;

/**
 * Tier 0 local static engine (<2ms, offline, zero network).
 * Only fires on high-confidence mechanical smells so false positives stay at 0%.
 */
export function runStaticChecks(code: string): StaticFinding[] {
  const findings: StaticFinding[] = [];
  const lines = code.split("\n");

  const hasPurpleGradient =
    /(from-indigo-|from-\[#6366f1\]|from-purple-).*(to-purple-|to-\[#8b5cf6\]|to-pink-)/i.test(
      code,
    );
  const hasBlurBlob =
    /blur-3xl/.test(code) &&
    /(bg-indigo-|bg-purple-|bg-\[#6366f1\]|bg-\[#8b5cf6\])/.test(code);

  if (hasPurpleGradient || hasBlurBlob) {
    const idx = lines.findIndex((l) =>
      /blur-3xl|from-indigo-|from-\[#6366f1\]|to-\[#8b5cf6\]/i.test(l),
    );
    findings.push({
      ruleId: "purple_aurora",
      line: idx >= 0 ? idx + 1 : 1,
      reason: "Generic purple/indigo gradient or glowing aurora blur blob.",
    });
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (
      DECORATIVE_EMOJI_RE.test(line) &&
      /(<h[1-6]|<a |<button|<li|^\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}])/u.test(
        line,
      )
    ) {
      findings.push({
        ruleId: "emoji_decoration",
        line: i + 1,
        reason: "Decorative emoji inside heading, link, button, or list item.",
      });
      break;
    }
  }

  const hasPulse = /animate-(pulse|ping)/.test(code);
  const hasStaticStatus = /\b(SYSTEM READY|VERIFIED|ACTIVE|ONLINE|LIVE)\b/.test(
    code,
  );
  const hasRealWorkGuard =
    /syncing|loading|uploading|in[-_ ]?flight|remaining|progress/i.test(code);
  if (hasPulse && hasStaticStatus && !hasRealWorkGuard) {
    const idx = lines.findIndex((l) => /animate-(pulse|ping)/.test(l));
    findings.push({
      ruleId: "fake_telemetry",
      line: idx >= 0 ? idx + 1 : 1,
      reason: "Pulsing indicator attached to a static nominal status badge.",
    });
  }

  const cardContainers = (
    code.match(
      /rounded-(lg|xl|2xl)[^"\n]*border|border[^"\n]*rounded-(lg|xl|2xl)/g,
    ) || []
  ).length;
  if (cardContainers >= 4 && /repeat\(auto-fit,\s*minmax\(/.test(code)) {
    const idx = lines.findIndex((l) => /repeat\(auto-fit/.test(l));
    findings.push({
      ruleId: "card_inception",
      line: idx >= 0 ? idx + 1 : 1,
      reason: "Nested bordered cards inside an auto-fit card grid.",
    });
  }

  return findings;
}
