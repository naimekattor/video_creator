import {
  AbsoluteFill,
  Audio,
  Composition,
  Sequence,
  interpolate,
  Easing,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { KineticCaption } from "./components/KineticCaption";
import { AnimatedNumberVisual } from "./components/AnimatedNumberVisual";
import { BarComparisonVisual } from "./components/BarComparisonVisual";
import { CalloutCardVisual } from "./components/CalloutCardVisual";
import shortData from "./data/shortData.json";

// ─── Types ──────────────────────────────────────────────────────────────────

type AnimatedNumberData = {
  label: string;
  startValue: number;
  endValue: number;
  prefix?: string;
  suffix?: string;
  accentColor: string;
  animateIn?: boolean;
};

type BarComparisonData = {
  bars: { label: string; value: number; color: string }[];
  prefix?: string;
  suffix?: string;
  accentColor: string;
  maxValue: number;
};

type CalloutCardData = {
  icon: string;
  badge: string;
  stat: string;
  subLabel: string;
  accentColor: string;
  description: string;
};

type Scene = {
  id: string;
  startSec: number;
  endSec: number;
  captionText: string;
  highlightColor: string;
  visualType: "animatedNumber" | "barComparison" | "calloutCard";
  visualData: AnimatedNumberData | BarComparisonData | CalloutCardData;
};

// ─── Scene Component ─────────────────────────────────────────────────────────

const SceneView: React.FC<{ scene: Scene }> = ({ scene }) => {
  // Visual enters at frame 10 (0.33s), caption enters at frame 0
  const visualEntryFrame = 10;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        // Safe zone: 250px top, 380px bottom
        paddingTop: 250,
        paddingBottom: 380,
      }}
    >
      {/* Visual — center of safe zone */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
        }}
      >
        {scene.visualType === "animatedNumber" && (
          <AnimatedNumberVisual
            data={scene.visualData as AnimatedNumberData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "barComparison" && (
          <BarComparisonVisual
            data={scene.visualData as BarComparisonData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "calloutCard" && (
          <CalloutCardVisual
            data={scene.visualData as CalloutCardData}
            entryFrame={visualEntryFrame}
          />
        )}
      </div>

      {/* Caption — bottom of safe zone */}
      <KineticCaption
        text={scene.captionText}
        highlightColor={scene.highlightColor}
        entryFrame={0}
      />
    </AbsoluteFill>
  );
};

// ─── Main Shorts Composition ──────────────────────────────────────────────────

const ShortsVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Subtle continuous camera scale — 1.0 → 1.04 over full duration
  const cameraScale = interpolate(
    frame,
    [0, durationInFrames],
    [1.0, 1.04],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0, 0.75, 1),
    },
  );

  const scenes = shortData.scenes as Scene[];

  return (
    <AbsoluteFill style={{ backgroundColor: "#09090B" }}>
      {/* Animated background — full frame */}
      <AnimatedBackground />

      {/* Camera scale wrapper */}
      <AbsoluteFill
        style={{
          scale: String(cameraScale),
        }}
      >
        {scenes.map((scene) => {
          const startFrame = Math.round(scene.startSec * fps);
          const durationFrames = Math.round((scene.endSec - scene.startSec) * fps);

          return (
            <Sequence
              key={scene.id}
              from={startFrame}
              durationInFrames={durationFrames}
              name={scene.id}
            >
              <SceneView scene={scene} />
            </Sequence>
          );
        })}
      </AbsoluteFill>

      {/* Voiceover audio */}
      <Audio src={staticFile(shortData.voiceover)} volume={1} />
    </AbsoluteFill>
  );
};

// ─── Root Composition Registration ───────────────────────────────────────────

export const ShortsComposition: React.FC = () => {
  const fps = 30;
  const totalDurationSec = shortData.totalDurationSec;

  return (
    <Composition
      id="SalaryBreakdownShort"
      component={ShortsVideo}
      durationInFrames={Math.round(totalDurationSec * fps)}
      fps={fps}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
  );
};
