// PabrikEp16B — Ep.16 full episode, NEW CAST edition: the same
// FactoryWorld sets, story16 planner, timing16 and GRADE16 post
// chain as PabrikEp16, but the five figures are the user-accepted
// Track B GLB cast (cast-joko/karso/dewi/sopir + the new
// cast-pengawas ghost) instead of the in-scene procedural actors.
// GLB loading follows the proven pattern (PIPELINE.md gotchas):
// GLTFLoader in the OUTER Remotion tree, the delayRender handle
// created in a useState initializer and released from an effect
// AFTER the rig state commits + a settle beat — releasing it in
// the load callback's microtask can capture an empty stage.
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
import { PabrikEpisodeWorldB, type Ep16BRigs } from "./eworld16b";
import { loadRig } from "../../track-b-test/Character";
import { dofAt16 } from "./story16";
import { TOTAL } from "./timing16";
import { GRADE16 } from "./Scenes";

export { TOTAL as EP16B_FRAMES };

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.65, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ rigs: Ep16BRigs }> = ({ rigs }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new PabrikEpisodeWorldB(rigs), [rigs]);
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
  const d = dofAt16(f);
  world.focus = d.focus; world.cInf = d.cInf;
  world.update(f, cam, scene);
  noInkFallback(world.root);
  // the GLB cast lives on NOINK; lights must test that layer too or
  // the cast drops out of every shadow map and floats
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

export const PabrikEp16B: React.FC = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("ep16b-glb-load"));
  const [rigs, setRigs] = useState<Ep16BRigs | null>(null);
  useState(() => {
    Promise.all([
      loadRig(staticFile("trackb/cast-joko.glb")),
      loadRig(staticFile("trackb/cast-karso.glb")),
      loadRig(staticFile("trackb/cast-dewi.glb")),
      loadRig(staticFile("trackb/cast-sopir.glb")),
      loadRig(staticFile("trackb/cast-pengawas.glb")),
    ]).then(([joko, karso, dewi, sopir, pengawas]) =>
      setRigs({ joko, karso, dewi, sopir, pengawas }))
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
