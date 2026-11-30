import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Interactive,
} from "remotion";

/**
 * PaymentUIVisual
 *
 * A dark mobile banking-style payment UI showing:
 * - Payment notification slide-in
 * - Balance reduction animation ($4,000 → $500)
 * - Utilization bar shrinking
 * - Emerald confirmation state
 */

export interface PaymentUIData {
  fromBalance: number;
  toBalance: number;
  creditLimit: number;
  accentColor?: string;
}

interface PaymentUIVisualProps {
  data: PaymentUIData;
  entryFrame: number;
}

export const PaymentUIVisual: React.FC<PaymentUIVisualProps> = ({ data, entryFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = data.accentColor ?? "#10B981";
  const local = Math.max(0, frame - entryFrame);

  // Phone frame slides in
  const phoneOpacity = interpolate(local, [0, 15], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const phoneScale = interpolate(local, [0, 22], [0.85, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  // Notification banner drops down at t=0.5s
  const notifDelay = Math.round(fps * 0.5);
  const notifLocal = Math.max(0, local - notifDelay);
  const notifTranslate = interpolate(notifLocal, [0, 20], ["-80px", "0px"], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
  });
  const notifOpacity = interpolate(notifLocal, [0, 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Balance counts down at t=1s
  const balDelay = Math.round(fps * 1.0);
  const balLocal = Math.max(0, local - balDelay);
  const animDur = fps * 1.5;
  const currentBalance = interpolate(balLocal, [0, animDur], [data.fromBalance, data.toBalance], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Bar shrinks
  const fromPct = (data.fromBalance / data.creditLimit) * 100;
  const toPct = (data.toBalance / data.creditLimit) * 100;
  const currentPct = interpolate(balLocal, [0, animDur], [fromPct, toPct], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Confirmation checkmark at t=2.5s
  const confirmDelay = Math.round(fps * 2.5);
  const confirmLocal = Math.max(0, local - confirmDelay);
  const confirmScale = interpolate(confirmLocal, [0, 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });
  const confirmOpacity = interpolate(confirmLocal, [0, 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const barColor = currentPct <= 20 ? accent : currentPct <= 50 ? "#F59E0B" : "#EF4444";

  const PHONE_W = 580;
  const PHONE_H = 920;

  return (
    <Interactive.Div
      name="Payment UI Visual"
      style={{ opacity: phoneOpacity, scale: phoneScale, position: "relative" }}
    >
      {/* Phone frame */}
      <div
        style={{
          width: PHONE_W,
          height: PHONE_H,
          background: "#111827",
          borderRadius: 48,
          border: "2px solid rgba(255,255,255,0.1)",
          boxShadow: "0 40px 100px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.08)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Status bar */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 28px 8px", alignItems: "center" }}>
          <span style={{ fontSize: 16, color: "#9CA3AF", fontFamily: "monospace" }}>9:41</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 16, color: "#9CA3AF" }}>▪▪▪▪</span>
            <span style={{ fontSize: 16, color: "#9CA3AF" }}>WiFi</span>
            <span style={{ fontSize: 16, color: "#9CA3AF" }}>⬛</span>
          </div>
        </div>

        {/* Notification banner */}
        <div
          style={{
            opacity: notifOpacity,
            translate: `0px ${notifTranslate}`,
            margin: "0 16px 8px",
            background: "rgba(16,185,129,0.15)",
            border: `1px solid ${accent}66`,
            borderRadius: 16,
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div style={{ fontSize: 28 }}>💳</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: accent, fontFamily: "'Inter',Arial,sans-serif" }}>Payment Scheduled</div>
            <div style={{ fontSize: 14, color: "#9CA3AF", fontFamily: "'Inter',Arial,sans-serif" }}>
              ${(data.fromBalance - data.toBalance).toLocaleString()} · Before closing date
            </div>
          </div>
          <div style={{ marginLeft: "auto", fontSize: 20, color: accent }}>✓</div>
        </div>

        {/* App header */}
        <div style={{ padding: "12px 28px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ fontSize: 18, color: "#6B7280", fontFamily: "'Inter',Arial,sans-serif", marginBottom: 4 }}>Current Balance</div>
          <div style={{
            fontSize: 56,
            fontWeight: 900,
            color: barColor,
            fontFamily: "'Inter',Arial,sans-serif",
            letterSpacing: "-2px",
            textShadow: `0 0 30px ${barColor}44`,
          }}>
            ${Math.round(currentBalance).toLocaleString()}
          </div>
          <div style={{ fontSize: 18, color: "#6B7280", fontFamily: "'Inter',Arial,sans-serif", marginTop: 4 }}>
            of ${data.creditLimit.toLocaleString()} limit
          </div>
        </div>

        {/* Utilization section */}
        <div style={{ padding: "20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontSize: 16, color: "#6B7280", fontFamily: "'Inter',Arial,sans-serif" }}>Credit Utilization</span>
            <span style={{ fontSize: 20, fontWeight: 800, color: barColor, fontFamily: "'Inter',Arial,sans-serif" }}>
              {Math.round(currentPct)}%
            </span>
          </div>
          <div style={{ width: "100%", height: 12, background: "rgba(255,255,255,0.08)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{
              width: `${currentPct}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${barColor}99, ${barColor})`,
              borderRadius: 6,
              boxShadow: `0 0 12px ${barColor}66`,
            }} />
          </div>

          {/* Change indicator */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
            <div style={{
              fontSize: 14,
              color: accent,
              fontFamily: "'Inter',Arial,sans-serif",
              fontWeight: 600,
              opacity: balLocal > 10 ? 1 : 0,
            }}>
              {fromPct.toFixed(0)}% → {toPct.toFixed(0)}%
            </div>
          </div>
        </div>

        {/* Transaction list */}
        <div style={{ padding: "0 20px" }}>
          {[
            { label: "Payment — Closing Date -3 Days", amount: `-$${(data.fromBalance - data.toBalance).toLocaleString()}`, color: accent, icon: "↑" },
            { label: "Previous balance", amount: `$${data.fromBalance.toLocaleString()}`, color: "#9CA3AF", icon: "⬛" },
          ].map((tx, i) => (
            <div key={i} style={{
              display: "flex",
              alignItems: "center",
              padding: "14px 10px",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              opacity: interpolate(Math.max(0, local - 10 - i * 6), [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: i === 0 ? `${accent}22` : "rgba(255,255,255,0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                color: i === 0 ? accent : "#6B7280",
                marginRight: 14,
              }}>
                {tx.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, color: "#F9FAFB", fontFamily: "'Inter',Arial,sans-serif", fontWeight: 500 }}>{tx.label}</div>
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, color: tx.color, fontFamily: "'Inter',Arial,sans-serif" }}>
                {tx.amount}
              </div>
            </div>
          ))}
        </div>

        {/* Confirmation stamp */}
        <div
          style={{
            position: "absolute",
            right: 32,
            bottom: 80,
            opacity: confirmOpacity,
            scale: String(confirmScale),
            background: `${accent}22`,
            border: `2px solid ${accent}`,
            borderRadius: "50%",
            width: 88,
            height: 88,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 40,
            boxShadow: `0 0 40px ${accent}44`,
          }}
        >
          ✓
        </div>

        {/* Bottom nav */}
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 70,
          background: "rgba(17,24,39,0.98)",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          padding: "0 20px",
        }}>
          {["🏠", "💳", "📊", "⚙️"].map((icon, i) => (
            <div key={i} style={{ fontSize: 24, opacity: i === 1 ? 1 : 0.4 }}>{icon}</div>
          ))}
        </div>
      </div>
    </Interactive.Div>
  );
};
