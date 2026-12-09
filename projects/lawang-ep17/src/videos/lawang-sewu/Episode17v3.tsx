// LawangEp17v3 — Ep.17 full episode: LawangWorld sets + story17
// planner + the Track B GLB cast (dimas/harso/noni + two
// planner + the Track B GLB cast (dimas/harso/noni + two
// bloom -> NEUTRAL tone map -> grade). GLB loading follows the
// proven Ep.16B pattern: loader in the OUTER Remotion tree, the
// delayRender handle released from an effect AFTER the rig state
// commits + a 1200 ms settle beat.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../layang/ink";
import { LensBlur } from "../layang/lensblur";
import { GradeEffect } from "../layang/grade";
import { LawangEpisodeWorldV3, type Ep17v3Rigs } from "./eworld17v3";
import { loadRig } from "../../track-b-test/Character";
import { dofAt17v3 } from "./story17v3";
import { TOTAL } from "./timing17v3";
import { GRADE16 } from "../pabrik-gula/Scenes";

export { TOTAL as EP17V3_FRAMES };

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.65, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ rigs: Ep17v3Rigs }> = ({ rigs }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new LawangEpisodeWorldV3(rigs), [rigs]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 14, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADE16, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const d = dofAt17v3(f);
  world.focus = d.focus; world.cInf = d.cInf;
  world.update(f, cam, scene);
  noInkFallback(world.root);
  world.root.traverse((o) => {
    if ((o as THREE.Light).isLight && !(o.layers.mask & (1 << 3))) o.layers.enable(3);
  });
  cam.getWorldDirection(fwd);
  fpt.set(...world.focus);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = world.cInf;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

export const LawangEp17v3: React.FC = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("ep17v3-glb-load"));
  const [rigs, setRigs] = useState<Ep17v3Rigs | null>(null);
  useState(() => {
    Promise.all([
      loadRig(staticFile("trackb/cast-dimas.glb")),
      loadRig(staticFile("trackb/cast-harso.glb")),
      loadRig(staticFile("trackb/cast-noni.glb")),
      loadRig(staticFile("trackb/cast-turisa.glb")),
      loadRig(staticFile("trackb/cast-turisb.glb")),
    ]).then(([dimas, harso, noni, turisa, turisb]) =>
      setRigs({ dimas, harso, noni, turisa, turisb }))
      .catch((e) => cancelRender(e));
  });
  useEffect(() => {
    if (!rigs) return;
    const t = setTimeout(() => continueRender(handle), 1200);
    return () => clearTimeout(t);
  }, [rigs, handle, continueRender]);
  if (!rigs) return <AbsoluteFill style={{ background: "#05070c" }} />;
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <ThreeCanvas width={1080} height={1920} dpr={dprOverride() ?? 0.75} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}
        camera={{ fov: 44, near: 0.2, far: 300 }}>
        <Inner rigs={rigs} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
