// SusterEp10 — Ep.10 full episode + internal preview. The Ep.9 template
// post chain (ink -> lens pre -> lens main -> bloom -> NEUTRAL tone map ->
// grade; lens maxCoC 14) over the Ep.10 episode world. Grades: the approved
// rework night grade for MALAM/FLASHBACK; a bright neutral day grade in the
// same register for SIANG/PAGI. Rendering waits for Jaka's GLB (delayRender).
// The PREVIEW composition remaps its own timeline onto the episode's:
// [L01..L03] then the L16 reveal beat — narration timing lives only in
// timing10.ts, so retakes swap files without touching scene code.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame, useDelayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../layang/ink";
import { LensBlur } from "../layang/lensblur";
import { GradeEffect, GradeParams } from "../layang/grade";
import { GRADE_NIGHT_R } from "../banaspati/Rework";
import { SusterEpisodeWorld, BwOverride } from "./eworld10";
import { JakaActor3D } from "./jaka3d";
import { dofAt10, stageAt10 } from "./story10";
import { LB, LE } from "./timing10";

export const GRADE_DAY10: GradeParams = {
  // v3 colour pass: day/morning must be BRIGHT *and* COLOURFUL — richer
  // saturation, a touch less midtone lift (the old curve washed colour
  // toward white even in full daylight)
  ky: [0, 0.13, 0.31, 0.57, 0.83, 0.94, 1],
  sat: [1.08, 1.15, 1.13],
  tintS: [0.012, 0.004], tintM: [0.004, 0.001], tintH: [-0.006, 0.003],
  vig: [0.08, 0.5],
};

/** v3 night grade (Ep.10-local; Ep.9's shared GRADE_NIGHT_R untouched):
 *  the rework night curve lifted mids so hard (0.5 -> 0.60, 0.75 -> 0.84)
 *  that every material read pale/washed even outside the horror beats —
 *  user verdict on preview v2. This curve keeps the night DARK where the
 *  lighting is dark but lets colours keep their real saturation; horror
 *  pallor belongs to the designed beats (lull, hening, reveal), built by
 *  light and shadow, not by a global desaturating wash. */
export const GRADE_NIGHT10: GradeParams = {
  ky: [0, 0.11, 0.28, 0.53, 0.80, 0.93, 1],
  sat: [1.06, 1.16, 1.14],
  tintS: [0.028, 0.003], tintM: [0.006, 0], tintH: [-0.012, 0.005],
  vig: [0.15, 0.45],
};

/** preview windows: L01-L03 (frames LB[0]..LE[2]) + L16 (LB[15]..LE[15]) */
export const PREV_A = LE[2] - LB[0] + 1;
export const PREV_LEN = PREV_A + (LE[15] - LB[15] + 1);
export const prevMap = (f: number) => (f < PREV_A ? LB[0] + f : LB[15] + (f - PREV_A));

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.65, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ map?: (f: number) => number; jaka: JakaActor3D; bw?: BwOverride }> = ({ map, jaka, bw }) => {
  const f0 = useCurrentFrame();
  const f = map ? map(f0) : f0;
  const { camera, scene } = useThree();
  const world = useMemo(() => new SusterEpisodeWorld(jaka), [jaka]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 14, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADE_NIGHT10, 1),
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
  const d = dofAt10(f);
  if (bw) world.bwOverride = bw;
  world.focus = d.focus; world.cInf = d.cInf;
  world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fpt.set(...world.focus);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = world.cInf;
  fx.grade.set(stageAt10(f).rig === "SIANG" ? GRADE_DAY10 : GRADE_NIGHT10);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
/** stills-only Bu Warti proof props (bwSit/bwHeadYaw/bwLid/bwX/bwZ input
 *  props); absent in every episode render, so staging is untouched. */
const bwOverride = (): BwOverride | undefined => {
  const ip = getInputProps() as { bwSit?: boolean; bwHeadYaw?: number; bwLid?: number; bwX?: number; bwZ?: number };
  if (ip.bwSit === undefined && ip.bwHeadYaw === undefined && ip.bwLid === undefined) return undefined;
  return { sit: ip.bwSit, headYaw: ip.bwHeadYaw, lid: ip.bwLid, x: ip.bwX, z: ip.bwZ };
};
const Canvas: React.FC<{ map?: (f: number) => number; dprCap?: number }> = ({ map, dprCap }) => {
  // Load Jaka's GLB HERE, in the outer Remotion tree: delayRender inside
  // the R3F subtree does not hold the frame (proven in the pose debug —
  // async-added children were missing from captures). The canvas mounts
  // only once the actor is populated.
  const [jaka] = useState(() => new JakaActor3D());
  const [ready, setReady] = useState(false);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("jaka-glb-load"));
  useEffect(() => {
    jaka.ready.then(() => { setReady(true); continueRender(handle); }).catch((e) => cancelRender(e));
  }, [jaka, handle, continueRender, cancelRender]);
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      {ready ? (
        <ThreeCanvas width={1080} height={1920} dpr={dprCap ?? dprOverride() ?? 0.75} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}
          camera={{ fov: 44, near: 0.2, far: 200 }}>
          <Inner map={map} jaka={jaka} bw={bwOverride()} />
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};
export const SusterEp10: React.FC = () => <Canvas />;
export const SusterPreview: React.FC = () => <Canvas map={prevMap} dprCap={0.5} />;
