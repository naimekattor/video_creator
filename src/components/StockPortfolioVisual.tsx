import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";

export interface StockPortfolioRow {
  label: string;
  value: number;
  pct: string;
  accentColor: string;
}

export interface StockPortfolioData {
  portfolioTotal: number;
  rows: StockPortfolioRow[];
  accentColor: string;
}

interface StockPortfolioVisualProps {
  data: StockPortfolioData;
  entryFrame: number;
}

const formatMoney = (val: number): string => {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
  return `$${val.toFixed(0)}`;
};

const formatMoneyFull = (val: number): string => {
  return `$${val.toLocaleString("en-US")}`;
};

export const StockPortfolioVisual: React.FC<StockPortfolioVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - entryFrame;

  const containerSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 100, mass: 0.8 },
  });
  const containerY = interpolate(containerSpring, [0, 1], [60, 0]);
  const containerOpacity = interpolate(containerSpring, [0, 1], [0, 1]);

  // Chart line drawn left to right
  const chartProgress = interpolate(localFrame, [15, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Portfolio total count-up
  const totalProgress = interpolate(localFrame, [10, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const displayTotal = data.portfolioTotal * totalProgress;

  // Row entry springs
  const rowSprings = data.rows.map((_, i) =>
    spring({
      frame: localFrame - i * 12,
      fps,
      config: { damping: 200, stiffness: 90, mass: 0.7 },
    })
  );

  // Build chart path (simplified upward trend with candlestick feel)
  const chartW = 820;
  const chartH = 120;
  const points = [
    [0, 110],
    [82, 95],
    [164, 100],
    [246, 70],
    [328, 75],
    [410, 50],
    [492, 55],
    [574, 30],
    [656, 20],
    [738, 10],
    [820, 8],
  ] as [number, number][];

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`)
    .join(" ");

  // Clip path to simulate drawing animation
  const clipWidth = chartW * chartProgress;

  return (
    <div
      style={{
        opacity: containerOpacity,
        transform: `translateY(${containerY}px)`,
        width: 940,
        maxWidth: "90vw",
        margin: "0 auto",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: 26,
            color: "#9CA3AF",
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          Portfolio Value
        </span>
        <span
          style={{
            background: `${data.accentColor}22`,
            border: `1.5px solid ${data.accentColor}`,
            borderRadius: 8,
            padding: "6px 16px",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 700,
            fontSize: 24,
            color: data.accentColor,
          }}
        >
          ▲ +26.4%
        </span>
      </div>

      {/* Total */}
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 900,
          fontSize: 72,
          color: "#F59E0B",
          letterSpacing: -2,
          lineHeight: 1,
          marginBottom: 20,
        }}
      >
        {formatMoneyFull(displayTotal)}
      </div>

      {/* Chart */}
      <div
        style={{
          background: "rgba(16, 185, 129, 0.05)",
          border: "1px solid rgba(16, 185, 129, 0.2)",
          borderRadius: 16,
          padding: "16px 20px",
          marginBottom: 20,
          overflow: "hidden",
        }}
      >
        <svg width={chartW} height={chartH} style={{ display: "block", maxWidth: "100%" }}>
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
            </linearGradient>
            <clipPath id="chartClip">
              <rect x={0} y={0} width={clipWidth} height={chartH} />
            </clipPath>
          </defs>
          {/* Fill area */}
          <path
            d={`${pathD} L 820 120 L 0 120 Z`}
            fill="url(#chartGrad)"
            clipPath="url(#chartClip)"
          />
          {/* Line */}
          <path
            d={pathD}
            fill="none"
            stroke="#10B981"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            clipPath="url(#chartClip)"
          />
          {/* Dot at leading edge */}
          {chartProgress > 0.05 && (
            <circle
              cx={points[Math.min(10, Math.floor(chartProgress * 10))][0]}
              cy={points[Math.min(10, Math.floor(chartProgress * 10))][1]}
              r={6}
              fill="#10B981"
              opacity={0.9}
            />
          )}
        </svg>
      </div>

      {/* Rows */}
      {data.rows.map((row, i) => {
        const rowY = interpolate(rowSprings[i], [0, 1], [30, 0]);
        const rowOp = interpolate(rowSprings[i], [0, 1], [0, 1]);
        const rowVal = row.value * Math.min(rowSprings[i], 1);
        return (
          <div
            key={row.label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 12,
              padding: "18px 24px",
              marginBottom: 10,
              opacity: rowOp,
              transform: `translateY(${rowY}px)`,
            }}
          >
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                fontSize: 28,
                color: "#F9FAFB",
              }}
            >
              {row.label}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 700,
                  fontSize: 28,
                  color: "#F9FAFB",
                }}
              >
                {formatMoney(rowVal)}
              </span>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 700,
                  fontSize: 24,
                  color: row.accentColor,
                  minWidth: 90,
                  textAlign: "right",
                }}
              >
                {row.pct}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
