// Track B CAST 17 — Ep.17 "Lawang Sewu" cast stills: Bima, Wiryo,
// Rina and the Noni Belanda ghost (blender-track-b/cast-{bima,wiryo,
// rina,noni}.glb), on the same colour stage as Cast.tsx (warm key,
// near-neutral fill, NEUTRAL tonemapping + GRADE_DAY10 — the stage
// whose colours the user approved on the Ep.16 cast).
// Frames 0..7: char = CHARS17[frame >> 1], camera = front / 3-4.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { EffectComposer } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { GradeEffect, GradeParams } from "../videos/layang/grade";
import { loadRig, resetPose, rot, morph, Rig } from "./Character";
import { useRigs, CamRig, CamDef } from "./Cast";

const CAST_GRADE_DAY: GradeParams = {
  ky: [0, 0.13, 0.31, 0.57, 0.83, 0.94, 1],
  sat: [1.08, 1.15, 1.13],
  tintS: [0.012, 0.004], tintM: [0.004, 0.001], tintH: [-0.006, 0.003],
  vig: [0.08, 0.5],
};

const Post: React.FC = () => {
  const fx = React.useMemo(() => ({
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(CAST_GRADE_DAY, 1),
  }), []);
  return (
    <EffectComposer multisampling={4}>
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  );
};

export const CHARS17 = ["bima", "wiryo", "rina", "noni"] as const;
export type CharName17 = (typeof CHARS17)[number];

const CAM_FRONT: CamDef = { pos: [0, 1.02, 3.6], tgt: [0, 0.93, 0], fov: 40 };
const CAM_T34: CamDef = { pos: [2.3, 1.35, 2.7], tgt: [0, 0.93, 0], fov: 40 };

const Lights: React.FC = () => (
  <>
    <color attach="background" args={["#aebfab"]} />
    <hemisphereLight args={["#ffedd8", "#5f5040", 0.45]} />
    <directionalLight position={[3.2, 3.4, 1.4]} intensity={1.15} color="#ffc182" />
    <directionalLight position={[-2.5, 2.0, -2.0]} intensity={0.35} color="#b9c8de" />
    <directionalLight position={[0, 1.6, 4.2]} intensity={0.75} color="#e9edf4" />
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]}>
      <circleGeometry args={[8, 40]} />
      <meshStandardMaterial color="#6f7f5e" roughness={1} />
    </mesh>
  </>
);

function standPose(rig: Rig) {
  resetPose(rig);
  rot(rig, "forearm_L", -0.14, 0, 0);
  rot(rig, "forearm_R", -0.14, 0, 0);
  morph(rig, "neutral", 1);
}

function ghostPose(rig: Rig) {
  // the Noni: arms hanging dead straight, chin slightly down — the
  // ghost stillness the channel's scare grammar is built on.
  resetPose(rig);
  rot(rig, "forearm_L", -0.05, 0, 0);
  rot(rig, "forearm_R", -0.05, 0, 0);
  rot(rig, "head", 0.10, 0, 0);
  morph(rig, "neutral", 1);
}

const POSES17: Record<CharName17, (rig: Rig) => void> = {
  bima: standPose,
  wiryo: standPose,
  rina: standPose,
  noni: ghostPose,
};

export const Cast17Stills: React.FC = () => {
  const frame = useCurrentFrame();
  const ci = Math.min(frame >> 1, 3);
  const name = CHARS17[ci];
  const rigs = useRigs([name], 500);
  const rig = rigs?.[0] ?? null;
  if (rig) {
    POSES17[name](rig);
    rig.group.position.set(0, 0, 0);
    if (name === "noni") rig.group.scale.setScalar(1.04);
  }
  const cam = frame % 2 === 0 ? CAM_FRONT : CAM_T34;
  return (
    <AbsoluteFill style={{ backgroundColor: "#aebfab" }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: cam.fov, position: cam.pos }}
        gl={{ antialias: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}>
        <Lights />
        {rig && <primitive object={rig.group} />}
        <CamRig cam={cam} />
        <Post />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

void THREE;
