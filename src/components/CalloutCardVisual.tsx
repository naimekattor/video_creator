import { useCurrentFrame, interpolate, Easing, Interactive } from "remotion";

export interface CalloutCardData {
  icon: string;
  badge: string;
  stat: string;
  subLabel: string;
  accentColor: string;
  description: string;
}

interface CalloutCardVisualProps {
  data: CalloutCardData;
  entryFrame: number;
}

export const CalloutCardVisual: React.FC<CalloutCardVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - entryFrame);

  const opacity = interpolate(localFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cardScale = interpolate(localFrame, [0, 22], [0.75, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  const translateY = interpolate(localFrame, [0, 22], ["60px", "0px"], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
  });

  // Icon pops in with a slight delay
  const iconScale = interpolate(localFrame, [8, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  // Stat slides up with a further delay
  const statOpacity = interpolate(localFrame, [12, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const statTranslateY = interpolate(localFrame, [12, 28], ["30px", "0px"], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
  });

  return (
    <Interactive.Div
      name="Callout Card"
      style={{
        opacity,
        scale: cardScale,
        translate: `0px ${translateY}`,
        // Glassmorphism card
        background: "rgba(17, 24, 39, 0.75)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: `1.5px solid ${data.accentColor}44`,
        borderRadius: 32,
        padding: "60px 70px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        boxShadow: `0 0 80px ${data.accentColor}22, 0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)`,
        width: 760,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top glow stripe */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "10%",
          width: "80%",
          height: 2,
          background: `linear-gradient(90deg, transparent, ${data.accentColor}, transparent)`,
          borderRadius: 1,
        }}
      />

      {/* Badge */}
      <Interactive.Div
        name="Badge"
        style={{
          fontSize: 24,
          fontWeight: 800,
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          color: data.accentColor,
          backgroundColor: `${data.accentColor}18`,
          border: `1px solid ${data.accentColor}44`,
          borderRadius: 100,
          padding: "8px 28px",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        {data.badge}
      </Interactive.Div>

      {/* Icon */}
      <div
        style={{
          scale: iconScale,
          fontSize: 96,
          lineHeight: 1,
        }}
      >
        {data.icon}
      </div>

      {/* Main stat */}
      <Interactive.Div
        name="Stat"
        style={{
          opacity: statOpacity,
          translate: `0px ${statTranslateY}`,
          fontSize: 120,
          fontWeight: 900,
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          color: data.accentColor,
          letterSpacing: "-4px",
          lineHeight: 1,
          textShadow: `0 0 60px ${data.accentColor}66`,
        }}
      >
        {data.stat}
      </Interactive.Div>

      {/* Sub-label */}
      <Interactive.Div
        name="Sub Label"
        style={{
          opacity: statOpacity,
          translate: `0px ${statTranslateY}`,
          fontSize: 34,
          fontWeight: 500,
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          color: "#9CA3AF",
          textAlign: "center",
        }}
      >
        {data.subLabel}
      </Interactive.Div>
    </Interactive.Div>
  );
};
