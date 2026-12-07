// PabrikScenes — Ep.16 key-still proofs: the Ep.14/15 template
// post chain (ink -> lens pre -> lens main -> bloom -> NEUTRAL
// tone map -> grade; lens maxCoC 14) over the stills world. ONE
// mild shared grade serves all four stills — the per-time-of-day
// colour work lives in the FactoryWorld rigs (PAGI/SIANG/SORE/
// MALAM/TENGAH); per-rig grades arrive with the episode
// composition in Fase C.
// Frames: 0 = S1 halaman PAGI, 1 = S2 panel SORE,
// 2 = S3 JUMPSCARE L25 (TENGAH), 3 = S4 verifikasi PAGI.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../layang/ink";
import { LensBlur } from "../layang/lensblur";
import { GradeEffect, GradeParams } from "../layang/grade";
import { PabrikStillsWorld } from "./eworld16";
import { stillAt16 } from "./story16";

export const GRADE16: GradeParams = {
  ky: [0, 0.10, 0.27, 0.52, 0.79, 0.92, 1],
  sat: [1.05, 1.13, 1.11],
  tintS: [0.020, 0.002], tintM: [0.004, 0], tintH: [-0.008, 0.004],
  vig: [0.12, 0.38],
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.65, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new PabrikStillsWorld(), []);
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
  world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fpt.set(...world.focus);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = world.cInf;
  void stillAt16;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const PabrikScenes: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070c" }}>
    <ThreeCanvas width={1080} height={1920} dpr={dprOverride() ?? 0.75} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}
      camera={{ fov: 44, near: 0.2, far: 300 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
