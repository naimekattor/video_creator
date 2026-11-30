import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Interactive,
} from "remotion";

/**
 * UtilizationVisual
 *
 * A premium financial dashboard showing:
 * - Credit limit
 * - Current balance (count-up)
 * - Animated horizontal utilization bar (green → gold → red by threshold)
 * - Before / After split-screen mode
 */

export interface UtilizationData {
  creditLimit: number;
  balance: number;
  targetBalance?: number;
  mode: "single" | "beforeAfter";
  accentColor?: string;
}

interface UtilizationVisualProps {
  data: UtilizationData;
  entryFrame: number;
}

function getUtilColor(pct: number): string {
  if (pct <= 15) return "#10B981";
  if (pct <= 30) return "#10B981";
  if (pct <= 50) return "#F59E0B";
  return "#EF4444";
}

function formatDollars(v: number): string {
  return "$" + Math.round(v).toLocaleString("en-US");
}

interface UtilBarProps {
  label: string;
  balance: number;
  limit: number;
  animPct: number;
  accentOverride?: string;
}

const UtilBar: React.FC<UtilBarProps> = ({ label, balance, limit, animPct, accentOverride }) => {
  const pct = (balance / limit) * 100;
  const barColor = accentOverride ?? getUtilColor(pct);
  const BAR_W = 800;

  return (
    <div style={{ width: BAR_W, display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 22, color: "#6B7280", fontFamily: "'Inter',Arial,sans-serif", letterSpacing: "0.06em", fontWeight: 600 }}>
            {label}
          </div>
          <div style={{ fontSize: 72, fontWeight: 900, color: barColor, fontFamily: "'Inter',Arial,sans-serif", letterSpacing: "-2px", lineHeight: 1, textShadow: `0 0 40px ${barColor}55` }}>
            {formatDollars(balance)}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 22, color: "#6B7280", fontFamily: "'Inter',Arial,sans-serif" }}>Credit Limit</div>
          <div style={{ fontSize: 40, fontWeight: 700, color: "#9CA3AF", fontFamily: "'Inter',Arial,sans-serif" }}>
            {formatDollars(limit)}
          </div>
        </div>
      </div>

      {/* Bar track */}
      <div style={{ width: "100%", height: 24, background: "rgba(255,255,255,0.08)", borderRadius: 12, overflow: "hidden" }}>
        <div style={{
          width: `${animPct}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${barColor}BB, ${barColor})`,
          borderRadius: 12,
          boxShadow: `0 0 20px ${barColor}66`,
          transition: "none",
        }} />
      </div>

      {/* Percentage label */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{
          fontSize: 52,
          fontWeight: 900,
          color: barColor,
          fontFamily: "'Inter',Arial,sans-serif",
          letterSpacing: "-1.5px",
          textShadow: `0 0 30px ${barColor}66`,
        }}>
          {Math.round((balance / limit) * 100)}% UTILIZATION
        </div>
        <div style={{
          fontSize: 20,
          color: barColor,
          fontFamily: "'Inter',Arial,sans-serif",
          fontWeight: 600,
          background: `${barColor}18`,
          border: `1px solid ${barColor}44`,
          borderRadius: 100,
          padding: "6px 20px",
        }}>
          {pct <= 30 ? "✓ GOOD" : pct <= 50 ? "⚠ HIGH" : "⚠ VERY HIGH"}
        </div>
      </div>
    </div>
  );
};

export const UtilizationVisual: React.FC<UtilizationVisualProps> = ({ data, entryFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - entryFrame);

  const containerOpacity = interpolate(local, [0, 15], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const containerScale = interpolate(local, [0, 22], [0.88, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  const animDuration = fps * 1.5;

  // Before bar: balance animates to data.balance
  const beforeBalance = interpolate(local, [0, animDuration], [0, data.balance], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const beforePct = interpolate(local, [0, animDuration], [0, (data.balance / data.creditLimit) * 100], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // After bar: balance animates to data.targetBalance (delayed by 0.5s)
  const afterDelay = Math.round(fps * 0.5);
  const afterLocal = Math.max(0, local - afterDelay);
  const targetBal = data.targetBalance ?? 500;
  const afterBalance = interpolate(afterLocal, [0, animDuration], [data.balance, targetBal], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const afterPct = interpolate(afterLocal, [0, animDuration],
    [(data.balance / data.creditLimit) * 100, (targetBal / data.creditLimit) * 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }
  );

  if (data.mode === "beforeAfter") {
    // Split panel layout
    const leftOpacity = interpolate(local, [0, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const rightDelay = Math.round(fps * 0.6);
    const rightOpacity = interpolate(Math.max(0, local - rightDelay), [0, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    return (
      <Interactive.Div name="Utilization Before/After" style={{ opacity: containerOpacity, scale: containerScale, display: "flex", flexDirection: "column", gap: 32, alignItems: "center" }}>
        {/* BEFORE panel */}
        <div style={{ opacity: leftOpacity, background: "rgba(239,68,68,0.06)", border: "1.5px solid rgba(239,68,68,0.3)", borderRadius: 20, padding: "28px 36px" }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#EF4444", letterSpacing: "0.1em", marginBottom: 16, fontFamily: "'Inter',Arial,sans-serif" }}>
            ⚠ BEFORE
          </div>
          <UtilBar label="Balance" balance={data.balance} limit={data.creditLimit} animPct={beforePct} accentOverride="#EF4444" />
        </div>

        {/* Arrow */}
        <div style={{ fontSize: 48, opacity: interpolate(Math.max(0, local - 15), [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          ↓
        </div>

        {/* AFTER panel */}
        <div style={{ opacity: rightOpacity, background: "rgba(16,185,129,0.06)", border: "1.5px solid rgba(16,185,129,0.3)", borderRadius: 20, padding: "28px 36px" }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#10B981", letterSpacing: "0.1em", marginBottom: 16, fontFamily: "'Inter',Arial,sans-serif" }}>
            ✓ AFTER
          </div>
          <UtilBar label="Balance" balance={Math.round(afterBalance)} limit={data.creditLimit} animPct={afterPct} accentOverride="#10B981" />
        </div>
      </Interactive.Div>
    );
  }

  // Single mode
  return (
    <Interactive.Div name="Utilization Visual" style={{ opacity: containerOpacity, scale: containerScale, display: "flex", flexDirection: "column", gap: 32, alignItems: "center" }}>
      <div style={{ background: "rgba(17,24,39,0.85)", border: "1.5px solid rgba(255,255,255,0.08)", borderRadius: 24, padding: "36px 44px", boxShadow: "0 24px 64px rgba(0,0,0,0.5)" }}>
        <UtilBar label="Current Balance" balance={Math.round(beforeBalance)} limit={data.creditLimit} animPct={beforePct} />
      </div>
    </Interactive.Div>
  );
};
