import { useCurrentFrame, useVideoConfig, interpolate, Easing, Interactive } from "remotion";

export interface AnimatedNumberData {
  label: string;
  startValue: number;
  endValue: number;
  prefix?: string;
  suffix?: string;
  accentColor: string;
  animateIn?: boolean;
}

interface AnimatedNumberVisualProps {
  data: AnimatedNumberData;
  entryFrame: number;
}

function formatNumber(value: number, prefix = "", suffix = ""): string {
  const formatted = Math.round(value).toLocaleString("en-US");
  return `${prefix}${formatted}${suffix}`;
}

export const AnimatedNumberVisual: React.FC<AnimatedNumberVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - entryFrame);

  // Container entrance
  const containerOpacity = interpolate(localFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const containerScale = interpolate(localFrame, [0, 20], [0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  // Number count-up/down over 1.5 seconds
  const countDuration = 1.5 * fps;
  const rawValue = interpolate(
    localFrame,
    [0, countDuration],
    [data.startValue, data.endValue],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    },
  );

  const displayText = formatNumber(rawValue, data.prefix ?? "", data.suffix ?? "");
  const isDecreasing = data.endValue < data.startValue;

  return (
    <Interactive.Div
      name="Animated Number Visual"
      style={{
        opacity: containerOpacity,
        scale: containerScale,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
      }}
    >
      {/* Label */}
      <Interactive.Div
        name="Number Label"
        style={{
          fontSize: 36,
          fontWeight: 600,
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          color: "#9CA3AF",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        {data.label}
      </Interactive.Div>

      {/* Main number */}
      <Interactive.Div
        name="Number Value"
        style={{
          fontSize: 148,
          fontWeight: 900,
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          color: data.accentColor,
          lineHeight: 1,
          letterSpacing: "-4px",
          textShadow: `0 0 80px ${data.accentColor}55`,
        }}
      >
        {displayText}
      </Interactive.Div>

      {/* Direction indicator */}
      <Interactive.Div
        name="Direction Badge"
        style={{
          fontSize: 28,
          fontWeight: 700,
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          color: isDecreasing ? "#EF4444" : data.accentColor,
          backgroundColor: isDecreasing
            ? "rgba(239,68,68,0.15)"
            : `${data.accentColor}22`,
          border: `1.5px solid ${isDecreasing ? "rgba(239,68,68,0.3)" : `${data.accentColor}44`}`,
          borderRadius: 100,
          padding: "10px 32px",
          letterSpacing: "0.04em",
        }}
      >
        {isDecreasing ? "▼ Decreasing" : "▲ Growing"}
      </Interactive.Div>

      {/* Underline accent bar */}
      <div
        style={{
          width: interpolate(localFrame, [0, countDuration], [0, 320], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          height: 4,
          borderRadius: 2,
          backgroundColor: data.accentColor,
          boxShadow: `0 0 20px ${data.accentColor}88`,
        }}
      />
    </Interactive.Div>
  );
};
