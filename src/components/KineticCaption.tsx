import { useCurrentFrame, interpolate, Easing, Interactive } from "remotion";

/**
 * KineticCaption
 *
 * Renders a caption string where text surrounded by **double asterisks**
 * is highlighted in the scene's accentColor.
 * Fades + slides up on mount.
 */

interface KineticCaptionProps {
  text: string;
  highlightColor: string;
  /** Frame at which this caption appears (relative to composition start) */
  entryFrame: number;
}

function parseCaption(
  text: string,
  highlightColor: string,
): React.ReactNode[] {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      // odd indices are inside **...**
      return (
        <span
          key={i}
          style={{
            color: highlightColor,
            fontWeight: 900,
          }}
        >
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export const KineticCaption: React.FC<KineticCaptionProps> = ({
  text,
  highlightColor,
  entryFrame,
}) => {
  const frame = useCurrentFrame();

  const localFrame = Math.max(0, frame - entryFrame);

  const opacity = interpolate(localFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const translateY = interpolate(localFrame, [0, 20], ["40px", "0px"], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
  });

  return (
    <Interactive.Div
      name="Kinetic Caption"
      style={{
        opacity,
        translate: `0px ${translateY}`,
        // Safe zone: 380px from bottom, 250px from top — handled by parent
        fontSize: 72,
        fontWeight: 700,
        fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
        color: "#F9FAFB",
        lineHeight: 1.25,
        textAlign: "center",
        letterSpacing: "-0.5px",
        textShadow: "0 4px 24px rgba(0,0,0,0.6)",
        padding: "0 60px",
      }}
    >
      {parseCaption(text, highlightColor)}
    </Interactive.Div>
  );
};
