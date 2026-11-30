import React from "react";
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
import type { CalloutCardData } from "./components/CalloutCardVisual";

// ─── New Video 3 components ───────────────────────────────────────────────────
import { StockPortfolioVisual } from "./components/StockPortfolioVisual";
import type { StockPortfolioData } from "./components/StockPortfolioVisual";
import { CollateralLoanVisual } from "./components/CollateralLoanVisual";
import type { CollateralLoanData } from "./components/CollateralLoanVisual";
import { LoanVsIncomeVisual } from "./components/LoanVsIncomeVisual";
import type { LoanVsIncomeData } from "./components/LoanVsIncomeVisual";
import { InheritanceVisual } from "./components/InheritanceVisual";
import type { InheritanceData } from "./components/InheritanceVisual";
import { BuyBorrowDieVisual } from "./components/BuyBorrowDieVisual";
import type { BuyBorrowDieData } from "./components/BuyBorrowDieVisual";

import shortData3 from "./data/shortData3.json";

// ─── Types ────────────────────────────────────────────────────────────────────

type Scene = {
  id: string;
  startSec: number;
  endSec: number;
  captionText: string;
  highlightColor: string;
  visualType:
    | "calloutCard"
    | "stockPortfolio"
    | "collateralLoan"
    | "loanVsIncome"
    | "inheritance"
    | "buyBorrowDie";
  visualData:
    | CalloutCardData
    | StockPortfolioData
    | CollateralLoanData
    | LoanVsIncomeData
    | InheritanceData
    | BuyBorrowDieData;
};

// ─── Scene Component ──────────────────────────────────────────────────────────

const SceneView3: React.FC<{ scene: Scene }> = ({ scene }) => {
  const visualEntryFrame = 10;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        // YouTube Shorts safe zones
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
        {scene.visualType === "calloutCard" && (
          <CalloutCardVisual
            data={scene.visualData as CalloutCardData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "stockPortfolio" && (
          <StockPortfolioVisual
            data={scene.visualData as StockPortfolioData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "collateralLoan" && (
          <CollateralLoanVisual
            data={scene.visualData as CollateralLoanData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "loanVsIncome" && (
          <LoanVsIncomeVisual
            data={scene.visualData as LoanVsIncomeData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "inheritance" && (
          <InheritanceVisual
            data={scene.visualData as InheritanceData}
            entryFrame={visualEntryFrame}
          />
        )}
        {scene.visualType === "buyBorrowDie" && (
          <BuyBorrowDieVisual
            data={scene.visualData as BuyBorrowDieData}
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

// ─── Main Video 3 Component ───────────────────────────────────────────────────

const BuyBorrowDieVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Subtle slow camera push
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

  const scenes = shortData3.scenes as Scene[];

  return (
    <AbsoluteFill style={{ backgroundColor: "#09090B" }}>
      {/* Animated dark background — reused from Video 1 & 2 */}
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
              <SceneView3 scene={scene} />
            </Sequence>
          );
        })}
      </AbsoluteFill>

      {/* Voiceover — video3 file only, Video 1 & 2 untouched */}
      <Audio src={staticFile(shortData3.voiceover)} volume={1} />
    </AbsoluteFill>
  );
};

// ─── Composition Registration ─────────────────────────────────────────────────

export const BuyBorrowDieComposition: React.FC = () => {
  const fps = shortData3.fps;
  const totalDurationSec = shortData3.totalDurationSec;

  return (
    <Composition
      id="BuyBorrowDieShort"
      component={BuyBorrowDieVideo}
      durationInFrames={Math.round(totalDurationSec * fps)}
      fps={fps}
      width={shortData3.width}
      height={shortData3.height}
      defaultProps={{}}
    />
  );
};
