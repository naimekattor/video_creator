import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export interface BuyBorrowDieStep {
  word: string;
  icon: string;
  accentColor: string;
  subtext: string;
}

export interface BuyBorrowDieData {
  steps: BuyBorrowDieStep[];
  disclaimer: string;
  accentColor: string;
}

interface BuyBorrowDieVisualProps {
  data: BuyBorrowDieData;
  entryFrame: number;
}

export const BuyBorrowDieVisual: React.FC<BuyBorrowDieVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - entryFrame;

  // Three panels staggered
  const panelSprings = data.steps.map((_, i) =>
    spring({
      frame: localFrame - i * 20,
      fps,
      config: { damping: 200, stiffness: 90, mass: 0.7 },
    })
  );

  // Big title scale-in
  const titleSpring = spring({
    frame: localFrame - 65,
    fps,
    config: { damping: 200, stiffness: 100, mass: 0.8 },
  });
  const titleScale = interpolate(titleSpring, [0, 1], [0.5, 1]);
  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);

  // Camera push via scale
  const cameraPush = interpolate(localFrame, [0, 153], [1.0, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Disclaimer fade in
  const disclaimerOpacity = interpolate(localFrame, [100, 130], [0, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        width: "100%",
        maxWidth: 920,
        margin: "0 auto",
        transform: `scale(${cameraPush})`,
        transformOrigin: "center center",
      }}
    >
      {/* Three panels */}
      <div
        style={{
          display: "flex",
          gap: 16,
          width: "100%",
        }}
      >
        {data.steps.map((step, i) => {
          const panelY = interpolate(panelSprings[i], [0, 1], [80, 0]);
          const panelOpacity = interpolate(panelSprings[i], [0, 1], [0, 1]);

          return (
            <div
              key={step.word}
              style={{
                flex: 1,
                opacity: panelOpacity,
                transform: `translateY(${panelY}px)`,
                background: `${step.accentColor}0F`,
                border: `2px solid ${step.accentColor}80`,
                borderRadius: 20,
                padding: "28px 16px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 12 }}>{step.icon}</div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 900,
                  fontSize: 36,
                  color: step.accentColor,
                  letterSpacing: 2,
                  marginBottom: 10,
                }}
              >
                {step.word}
              </div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                  fontSize: 20,
                  color: "#9CA3AF",
                  lineHeight: 1.3,
                }}
              >
                {step.subtext}
              </div>
            </div>
          );
        })}
      </div>

      {/* Big BUY → BORROW → DIE */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          textAlign: "center",
          padding: "24px 0 8px",
        }}
      >
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 900,
            fontSize: 68,
            letterSpacing: -2,
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            flexWrap: "nowrap",
          }}
        >
          <span style={{ color: "#10B981" }}>BUY</span>
          <span style={{ color: "#F59E0B", fontSize: 48 }}>→</span>
          <span style={{ color: "#F59E0B" }}>BORROW</span>
          <span style={{ color: "#F59E0B", fontSize: 48 }}>→</span>
          <span style={{ color: "#10B981" }}>DIE</span>
        </div>
      </div>

      {/* Disclaimer */}
      <div
        style={{
          opacity: disclaimerOpacity,
          fontFamily: "'Inter', sans-serif",
          fontWeight: 400,
          fontSize: 18,
          color: "#9CA3AF",
          textAlign: "center",
          padding: "0 20px",
        }}
      >
        {data.disclaimer}
      </div>
    </div>
  );
};
