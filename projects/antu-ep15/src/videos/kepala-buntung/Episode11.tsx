// KepalaEp11 — Ep.11 full episode. The Ep.10 Episode.tsx template post
// chain (ink -> lens pre -> lens main -> bloom -> NEUTRAL tone map ->
// grade; lens maxCoC 14) over the Ep.11 episode world. Grades are the
// Ep.10 v3 values copied locally (night keeps colours at real saturation,
// morning is bright AND colourful). All three actors are procedural 3D
// in-scene — no GLB, no delayRender. Narration timing lives only in
// timing11.ts, so retakes swap files without touching scene code.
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
import { KepalaEpisodeWorld } from "./eworld11";
import { dofAt11, stageAt11 } from "./story11";
import { TOTAL } from "./timing11";

export { TOTAL as EP11_FRAMES };

export const GRADE_NIGHT11_EP: GradeParams = {
  ky: [0, 0.11, 0.28, 0.53, 0.80, 0.93, 1],
  sat: [1.06, 1.16, 1.14],
  tintS: [0.028, 0.003], tintM: [0.006, 0], tintH: [-0.012, 0.005],
  vig: [0.15, 0.45],
};
export const GRADE_PAGI11_EP: GradeParams = {
  ky: [0, 0.13, 0.31, 0.57, 0.83, 0.94, 1],
  sat: [1.08, 1.15, 1.13],
  tintS: [0.012, 0.004], tintM: [0.004, 0.001], tintH: [-0.006, 0.003],
  vig: [0.08, 0.5],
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
  const world = useMemo(() => new KepalaEpisodeWorld(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 14, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADE_NIGHT11_EP, 1),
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
  const d = dofAt11(f);
  world.focus = d.focus; world.cInf = d.cInf;
  world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fpt.set(...world.focus);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = world.cInf;
  fx.grade.set(stageAt11(f).rig === "PAGI" ? GRADE_PAGI11_EP : GRADE_NIGHT11_EP);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const KepalaEp11: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070c" }}>
    <ThreeCanvas width={1080} height={1920} dpr={dprOverride() ?? 0.75} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}
      camera={{ fov: 44, near: 0.2, far: 220 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
