import { useCurrentFrame, useVideoConfig, interpolate, Easing, Interactive } from "remotion";

export interface BarData {
  label: string;
  value: number;
  color: string;
}

export interface BarComparisonData {
  bars: BarData[];
  prefix?: string;
  suffix?: string;
  accentColor: string;
  maxValue: number;
}

interface BarComparisonVisualProps {
  data: BarComparisonData;
  entryFrame: number;
}

const MAX_BAR_HEIGHT = 420;

export const BarComparisonVisual: React.FC<BarComparisonVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - entryFrame);

  const containerOpacity = interpolate(localFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const containerScale = interpolate(localFrame, [0, 20], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  const barAnimDuration = 1.5 * fps;

  return (
    <Interactive.Div
      name="Bar Comparison Visual"
      style={{
        opacity: containerOpacity,
        scale: containerScale,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 24,
        width: "100%",
      }}
    >
      {/* Chart area */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 48,
          height: MAX_BAR_HEIGHT + 60,
          width: "100%",
          paddingBottom: 0,
        }}
      >
        {data.bars.map((bar, i) => {
          const targetHeight =
            data.maxValue > 0
              ? (bar.value / data.maxValue) * MAX_BAR_HEIGHT
              : 0;

          // Stagger bar entrance by 6 frames each
          const barDelay = i * 6;
          const barLocalFrame = Math.max(0, localFrame - barDelay);

          const barHeight = interpolate(
            barLocalFrame,
            [0, barAnimDuration],
            [0, targetHeight === 0 ? 8 : targetHeight],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 200 }),
            },
          );

          const valueOpacity = interpolate(barLocalFrame, [15, 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const displayValue =
            bar.value === 0
              ? "FREE"
              : `${data.prefix ?? ""}${bar.value.toLocaleString("en-US")}${data.suffix ?? ""}`;

          return (
            <div
              key={bar.label}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                width: 160,
              }}
            >
              {/* Value label above bar */}
              <div
                style={{
                  opacity: valueOpacity,
                  fontSize: 32,
                  fontWeight: 800,
                  fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
                  color: bar.color,
                  letterSpacing: "-1px",
                  textShadow: `0 0 20px ${bar.color}66`,
                }}
              >
                {displayValue}
              </div>

              {/* Bar */}
              <div
                style={{
                  width: 110,
                  height: barHeight,
                  borderRadius: "12px 12px 4px 4px",
                  backgroundColor: bar.color,
                  boxShadow: `0 0 40px ${bar.color}44, inset 0 1px 0 rgba(255,255,255,0.15)`,
                  background: `linear-gradient(180deg, ${bar.color} 0%, ${bar.color}BB 100%)`,
                  transition: "none",
                }}
              />

              {/* Bar label */}
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 600,
                  fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
                  color: "#9CA3AF",
                  textAlign: "center",
                  lineHeight: 1.3,
                  letterSpacing: "-0.3px",
                }}
              >
                {bar.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Baseline rule */}
      <div
        style={{
          width: "80%",
          height: 2,
          backgroundColor: "#374151",
          borderRadius: 1,
        }}
      />
    </Interactive.Div>
  );
};
