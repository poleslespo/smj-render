import React from "react";
import { Composition } from "remotion";
import { BaseStills, BaseProbe, BaseProof } from "./Test";
import { CastStills, CastGroup, CastBlink, CastBlinkScene } from "./Cast";
import { Cast17Stills } from "./Cast17";
import { Cast17v3Stills } from "./Cast17v3";

export const TrackBRoot: React.FC = () => (
  <>
    <Composition id="BaseStills" component={BaseStills} durationInFrames={11} fps={30} width={720} height={1280} />
    <Composition id="BaseProbe" component={BaseProbe} durationInFrames={24} fps={30} width={720} height={1280} />
    <Composition id="BaseProof" component={BaseProof} durationInFrames={120} fps={30} width={720} height={1280} />
    <Composition id="CastStills" component={CastStills} durationInFrames={8} fps={30} width={720} height={1280} />
    <Composition id="Cast17Stills" component={Cast17Stills} durationInFrames={8} fps={30} width={720} height={1280} />
    <Composition id="Cast17v3Stills" component={Cast17v3Stills} durationInFrames={6} fps={30} width={720} height={1280} />
    <Composition id="CastGroup" component={CastGroup} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="CastBlink" component={CastBlink} durationInFrames={90} fps={30} width={720} height={1280} />
    <Composition id="CastBlinkScene" component={CastBlinkScene} durationInFrames={180} fps={30} width={720} height={1280} />
  </>
);
