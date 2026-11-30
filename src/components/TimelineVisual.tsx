import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Interactive,
} from "remotion";

/**
 * TimelineVisual
 *
 * Shows a financial calendar timeline with:
 * - Statement closing date (emerald highlight)
 * - Payment due date (gold)
 * - A data line from issuer to credit bureau
 * - Animated balance snapshot card
 */

export interface TimelineData {
  statementClosingDay: number;
  paymentDueDay: number;
  month: string;
  reportedBalance: string;
  accentColor?: string;
  mode?: "closing" | "comparison";
}

interface TimelineVisualProps {
  data: TimelineData;
  entryFrame: number;
}

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export const TimelineVisual: React.FC<TimelineVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = data.accentColor ?? "#10B981";
  const local = Math.max(0, frame - entryFrame);

  const containerOpacity = interpolate(local, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const containerScale = interpolate(local, [0, 22], [0.88, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  // Data line travels right at 1.5s
  const lineDelay = Math.round(fps * 1.2);
  const lineLocal = Math.max(0, local - lineDelay);
  const lineWidth = interpolate(lineLocal, [0, 20], [0, 580], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Balance card pops in after line
  const balanceDelay = Math.round(fps * 2);
  const balanceLocal = Math.max(0, local - balanceDelay);
  const balanceOpacity = interpolate(balanceLocal, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const balanceScale = interpolate(balanceLocal, [0, 15], [0.6, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  // Calendar cell highlight pulse
  const pulseSin = Math.sin((frame / (fps * 1.5)) * Math.PI * 2);
  const pulseGlow = interpolate(pulseSin, [-1, 1], [0.5, 1]);

  // Generate a simple 5x7 calendar grid for the month
  const totalDays = 31;
  const startOffset = 2; // month starts on Wednesday
  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

  const CAL_W = 880;
  const CELL_W = CAL_W / 7;
  const CELL_H = 76;

  // Stagger row entry
  const rowEntryDelay = (rowIdx: number) => Math.round(rowIdx * 5);

  return (
    <Interactive.Div
      name="Timeline Visual"
      style={{
        opacity: containerOpacity,
        scale: containerScale,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        width: "100%",
      }}
    >
      {/* Calendar card */}
      <div
        style={{
          background: "rgba(17,24,39,0.85)",
          border: "1.5px solid rgba(255,255,255,0.08)",
          borderRadius: 24,
          padding: "28px 24px",
          width: CAL_W,
          boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: accent,
                boxShadow: `0 0 10px ${accent}`,
              }}
            />
            <span
              style={{
                fontSize: 26,
                fontWeight: 700,
                fontFamily: "'Inter', Arial, sans-serif",
                color: "#F9FAFB",
                letterSpacing: "0.04em",
              }}
            >
              {data.month}
            </span>
          </div>
          <span
            style={{
              fontSize: 20,
              color: "#6B7280",
              fontFamily: "'Inter', Arial, sans-serif",
            }}
          >
            Statement Period
          </span>
        </div>

        {/* Day headers */}
        <div style={{ display: "flex", marginBottom: 6 }}>
          {DAYS.map((d) => (
            <div
              key={d}
              style={{
                width: CELL_W,
                textAlign: "center",
                fontSize: 18,
                fontWeight: 600,
                color: "#6B7280",
                fontFamily: "'Inter', Arial, sans-serif",
                letterSpacing: "0.06em",
              }}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Grid */}
        {rows.map((row, ri) => {
          const rDelay = rowEntryDelay(ri);
          const rLocal = Math.max(0, local - rDelay);
          const rOpacity = interpolate(rLocal, [0, 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div key={ri} style={{ display: "flex", opacity: rOpacity }}>
              {row.map((day, ci) => {
                const isClosing = day === data.statementClosingDay;
                const isDue = day === data.paymentDueDay;
                const isSpecial = isClosing || isDue;
                return (
                  <div
                    key={ci}
                    style={{
                      width: CELL_W,
                      height: CELL_H,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                      borderRadius: 10,
                      margin: 2,
                      background: isClosing
                        ? `${accent}${Math.round(pulseGlow * 0.25 * 255).toString(16).padStart(2,"0")}`
                        : isDue
                          ? "rgba(245,158,11,0.15)"
                          : "transparent",
                      border: isClosing
                        ? `1.5px solid ${accent}`
                        : isDue
                          ? "1.5px solid #F59E0B"
                          : "none",
                      boxShadow: isClosing
                        ? `0 0 ${16 * pulseGlow}px ${accent}44`
                        : "none",
                    }}
                  >
                    {day !== null && (
                      <>
                        <span
                          style={{
                            fontSize: isSpecial ? 26 : 22,
                            fontWeight: isSpecial ? 800 : 400,
                            color: isClosing
                              ? accent
                              : isDue
                                ? "#F59E0B"
                                : "#6B7280",
                            fontFamily: "'Inter', Arial, sans-serif",
                            lineHeight: 1,
                          }}
                        >
                          {day}
                        </span>
                        {isClosing && (
                          <span
                            style={{
                              fontSize: 11,
                              color: accent,
                              fontFamily: "'Inter', Arial, sans-serif",
                              fontWeight: 700,
                              letterSpacing: "0.04em",
                              marginTop: 2,
                            }}
                          >
                            CLOSE
                          </span>
                        )}
                        {isDue && (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#F59E0B",
                              fontFamily: "'Inter', Arial, sans-serif",
                              fontWeight: 700,
                              letterSpacing: "0.04em",
                              marginTop: 2,
                            }}
                          >
                            DUE
                          </span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Timeline: Issuer → Bureau */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 0,
          width: CAL_W,
          position: "relative",
        }}
      >
        {/* Issuer label */}
        <div
          style={{
            background: "rgba(17,24,39,0.9)",
            border: `1.5px solid ${accent}66`,
            borderRadius: 12,
            padding: "10px 20px",
            fontSize: 20,
            fontWeight: 700,
            color: accent,
            fontFamily: "'Inter', Arial, sans-serif",
            whiteSpace: "nowrap",
          }}
        >
          🏦 CARD ISSUER
        </div>

        {/* Animated data line */}
        <div
          style={{
            flex: 1,
            height: 2,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: lineWidth,
              height: 2,
              background: `linear-gradient(90deg, ${accent}, ${accent}44)`,
              boxShadow: `0 0 8px ${accent}`,
            }}
          />
          {/* Moving dot on line */}
          {lineWidth > 20 && lineWidth < 560 && (
            <div
              style={{
                position: "absolute",
                left: lineWidth - 8,
                top: -5,
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: accent,
                boxShadow: `0 0 12px ${accent}`,
              }}
            />
          )}
        </div>

        {/* Bureau label */}
        <div
          style={{
            opacity: balanceOpacity,
            scale: String(balanceScale),
            background: "rgba(17,24,39,0.9)",
            border: "1.5px solid #6B7280",
            borderRadius: 12,
            padding: "10px 20px",
            fontSize: 20,
            fontWeight: 700,
            color: "#9CA3AF",
            fontFamily: "'Inter', Arial, sans-serif",
            whiteSpace: "nowrap",
          }}
        >
          📊 BUREAU REPORT
        </div>
      </div>

      {/* Reported balance snapshot */}
      <div
        style={{
          opacity: balanceOpacity,
          scale: String(balanceScale),
          background: "rgba(17,24,39,0.9)",
          border: `1.5px solid ${accent}44`,
          borderRadius: 16,
          padding: "16px 36px",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <span
          style={{
            fontSize: 22,
            color: "#9CA3AF",
            fontFamily: "'Inter', Arial, sans-serif",
          }}
        >
          Reported Balance:
        </span>
        <span
          style={{
            fontSize: 32,
            fontWeight: 900,
            color: accent,
            fontFamily: "'Inter', Arial, sans-serif",
            letterSpacing: "-1px",
          }}
        >
          {data.reportedBalance}
        </span>
      </div>
    </Interactive.Div>
  );
};
