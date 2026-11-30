import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export interface InheritanceData {
  originalBasis: number;
  newBasis: number;
  originalLabel: string;
  newLabel: string;
  accentColor: string;
}

interface InheritanceVisualProps {
  data: InheritanceData;
  entryFrame: number;
}

const formatMoney = (val: number): string => {
  return `$${val.toLocaleString("en-US")}`;
};

export const InheritanceVisual: React.FC<InheritanceVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - entryFrame;

  // Estate document
  const docSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 90, mass: 0.8 },
  });
  const docY = interpolate(docSpring, [0, 1], [-60, 0]);
  const docOpacity = interpolate(docSpring, [0, 1], [0, 1]);

  // Original basis card
  const origSpring = spring({
    frame: localFrame - 20,
    fps,
    config: { damping: 200, stiffness: 100 },
  });
  const origX = interpolate(origSpring, [0, 1], [-80, 0]);
  const origOpacity = interpolate(origSpring, [0, 1], [0, 1]);

  // Arrow appear
  const arrowSpring = spring({
    frame: localFrame - 45,
    fps,
    config: { damping: 200, stiffness: 120 },
  });
  const arrowOpacity = interpolate(arrowSpring, [0, 1], [0, 1]);
  const arrowScale = interpolate(arrowSpring, [0, 1], [0.5, 1]);

  // New basis card
  const newSpring = spring({
    frame: localFrame - 55,
    fps,
    config: { damping: 200, stiffness: 100 },
  });
  const newX = interpolate(newSpring, [0, 1], [80, 0]);
  const newOpacity = interpolate(newSpring, [0, 1], [0, 1]);

  // Count-up for new basis
  const countProgress = interpolate(localFrame, [60, 110], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const displayNewBasis =
    data.originalBasis + (data.newBasis - data.originalBasis) * countProgress;

  // Gold sweep
  const sweepProgress = interpolate(localFrame, [80, 130], [0, 1], {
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
      }}
    >
      {/* Estate document header */}
      <div
        style={{
          opacity: docOpacity,
          transform: `translateY(${docY}px)`,
          background: "linear-gradient(135deg, #1a1500 0%, #0d0f00 100%)",
          border: "2px solid #F59E0B55",
          borderRadius: 16,
          padding: "20px 36px",
          display: "flex",
          alignItems: "center",
          gap: 20,
          width: "100%",
          maxWidth: 760,
        }}
      >
        <span style={{ fontSize: 42 }}>📜</span>
        <div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 800,
              fontSize: 30,
              color: "#F59E0B",
              letterSpacing: 2,
            }}
          >
            ESTATE PLAN
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: 22,
              color: "#9CA3AF",
              marginTop: 4,
            }}
          >
            ✅ Assets &nbsp;&nbsp; ✅ Inheritance &nbsp;&nbsp; ✅ Tax Basis
          </div>
        </div>
      </div>

      {/* Silhouette figures */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 36,
          opacity: docOpacity,
        }}
      >
        {/* Older figure (larger) */}
        <svg width={80} height={110} viewBox="0 0 80 110">
          <circle cx="40" cy="22" r="18" fill="#9CA3AF55" />
          <rect x="20" y="44" width="40" height="58" rx="8" fill="#9CA3AF44" />
          <rect x="4" y="52" width="20" height="40" rx="6" fill="#9CA3AF33" />
          <rect x="56" y="52" width="20" height="40" rx="6" fill="#9CA3AF33" />
        </svg>
        {/* Younger figure */}
        <svg width={64} height={90} viewBox="0 0 64 90">
          <circle cx="32" cy="18" r="14" fill="#F59E0B44" />
          <rect x="14" y="36" width="36" height="48" rx="7" fill="#F59E0B33" />
          <rect x="2" y="43" width="16" height="36" rx="5" fill="#F59E0B22" />
          <rect x="46" y="43" width="16" height="36" rx="5" fill="#F59E0B22" />
        </svg>
      </div>

      {/* Basis comparison */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          width: "100%",
        }}
      >
        {/* Original basis */}
        <div
          style={{
            flex: 1,
            opacity: origOpacity,
            transform: `translateX(${origX}px)`,
            background: "rgba(239, 68, 68, 0.08)",
            border: "2px solid #EF444455",
            borderRadius: 16,
            padding: "24px 20px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700,
              fontSize: 20,
              color: "#9CA3AF",
              letterSpacing: 1,
              marginBottom: 10,
            }}
          >
            {data.originalLabel}
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 900,
              fontSize: 42,
              color: "#EF4444",
              lineHeight: 1,
            }}
          >
            {formatMoney(data.originalBasis)}
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 18,
              color: "#9CA3AF",
              marginTop: 8,
            }}
          >
            Purchase price
          </div>
        </div>

        {/* Arrow */}
        <div
          style={{
            opacity: arrowOpacity,
            transform: `scale(${arrowScale})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span style={{ fontSize: 20, color: "#F59E0B" }}>STEPPED</span>
          <div
            style={{
              fontSize: 48,
              color: "#F59E0B",
              lineHeight: 1,
            }}
          >
            →
          </div>
          <span style={{ fontSize: 20, color: "#F59E0B" }}>UP</span>
        </div>

        {/* New basis */}
        <div
          style={{
            flex: 1,
            opacity: newOpacity,
            transform: `translateX(${newX}px)`,
            background: `${data.accentColor}11`,
            border: `2px solid ${data.accentColor}`,
            borderRadius: 16,
            padding: "24px 20px",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Gold sweep highlight */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: `${sweepProgress * 150 - 50}%`,
              width: "50%",
              height: "100%",
              background:
                "linear-gradient(90deg, transparent, rgba(245,158,11,0.15), transparent)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700,
              fontSize: 20,
              color: data.accentColor,
              letterSpacing: 1,
              marginBottom: 10,
            }}
          >
            {data.newLabel}
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 900,
              fontSize: 42,
              color: data.accentColor,
              lineHeight: 1,
            }}
          >
            {formatMoney(displayNewBasis)}
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 18,
              color: "#9CA3AF",
              marginTop: 8,
            }}
          >
            Value at death
          </div>
        </div>
      </div>
    </div>
  );
};
