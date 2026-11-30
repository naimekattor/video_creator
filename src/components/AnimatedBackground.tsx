import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

/**
 * AnimatedBackground
 * Deep charcoal base + moving radial glow + subtle grid lines.
 * The glow shifts position using a slow sinusoidal drift so the
 * frame is never fully static — no CSS animation, all frame-driven.
 */
export const AnimatedBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Slow glow drift — full period ~ 8 seconds (240 frames at 30fps)
  const glowX = interpolate(
    Math.sin((frame / 240) * Math.PI * 2),
    [-1, 1],
    [width * 0.25, width * 0.75],
  );
  const glowY = interpolate(
    Math.cos((frame / 320) * Math.PI * 2),
    [-1, 1],
    [height * 0.25, height * 0.65],
  );

  const glowOpacity = interpolate(
    Math.sin((frame / 180) * Math.PI * 2),
    [-1, 1],
    [0.18, 0.28],
  );

  // Grid line constants — purely decorative, so plain <div> is fine
  const gridCols = 8;
  const gridRows = 14;
  const colSize = width / gridCols;
  const rowSize = height / gridRows;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#09090B",
        overflow: "hidden",
      }}
    >
      {/* Subtle grid */}
      <svg
        style={{ position: "absolute", inset: 0, opacity: 0.07 }}
        width={width}
        height={height}
      >
        {Array.from({ length: gridCols - 1 }).map((_, i) => (
          <line
            key={`col-${i}`}
            x1={(i + 1) * colSize}
            y1={0}
            x2={(i + 1) * colSize}
            y2={height}
            stroke="#4B5563"
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: gridRows - 1 }).map((_, i) => (
          <line
            key={`row-${i}`}
            x1={0}
            y1={(i + 1) * rowSize}
            x2={width}
            y2={(i + 1) * rowSize}
            stroke="#4B5563"
            strokeWidth={1}
          />
        ))}
      </svg>

      {/* Moving radial glow */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(16,185,129,${glowOpacity}) 0%, rgba(16,185,129,0) 70%)`,
          left: glowX - 450,
          top: glowY - 450,
          pointerEvents: "none",
        }}
      />

      {/* Secondary amber accent glow (top-right) */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(245,158,11,0.12) 0%, rgba(245,158,11,0) 70%)`,
          right: -100,
          top: 200,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
