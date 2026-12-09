import React from "react";
import { Composition } from "remotion";
import { PlazaShort, PLAZA_FRAMES } from "./videos/plaza/Plaza";
import { LayangShort, LAYANG_FRAMES } from "./videos/layang/Layang";
import { LayangSheet } from "./videos/layang/Sheet";
import { BanaspatiSheet } from "./videos/banaspati/Sheet";
import { BanaspatiScenes } from "./videos/banaspati/Scenes";
import { BanaspatiEp, BanaspatiTestComp } from "./videos/banaspati/Episode";
import { BanaspatiEp2, BanaspatiEp2TestComp, TEST2_LEN } from "./videos/banaspati/Episode2";
import { BanaspatiRework } from "./videos/banaspati/Rework";
import { SusterScenes } from "./videos/suster-ngesot/Scenes";
import { KepalaScenes } from "./videos/kepala-buntung/Scenes";
import { LamporScenes } from "./videos/lampor/Scenes";
import { PasarScenes } from "./videos/pasar-setan/Scenes";
import { BusScenes } from "./videos/bus-hantu/Scenes";
import { AntuScenes } from "./videos/antu-banyu/Scenes";
import { PabrikScenes } from "./videos/pabrik-gula/Scenes";
import { KepalaEp11, EP11_FRAMES } from "./videos/kepala-buntung/Episode11";
import { LamporEp12, EP12_FRAMES } from "./videos/lampor/Episode12";
import { PasarEp13, EP13_FRAMES } from "./videos/pasar-setan/Episode13";
import { BusEp14, EP14_FRAMES } from "./videos/bus-hantu/Episode14";
import { AntuEp15, EP15_FRAMES } from "./videos/antu-banyu/Episode15";
import { PabrikEp16, EP16_FRAMES } from "./videos/pabrik-gula/Episode16";
import { PabrikEp16B, EP16B_FRAMES } from "./videos/pabrik-gula/Episode16B";
import { LawangEp17, EP17_FRAMES } from "./videos/lawang-sewu/Episode17";
import { LawangEp17v3, EP17V3_FRAMES } from "./videos/lawang-sewu/Episode17v3";
import { WargaStills, WargaMotion, WARGA_MOTION_FRAMES } from "./videos/organic-test/OrganicTest";
import { SusterEp10, SusterPreview, PREV_LEN } from "./videos/suster-ngesot/Episode";
import { TOTAL as EP10_FRAMES } from "./videos/suster-ngesot/timing10";
import { TOTAL as EP9_FRAMES, TEST_OFF, TEST_LEN } from "./videos/banaspati/timing9";

export const Root: React.FC = () => (
  <>
    <Composition id="PlazaShort" component={PlazaShort} durationInFrames={PLAZA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LayangShort" component={LayangShort} durationInFrames={LAYANG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LayangSheet" component={LayangSheet} durationInFrames={3} fps={30} width={1080} height={1920} />
    <Composition id="BanaspatiSheet" component={BanaspatiSheet} durationInFrames={8} fps={30} width={1080} height={1920} />
    <Composition id="BanaspatiScenes" component={BanaspatiScenes} durationInFrames={3} fps={30} width={1080} height={1920} />
    <Composition id="BanaspatiEp" component={BanaspatiEp} durationInFrames={EP9_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BanaspatiTest" component={BanaspatiTestComp} durationInFrames={TEST_LEN} fps={30} width={1080} height={1920} />
    <Composition id="BanaspatiRework" component={BanaspatiRework} durationInFrames={10} fps={30} width={1080} height={1920} />
    <Composition id="BanaspatiEp2" component={BanaspatiEp2} durationInFrames={EP9_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BanaspatiEp2Test" component={BanaspatiEp2TestComp} durationInFrames={TEST2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SusterScenes" component={SusterScenes} durationInFrames={8} fps={30} width={1080} height={1920} />
    <Composition id="SusterEp10" component={SusterEp10} durationInFrames={EP10_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SusterPreview" component={SusterPreview} durationInFrames={PREV_LEN} fps={30} width={1080} height={1920} />
    <Composition id="KepalaScenes" component={KepalaScenes} durationInFrames={5} fps={30} width={1080} height={1920} />
    <Composition id="LamporScenes" component={LamporScenes} durationInFrames={5} fps={30} width={1080} height={1920} />
    <Composition id="PasarScenes" component={PasarScenes} durationInFrames={5} fps={30} width={1080} height={1920} />
    <Composition id="BusScenes" component={BusScenes} durationInFrames={4} fps={30} width={1080} height={1920} />
    <Composition id="AntuScenes" component={AntuScenes} durationInFrames={4} fps={30} width={1080} height={1920} />
    <Composition id="PabrikScenes" component={PabrikScenes} durationInFrames={4} fps={30} width={1080} height={1920} />
    <Composition id="KepalaEp11" component={KepalaEp11} durationInFrames={EP11_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LamporEp12" component={LamporEp12} durationInFrames={EP12_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PasarEp13" component={PasarEp13} durationInFrames={EP13_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BusEp14" component={BusEp14} durationInFrames={EP14_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AntuEp15" component={AntuEp15} durationInFrames={EP15_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PabrikEp16" component={PabrikEp16} durationInFrames={EP16_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PabrikEp16B" component={PabrikEp16B} durationInFrames={EP16B_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LawangEp17" component={LawangEp17} durationInFrames={EP17_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LawangEp17v3" component={LawangEp17v3} durationInFrames={EP17V3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WargaStills" component={WargaStills} durationInFrames={5} fps={30} width={1080} height={1920} />
    <Composition id="WargaMotion" component={WargaMotion} durationInFrames={WARGA_MOTION_FRAMES} fps={30} width={720} height={1280} />
  </>
);
