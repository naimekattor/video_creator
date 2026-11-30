import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export interface CollateralLoanData {
  stockLabel: string;
  collateralLabel: string;
  loanAmount: number;
  loanLabel: string;
  accentColor: string;
}

interface CollateralLoanVisualProps {
  data: CollateralLoanData;
  entryFrame: number;
}

const formatMoney = (val: number): string => {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(0)}M`;
  return `$${val.toLocaleString("en-US")}`;
};

export const CollateralLoanVisual: React.FC<CollateralLoanVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - entryFrame;

  // Stock cards spring in
  const stockSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 100, mass: 0.8 },
  });
  const stockX = interpolate(stockSpring, [0, 1], [-120, 0]);
  const stockOpacity = interpolate(stockSpring, [0, 1], [0, 1]);

  // Arrow progress
  const arrowProgress = interpolate(localFrame, [25, 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Collateral badge
  const collateralSpring = spring({
    frame: localFrame - 30,
    fps,
    config: { damping: 200, stiffness: 90 },
  });
  const collateralScale = interpolate(collateralSpring, [0, 1], [0.5, 1]);
  const collateralOpacity = interpolate(collateralSpring, [0, 1], [0, 1]);

  // Loan approved card
  const loanSpring = spring({
    frame: localFrame - 50,
    fps,
    config: { damping: 200, stiffness: 80 },
  });
  const loanY = interpolate(loanSpring, [0, 1], [50, 0]);
  const loanOpacity = interpolate(loanSpring, [0, 1], [0, 1]);

  // Loan amount count-up
  const loanProgress = interpolate(localFrame, [55, 100], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const displayLoan = data.loanAmount * loanProgress;

  // Cash icons appear
  const cashOpacity = interpolate(localFrame, [80, 100], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 32,
        width: "100%",
        maxWidth: 920,
        margin: "0 auto",
      }}
    >
      {/* Top row: Stock Cards → Arrow → Vault */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          width: "100%",
        }}
      >
        {/* Stock certificate cards */}
        <div
          style={{
            opacity: stockOpacity,
            transform: `translateX(${stockX}px)`,
            position: "relative",
            width: 200,
            height: 140,
          }}
        >
          {/* Back card */}
          <div
            style={{
              position: "absolute",
              left: 12,
              top: 12,
              width: 190,
              height: 130,
              background: "linear-gradient(135deg, #1a2e1f 0%, #0d1f12 100%)",
              border: "2px solid #10B98160",
              borderRadius: 14,
            }}
          />
          {/* Front card */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 190,
              height: 130,
              background: "linear-gradient(135deg, #1a3522 0%, #0a1f10 100%)",
              border: "2px solid #10B981",
              borderRadius: 14,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 28 }}>📋</span>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 800,
                fontSize: 20,
                color: "#F59E0B",
                letterSpacing: 1,
              }}
            >
              {data.stockLabel}
            </span>
          </div>
        </div>

        {/* Animated arrow */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {[0, 1, 2].map((i) => {
            const segProgress = interpolate(arrowProgress, [i * 0.3, i * 0.3 + 0.4], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={i}
                style={{
                  width: 32,
                  height: 4,
                  background: data.accentColor,
                  borderRadius: 2,
                  opacity: segProgress,
                }}
              />
            );
          })}
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: `16px solid ${data.accentColor}`,
              borderTop: "10px solid transparent",
              borderBottom: "10px solid transparent",
              opacity: arrowProgress,
            }}
          />
        </div>

        {/* Vault / COLLATERAL badge */}
        <div
          style={{
            opacity: collateralOpacity,
            transform: `scale(${collateralScale})`,
          }}
        >
          <svg width={120} height={120} viewBox="0 0 120 120">
            {/* Vault circle */}
            <circle cx="60" cy="60" r="55" fill="#111827" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="60" cy="60" r="38" fill="none" stroke="#F59E0B44" strokeWidth="2" />
            <circle cx="60" cy="60" r="22" fill="#F59E0B22" stroke="#F59E0B" strokeWidth="2" />
            {/* Handle */}
            <line x1="60" y1="38" x2="60" y2="22" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            <line x1="82" y1="60" x2="98" y2="60" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            {/* Dots */}
            {[0, 72, 144, 216, 288].map((angle) => (
              <circle
                key={angle}
                cx={60 + 38 * Math.cos((angle * Math.PI) / 180)}
                cy={60 + 38 * Math.sin((angle * Math.PI) / 180)}
                r={4}
                fill="#F59E0B"
              />
            ))}
            <text
              x="60"
              y="66"
              textAnchor="middle"
              fill="#F59E0B"
              fontFamily="Inter, sans-serif"
              fontWeight="800"
              fontSize="12"
            >
              🔒
            </text>
          </svg>
          <div
            style={{
              textAlign: "center",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 800,
              fontSize: 20,
              color: "#F59E0B",
              letterSpacing: 2,
              marginTop: 6,
            }}
          >
            {data.collateralLabel}
          </div>
        </div>
      </div>

      {/* Loan Approved card */}
      <div
        style={{
          opacity: loanOpacity,
          transform: `translateY(${loanY}px)`,
          background: "linear-gradient(135deg, #0a1f14 0%, #061409 100%)",
          border: `2.5px solid ${data.accentColor}`,
          borderRadius: 20,
          padding: "28px 48px",
          textAlign: "center",
          boxShadow: `0 0 40px ${data.accentColor}33`,
          width: "100%",
          maxWidth: 760,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <span style={{ fontSize: 32 }}>✅</span>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 800,
              fontSize: 30,
              color: data.accentColor,
              letterSpacing: 2,
            }}
          >
            {data.loanLabel}
          </span>
        </div>
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 900,
            fontSize: 68,
            color: "#F59E0B",
            letterSpacing: -2,
            lineHeight: 1,
          }}
        >
          {formatMoney(displayLoan)}
        </div>
      </div>

      {/* Cash emoji row */}
      <div
        style={{
          opacity: cashOpacity,
          display: "flex",
          gap: 16,
          justifyContent: "center",
        }}
      >
        {["💵", "💵", "💵", "💵", "💵"].map((emoji, i) => (
          <span key={i} style={{ fontSize: 44 }}>
            {emoji}
          </span>
        ))}
      </div>
    </div>
  );
};
