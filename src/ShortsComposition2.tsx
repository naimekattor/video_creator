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

// ─── Shared existing components ───────────────────────────────────────────────
import { AnimatedBackground } from "./components/AnimatedBackground";
import { KineticCaption } from "./components/KineticCaption";
import { CalloutCardVisual } from "./components/CalloutCardVisual";

// ─── New Video 2 components ───────────────────────────────────────────────────
import { CreditCardVisual } from "./components/CreditCardVisual";
import type { CreditCardData } from "./components/CreditCardVisual";
import { TimelineVisual } from "./components/TimelineVisual";
import type { TimelineData } from "./components/TimelineVisual";
import { UtilizationVisual } from "./components/UtilizationVisual";
import type { UtilizationData } from "./components/UtilizationVisual";
import { PaymentUIVisual } from "./components/PaymentUIVisual";
import type { PaymentUIData } from "./components/PaymentUIVisual";

import shortData2 from "./data/shortData2.json";

// ─── Types ────────────────────────────────────────────────────────────────────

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
  visualType:
    | "creditCard"
    | "timeline"
    | "utilization"
    | "paymentUI"
    | "calloutCard";
  visualData:
    | CreditCardData
    | TimelineData
    | UtilizationData
    | PaymentUIData
    | CalloutCardData;
};

// ─── Scene Component ──────────────────────────────────────────────────────────

const SceneView2: React.FC<{ scene: Scene }> = ({ scene }) => {
  const visualEntryFrame = 10;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        // YouTube Shorts safe zones + horizontal padding to prevent edge clipping
        paddingTop: 240,
        paddingBottom: 400,
        paddingLeft: 40,
        paddingRight: 40,
        boxSizing: "border-box",
      }}
    >
      {/* Visual area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
        }}
      >
        {scene.visualType === "creditCard" && (
          <CreditCardVisual
            data={scene.visualData as CreditCardData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "timeline" && (
          <TimelineVisual
            data={scene.visualData as TimelineData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "utilization" && (
          <UtilizationVisual
            data={scene.visualData as UtilizationData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "paymentUI" && (
          <PaymentUIVisual
            data={scene.visualData as PaymentUIData}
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

      {/* Caption */}
      <KineticCaption
        text={scene.captionText}
        highlightColor={scene.highlightColor}
        entryFrame={0}
      />
    </AbsoluteFill>
  );
};

// ─── Main Video 2 Component ───────────────────────────────────────────────────

const CreditCardHackVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Subtle slow camera push — identical to Video 1 pattern
  const cameraScale = interpolate(
    frame,
    [0, durationInFrames],
    [1.0, 1.035],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0, 0.75, 1),
    },
  );

  const scenes = shortData2.scenes as Scene[];

  return (
    <AbsoluteFill style={{ backgroundColor: "#09090B" }}>
      {/* Animated dark background — reused from Video 1 */}
      <AnimatedBackground />

      {/* Camera scale wrapper */}
      <AbsoluteFill style={{ scale: String(cameraScale) }}>
        {scenes.map((scene) => {
          const startFrame = Math.round(scene.startSec * fps);
          const durationFrames = Math.round(
            (scene.endSec - scene.startSec) * fps,
          );

          return (
            <Sequence
              key={scene.id}
              from={startFrame}
              durationInFrames={durationFrames}
              name={scene.id}
            >
              <SceneView2 scene={scene} />
            </Sequence>
          );
        })}
      </AbsoluteFill>

      {/* Voiceover — video2 file, Video 1 file untouched */}
      <Audio src={staticFile(shortData2.voiceover)} volume={1} />
    </AbsoluteFill>
  );
};

// ─── Composition Registration ─────────────────────────────────────────────────

export const CreditCardHackComposition: React.FC = () => {
  const fps = shortData2.fps;
  const totalDurationSec = shortData2.totalDurationSec;

  return (
    <Composition
      id="CreditCardHackShort"
      component={CreditCardHackVideo}
      durationInFrames={Math.round(totalDurationSec * fps)}
      fps={fps}
      width={shortData2.width}
      height={shortData2.height}
      defaultProps={{}}
    />
  );
};
