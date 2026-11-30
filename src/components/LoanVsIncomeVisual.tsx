import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export interface LoanVsIncomeData {
  leftLabel: string;
  leftColor: string;
  rightLabel: string;
  rightColor: string;
  equationText: string;
  accentColor: string;
}

interface LoanVsIncomeVisualProps {
  data: LoanVsIncomeData;
  entryFrame: number;
}

export const LoanVsIncomeVisual: React.FC<LoanVsIncomeVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - entryFrame;

  // Left panel (taxable income - bad)
  const leftSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 100, mass: 0.8 },
  });
  const leftX = interpolate(leftSpring, [0, 1], [-80, 0]);
  const leftOpacity = interpolate(leftSpring, [0, 1], [0, 1]);

  // Right panel (loan proceeds - good)
  const rightSpring = spring({
    frame: localFrame - 15,
    fps,
    config: { damping: 200, stiffness: 100, mass: 0.8 },
  });
  const rightX = interpolate(rightSpring, [0, 1], [80, 0]);
  const rightOpacity = interpolate(rightSpring, [0, 1], [0, 1]);

  // Equation pop
  const eqSpring = spring({
    frame: localFrame - 35,
    fps,
    config: { damping: 200, stiffness: 120, mass: 0.6 },
  });
  const eqScale = interpolate(eqSpring, [0, 1], [0.4, 1]);
  const eqOpacity = interpolate(eqSpring, [0, 1], [0, 1]);

  // Repayment arrow cycle (looping)
  const repayProgress = interpolate(
    ((localFrame) % 60) / 60,
    [0, 0.5, 1],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 32,
        width: "100%",
        maxWidth: 940,
        margin: "0 auto",
      }}
    >
      {/* Two-column layout */}
      <div
        style={{
          display: "flex",
          gap: 24,
          width: "100%",
        }}
      >
        {/* LEFT: Taxable Income */}
        <div
          style={{
            flex: 1,
            opacity: leftOpacity,
            transform: `translateX(${leftX}px)`,
            background: `${data.leftColor}11`,
            border: `2.5px solid ${data.leftColor}`,
            borderRadius: 20,
            padding: "32px 24px",
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: 44, display: "block", marginBottom: 12 }}>💸</span>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 800,
              fontSize: 24,
              color: data.leftColor,
              letterSpacing: 1,
              marginBottom: 16,
            }}
          >
            {data.leftLabel}
          </div>
          {/* Tax meter */}
          <div
            style={{
              background: "rgba(255,255,255,0.05)",
              borderRadius: 8,
              height: 12,
              width: "100%",
              overflow: "hidden",
              marginBottom: 12,
            }}
          >
            <div
              style={{
                height: "100%",
                width: "85%",
                background: `linear-gradient(90deg, ${data.leftColor}88, ${data.leftColor})`,
                borderRadius: 8,
              }}
            />
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700,
              fontSize: 36,
              color: data.leftColor,
            }}
          >
            TAXED ⚠️
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: 22,
              color: "#9CA3AF",
              marginTop: 8,
            }}
          >
            Triggers capital gains
          </div>
        </div>

        {/* RIGHT: Loan Proceeds */}
        <div
          style={{
            flex: 1,
            opacity: rightOpacity,
            transform: `translateX(${rightX}px)`,
            background: `${data.rightColor}11`,
            border: `2.5px solid ${data.rightColor}`,
            borderRadius: 20,
            padding: "32px 24px",
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: 44, display: "block", marginBottom: 12 }}>🏦</span>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 800,
              fontSize: 24,
              color: data.rightColor,
              letterSpacing: 1,
              marginBottom: 16,
            }}
          >
            {data.rightLabel}
          </div>
          {/* Repayment arrow - cycling */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 20,
                color: "#9CA3AF",
              }}
            >
              Must repay
            </span>
            <div
              style={{
                width: 32,
                height: 4,
                background: data.rightColor,
                borderRadius: 2,
                opacity: 0.5 + repayProgress * 0.5,
              }}
            />
            <span style={{ fontSize: 24 }}>↩️</span>
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700,
              fontSize: 36,
              color: data.rightColor,
            }}
          >
            NOT TAXED ✅
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: 22,
              color: "#9CA3AF",
              marginTop: 8,
            }}
          >
            Generally tax-free
          </div>
        </div>
      </div>

      {/* Equation */}
      <div
        style={{
          opacity: eqOpacity,
          transform: `scale(${eqScale})`,
          background: "linear-gradient(135deg, #111827, #09090B)",
          border: "2px solid rgba(255,255,255,0.1)",
          borderRadius: 20,
          padding: "24px 60px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 900,
            fontSize: 64,
            color: "#F9FAFB",
            letterSpacing: -2,
          }}
        >
          <span style={{ color: data.leftColor }}>LOAN</span>
          {" "}
          <span style={{ color: "#F59E0B" }}>≠</span>
          {" "}
          <span style={{ color: data.rightColor }}>INCOME</span>
        </div>
      </div>
    </div>
  );
};
