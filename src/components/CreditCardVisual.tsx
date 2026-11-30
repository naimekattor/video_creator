import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Interactive,
} from "remotion";

/**
 * CreditCardVisual
 *
 * A premium SVG-drawn black credit card with:
 * - Metallic texture stripes
 * - EMV chip
 * - Contactless symbol
 * - Emerald rim lighting that sweeps across on entry
 * - Smooth rotation + float animation
 * - No real bank logos or card numbers
 */

export interface CreditCardData {
  animation: "rotateIn" | "rotateOut" | "float";
  accentColor?: string;
  showGlow?: boolean;
}

interface CreditCardVisualProps {
  data: CreditCardData;
  entryFrame: number;
}

export const CreditCardVisual: React.FC<CreditCardVisualProps> = ({
  data,
  entryFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = data.accentColor ?? "#10B981";
  const local = Math.max(0, frame - entryFrame);

  // --- Entry animations ---
  const cardOpacity = interpolate(local, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cardScale = interpolate(local, [0, 25], [0.6, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
    output: "perceptual-scale",
  });

  const cardTranslateY = interpolate(local, [0, 25], ["80px", "0px"], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 200 }),
  });

  // Continuous gentle float
  const floatY = interpolate(
    Math.sin((frame / (fps * 2.5)) * Math.PI * 2),
    [-1, 1],
    [-12, 12],
  );

  // Continuous gentle rotation
  const rotX = interpolate(
    Math.sin((frame / (fps * 4)) * Math.PI * 2),
    [-1, 1],
    [-6, 6],
  );
  const rotY = interpolate(
    Math.cos((frame / (fps * 3.5)) * Math.PI * 2),
    [-1, 1],
    [-10, 10],
  );

  // Green light sweep across card edge (0.5s after entry)
  const sweepDelay = 15;
  const sweepLocal = Math.max(0, local - sweepDelay);
  const sweepProgress = interpolate(sweepLocal, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const sweepX = sweepProgress * 760;
  const sweepOpacity = interpolate(sweepLocal, [0, 5, 15, 20], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Glow pulse
  const glowOpacity = interpolate(
    Math.sin((frame / (fps * 2)) * Math.PI * 2),
    [-1, 1],
    [0.3, 0.6],
  );

  const CARD_W = 760;
  const CARD_H = 480;

  return (
    <Interactive.Div
      name="Credit Card Visual"
      style={{
        opacity: cardOpacity,
        scale: cardScale,
        translate: `0px calc(${cardTranslateY} + ${floatY}px)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* Outer glow */}
      {data.showGlow !== false && (
        <div
          style={{
            position: "absolute",
            width: CARD_W + 120,
            height: CARD_H + 120,
            borderRadius: 56,
            background: `radial-gradient(ellipse, ${accent}${Math.round(glowOpacity * 255).toString(16).padStart(2, "0")} 0%, transparent 70%)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Card body */}
      <svg
        width={CARD_W}
        height={CARD_H}
        viewBox={`0 0 ${CARD_W} ${CARD_H}`}
        style={{
          borderRadius: 32,
          filter: `drop-shadow(0 32px 80px rgba(0,0,0,0.8)) drop-shadow(0 0 2px ${accent}88)`,
          transform: `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
        }}
      >
        <defs>
          {/* Card gradient */}
          <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1a1a1a" />
            <stop offset="50%" stopColor="#0d0d0d" />
            <stop offset="100%" stopColor="#111111" />
          </linearGradient>

          {/* Metallic stripe texture */}
          <linearGradient id="stripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2a2a2a" stopOpacity="0" />
            <stop offset="40%" stopColor="#3a3a3a" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#2a2a2a" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#1a1a1a" stopOpacity="0" />
          </linearGradient>

          {/* Green rim gradient */}
          <linearGradient id="rimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.3" />
          </linearGradient>

          <clipPath id="cardClip">
            <rect width={CARD_W} height={CARD_H} rx={32} />
          </clipPath>
        </defs>

        {/* Background */}
        <rect width={CARD_W} height={CARD_H} rx={32} fill="url(#cardGrad)" />

        {/* Diagonal metallic stripes */}
        <g clipPath="url(#cardClip)" opacity={0.5}>
          {Array.from({ length: 18 }).map((_, i) => (
            <line
              key={i}
              x1={-100 + i * 55}
              y1={0}
              x2={i * 55 + 100}
              y2={CARD_H}
              stroke="#444"
              strokeWidth={18}
              opacity={0.25}
            />
          ))}
        </g>

        {/* Shimmer overlay */}
        <rect
          width={CARD_W}
          height={CARD_H}
          rx={32}
          fill="url(#stripeGrad)"
          opacity={0.4}
        />

        {/* Top rim highlight */}
        <rect
          x={0}
          y={0}
          width={CARD_W}
          height={2}
          rx={1}
          fill="rgba(255,255,255,0.12)"
        />

        {/* Emerald left rim */}
        <rect x={0} y={0} width={4} height={CARD_H} fill="url(#rimGrad)" />

        {/* EMV Chip */}
        <g transform="translate(52, 160)">
          <rect width={58} height={44} rx={6} fill="#B8860B" opacity={0.9} />
          <rect x={4} y={4} width={50} height={36} rx={4} fill="#D4A017" opacity={0.7} />
          <line x1={0} y1={14} x2={58} y2={14} stroke="#8B6914" strokeWidth={1} opacity={0.6} />
          <line x1={0} y1={30} x2={58} y2={30} stroke="#8B6914" strokeWidth={1} opacity={0.6} />
          <line x1={20} y1={0} x2={20} y2={44} stroke="#8B6914" strokeWidth={1} opacity={0.6} />
          <line x1={38} y1={0} x2={38} y2={44} stroke="#8B6914" strokeWidth={1} opacity={0.6} />
        </g>

        {/* Contactless symbol */}
        <g transform="translate(640, 48)">
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M ${10 - i * 10} ${28 - i * 8} A ${15 + i * 10} ${20 + i * 8} 0 0 1 ${70 + i * 10} ${28 - i * 8}`}
              fill="none"
              stroke="#6B7280"
              strokeWidth={3.5}
              strokeLinecap="round"
              opacity={0.7 - i * 0.15}
            />
          ))}
        </g>

        {/* Card number dots */}
        <g transform="translate(52, 280)">
          {[0, 1, 2].map((group) => (
            <g key={group} transform={`translate(${group * 160}, 0)`}>
              {[0, 1, 2, 3].map((dot) => (
                <circle
                  key={dot}
                  cx={dot * 24}
                  cy={0}
                  r={5}
                  fill="#6B7280"
                  opacity={0.6}
                />
              ))}
            </g>
          ))}
          {/* Last 4 digits */}
          <text
            x={480}
            y={8}
            fill="#9CA3AF"
            fontSize={28}
            fontFamily="monospace"
            fontWeight="600"
            letterSpacing={3}
          >
            •••• 0000
          </text>
        </g>

        {/* Card name */}
        <text
          x={52}
          y={CARD_H - 72}
          fill="#9CA3AF"
          fontSize={22}
          fontFamily="'Inter', Arial, sans-serif"
          fontWeight={500}
          letterSpacing={2}
        >
          PREMIUM MEMBER
        </text>

        {/* Expiry */}
        <text
          x={52}
          y={CARD_H - 44}
          fill="#6B7280"
          fontSize={18}
          fontFamily="monospace"
          letterSpacing={2}
        >
          VALID 12/28
        </text>

        {/* Two-circle logo (generic) */}
        <g transform={`translate(${CARD_W - 120}, ${CARD_H - 68})`}>
          <circle cx={0} cy={16} r={22} fill="#6B7280" opacity={0.5} />
          <circle cx={28} cy={16} r={22} fill="#9CA3AF" opacity={0.4} />
        </g>

        {/* Light sweep effect */}
        <rect
          x={sweepX - 60}
          y={0}
          width={120}
          height={CARD_H}
          fill="rgba(255,255,255,0.08)"
          opacity={sweepOpacity}
          clipPath="url(#cardClip)"
        />

        {/* Vignette overlay */}
        <rect
          width={CARD_W}
          height={CARD_H}
          rx={32}
          fill="rgba(0,0,0,0.15)"
          style={{ mixBlendMode: "multiply" }}
        />
      </svg>
    </Interactive.Div>
  );
};
