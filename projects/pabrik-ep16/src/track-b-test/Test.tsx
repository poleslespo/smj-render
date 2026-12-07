// Track B BASE v1 — test stage: plain light stage, fixed cameras,
// pose = pure function of frame (same discipline as the episode code).
import React, { useState } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadRig, resetPose, rot, morph, curlHand, Rig } from "./Character";

// ---------------------------------------------------------------- rig load
function useRig(): Rig | null {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("base-glb-load"));
  const [rig, setRig] = useState<Rig | null>(null);
  useState(() => {
    loadRig(staticFile("trackb/base-v6.glb"))
      .then((r) => { setRig(r); continueRender(handle); })
      .catch((e) => cancelRender(e));
  });
  return rig;
}

// ---------------------------------------------------------------- cameras
type CamDef = { pos: [number, number, number]; tgt: [number, number, number]; fov: number };
const CamRig: React.FC<{ cam: CamDef }> = ({ cam }) => {
  const { camera } = useThree();
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.set(...cam.pos);
  pc.lookAt(...cam.tgt);
  if (Math.abs(pc.fov - cam.fov) > 0.01) { pc.fov = cam.fov; pc.updateProjectionMatrix(); }
  return null;
};

const CAMS = {
  front: { pos: [0, 1.02, 3.6], tgt: [0, 0.93, 0], fov: 40 } as CamDef,
  t34: { pos: [2.3, 1.35, 2.7], tgt: [0, 0.93, 0], fov: 40 } as CamDef,
  faceFront: { pos: [0, 1.60, 0.80], tgt: [0, 1.585, 0], fov: 35 } as CamDef,
  faceProfile: { pos: [1.05, 1.60, 0.02], tgt: [0, 1.585, 0.04], fov: 35 } as CamDef,
  face34: { pos: [0.52, 1.68, 0.60], tgt: [0, 1.585, 0], fov: 35 } as CamDef,
  handRest: { pos: [0.52, 0.88, 0.46], tgt: [0.222, 0.795, 0.01], fov: 35 } as CamDef,
  handGrip: { pos: [0.42, 1.30, 0.90], tgt: [-0.27, 1.09, 0.50], fov: 38 } as CamDef,
  // v3 chest verification: TRUE side profile of the torso (camera on the
  // +X axis — the silhouette line collarbone->chest->belly is the verdict)
  torsoSide: { pos: [1.55, 1.27, 0], tgt: [0, 1.24, 0], fov: 35 } as CamDef,
  torso34: { pos: [0.85, 1.42, 1.15], tgt: [0, 1.24, 0], fov: 35 } as CamDef,
  // v4: full-body TRUE side (silhouette verdict: shoulder->waist->hip->
  // trouser leg must read male; same framing family as CAMS.front)
  side: { pos: [3.6, 1.02, 0], tgt: [0, 0.93, 0], fov: 40 } as CamDef,
};

// ---------------------------------------------------------------- poses
// Axis conventions: PROBE-VERIFIED for this armature (BaseProbe stills).
// (filled in after the probe render — see PIPELINE.md BASE v1 section)
export const AXIS = {
  // finger flexion: rotation about this axis, with this sign per side
  // PROBE-VERIFIED (probe-12/13/14): flexion = local X, NEGATIVE, both
  // hands; rot.y = spread in the palm plane. NOTE the mirror: three.js
  // +X = the character's LEFT side (CAMS.handRest frames the LEFT hand).
  fingerAxis: "x" as "x" | "y",
  fingerSignL: -1,
  fingerSignR: -1,
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));

function standPose(rig: Rig) {
  rot(rig, "forearm_L", -0.14, 0, 0);
  rot(rig, "forearm_R", -0.14, 0, 0);
  morph(rig, "neutral", 1);
}

function gripPose(rig: Rig) {
  // Right hand gripping the vertical rod. Probe findings (BaseProbe
  // frames 15-23, see PIPELINE.md BASE v2): with the arm forward the
  // hand is PRONATED (palm down) and finger flexion closes UPWARD —
  // the v1 "grip" never wrapped anything. Rolling the hand bone
  // +1.35 about its local Y turns the palm toward +X three, putting
  // the flexion arc in the horizontal plane around the rod; the rod
  // then sits in the fist at three (-0.27, 1.10, 0.50).
  rot(rig, "upper_arm_R", -0.55, 0, 0.06);
  rot(rig, "forearm_R", -1.05, 0, 0);
  rot(rig, "forearm_L", -0.14, 0, 0);
  rot(rig, "hand_R", 0, 1.35, 0);
  curlHand(rig, "R", 1.0, 1.2, AXIS.fingerAxis, AXIS.fingerSignR, 0.5);
  morph(rig, "neutral", 1);
}

function applyStillsPose(rig: Rig, frame: number) {
  resetPose(rig);
  rig.group.position.set(0, 0, 0);
  if (frame === 6) { gripPose(rig); return; }
  standPose(rig);
  if (frame === 7) { morph(rig, "neutral", 0); morph(rig, "scared", 1); }
  if (frame === 8 || frame === 10) {
    // true-side proofs: swing the camera-side (LEFT, +X) arm back
    // so it cannot occlude the torso/body silhouette line
    rot(rig, "upper_arm_L", 0.95, 0, 0.03);
    rot(rig, "forearm_L", -0.10, 0, 0);
  }
}

function applyProofPose(rig: Rig, frame: number) {
  resetPose(rig);
  const f = frame;
  if (f < 45) {
    // walk in place: alternating gait, contralateral arm swing
    const p = f * 0.24;
    const s = Math.sin(p), c = Math.cos(p);
    rot(rig, "thigh_L", -0.52 * s, 0, 0);
    rot(rig, "thigh_R", 0.52 * s, 0, 0);
    rot(rig, "shin_L", 0.62 * Math.max(0, Math.sin(p - 2.1)), 0, 0);
    rot(rig, "shin_R", 0.62 * Math.max(0, Math.sin(p + Math.PI - 2.1)), 0, 0);
    rot(rig, "foot_L", 0.26 * s, 0, 0);
    rot(rig, "foot_R", -0.26 * s, 0, 0);
    rot(rig, "upper_arm_L", 0.38 * s, 0, 0.03);
    rot(rig, "upper_arm_R", -0.38 * s, 0, -0.03);
    rot(rig, "forearm_L", -0.22 - 0.10 * c, 0, 0);
    rot(rig, "forearm_R", -0.22 + 0.10 * c, 0, 0);
    rot(rig, "head", 0.03, 0.06 * Math.sin(p * 0.5), 0);
    rig.group.position.y = -0.018 * Math.abs(Math.cos(p));
    morph(rig, "neutral", 1);
  } else if (f < 60) {
    const k = ramp(f, 45, 58); // settle into stand
    rot(rig, "thigh_L", -0.52 * Math.sin(45 * 0.24) * (1 - k), 0, 0);
    rot(rig, "thigh_R", 0.52 * Math.sin(45 * 0.24) * (1 - k), 0, 0);
    standPose(rig);
  } else if (f < 90) {
    // wave with the scared face
    const r = ramp(f, 60, 67);
    const out = 1 - ramp(f, 84, 89);
    const w = Math.min(r, out > 0 ? 1 : 1) * r;
    rot(rig, "upper_arm_R", -0.25 * r, 0, 2.05 * r);
    rot(rig, "forearm_R", -0.25 * r + 0.38 * Math.sin((f - 67) * 0.55) * r, 0, 0);
    rot(rig, "forearm_L", -0.14, 0, 0);
    rot(rig, "head", -0.04, 0, 0.05 * Math.sin((f - 60) * 0.55) * r);
    morph(rig, "scared", Math.min(ramp(f, 62, 70), 1 - ramp(f, 84, 89)));
    void w;
  } else {
    // talk: speaking morph pulses, small head nods
    const t = f - 90;
    morph(rig, "speaking", 0.45 + 0.55 * Math.abs(Math.sin(t * 0.5)));
    rot(rig, "head", 0.05 * Math.sin(t * 0.25), 0.04 * Math.sin(t * 0.13), 0);
    rot(rig, "forearm_L", -0.14, 0, 0);
    rot(rig, "forearm_R", -0.30, 0, 0);
    rot(rig, "upper_arm_R", -0.18, 0, -0.05);
  }
}

function applyProbePose(rig: Rig, frame: number) {
  resetPose(rig);
  const A = 0.55;
  switch (frame) {
    case 0: rot(rig, "upper_arm_L", A, 0, 0); break;
    case 1: rot(rig, "upper_arm_L", 0, 0, A); break;
    case 2: rot(rig, "thigh_L", A, 0, 0); break;
    case 3: rot(rig, "shin_L", A, 0, 0); break;
    case 4: rot(rig, "forearm_L", A, 0, 0); break;
    case 5: rot(rig, "head", 0.4, 0, 0); break;
    case 6: rot(rig, "index_1_R", 0, 0.8, 0); rot(rig, "index_2_R", 0, 0.8, 0); break;
    case 7: rot(rig, "index_1_R", 0.8, 0, 0); rot(rig, "index_2_R", 0.8, 0, 0); break;
    case 8: rot(rig, "upper_arm_R", 0.9, 0, 0); break;
    case 9: rot(rig, "upper_arm_R", -0.9, 0, 0); break;
    case 10: rot(rig, "forearm_R", -0.9, 0, 0); break;
    case 11: curlHand(rig, "R", 1.2, 1.2, "y", 1, 1.0); rot(rig, "upper_arm_R", -0.8, 0, 0); rot(rig, "forearm_R", -1.2, 0, 0); break;
    case 12: rot(rig, "index_1_L", 1.2, 0, 0); break;
    case 13: rot(rig, "index_1_L", -1.2, 0, 0); break;
    case 14: rot(rig, "index_1_L", 0, 1.2, 0); break;
    // --- grip probes (frames 15-23): grip arm pose, one variable at a time
    case 15: gripArm(rig); break;                                        // open hand: where do the knuckles land vs the rod?
    case 16: gripArm(rig); curlHand(rig, "R", 1.0, 1.2, "x", -1, 0); break;
    case 17: gripArm(rig); curlHand(rig, "R", 1.0, 1.2, "x", 1, 0); break;
    case 18: gripArm(rig); curlHand(rig, "R", 1.0, 1.2, "y", 1, 0); break;
    case 19: gripArm(rig); curlHand(rig, "R", 1.0, 1.2, "y", -1, 0); break;
    case 20: gripArm(rig); rot(rig, "hand_R", 0, 1.35, 0);
      curlHand(rig, "R", 1.0, 1.2, "x", -1, 0.5); break;  // rolled grip, rod candidate A
    case 21: gripArm(rig); rot(rig, "hand_R", 0, 1.35, 0);
      curlHand(rig, "R", 1.0, 1.2, "x", -1, 0); break;    // same, no thumb drive
    case 22: gripArm(rig); rot(rig, "hand_R", 0, 1.35, 0);
      curlHand(rig, "R", 1.0, 1.2, "x", -1, 0.5); break;  // rod candidate B
    case 23: gripArm(rig); rot(rig, "hand_R", 0, 1.35, 0);
      curlHand(rig, "R", 1.0, 1.2, "x", -1, 0.5); break;  // rod candidate C
  }
}

function gripArm(rig: Rig) {
  rot(rig, "upper_arm_R", -0.55, 0, 0.06);
  rot(rig, "forearm_R", -1.05, 0, 0);
  rot(rig, "forearm_L", -0.14, 0, 0);
  morph(rig, "neutral", 1);
}

// ---------------------------------------------------------------- stage
const Stage: React.FC<{ pose: (rig: Rig, frame: number) => void; cam: CamDef; rod?: boolean; rodPos?: [number, number, number] }> =
  ({ pose, cam, rod, rodPos }) => {
    const rig = useRig();
    const frame = useCurrentFrame();
    if (rig) pose(rig, frame);
    return (
      <AbsoluteFill style={{ backgroundColor: "#b9c6cb" }}>
        <ThreeCanvas width={720} height={1280} camera={{ fov: cam.fov, position: cam.pos }}>
          <color attach="background" args={["#b9c6cb"]} />
          <hemisphereLight args={["#ffffff", "#776655", 0.55]} />
          <directionalLight position={[2.2, 3.6, 3.0]} intensity={1.35} />
          <directionalLight position={[-2.5, 2.0, -2.0]} intensity={0.35} />
          <directionalLight position={[0, 1.6, 4.0]} intensity={0.35} />
          <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]}>
            <circleGeometry args={[8, 40]} />
            <meshStandardMaterial color="#8b9a7d" roughness={1} />
          </mesh>
          {rig && <primitive object={rig.group} />}
          {rod && (
            <mesh position={rodPos ?? [-0.27, 1.10, 0.50]}>
              <cylinderGeometry args={[0.0115, 0.0115, 0.55, 12]} />
              <meshStandardMaterial color="#6b4a2f" roughness={0.8} />
            </mesh>
          )}
          <CamRig cam={cam} />
        </ThreeCanvas>
      </AbsoluteFill>
    );
  };

const STILL_CAMS: CamDef[] = [CAMS.front, CAMS.t34, CAMS.faceFront, CAMS.faceProfile,
  CAMS.face34, CAMS.handRest, CAMS.handGrip, CAMS.faceFront,
  CAMS.torsoSide, CAMS.torso34, CAMS.side];

export const BaseStills: React.FC = () => {
  const frame = useCurrentFrame();
  return <Stage pose={applyStillsPose} cam={STILL_CAMS[frame] ?? CAMS.front} rod={frame === 6} />;
};

export const BaseProbe: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = frame >= 15 ? CAMS.handGrip
    : frame >= 12 ? CAMS.handRest
    : (frame >= 6 && frame <= 7) || frame === 11
      ? { pos: [0.1, 0.95, 0.75], tgt: [-0.1, 0.95, 0.1], fov: 40 } as CamDef
      : CAMS.front;
  const rodPos: [number, number, number] | undefined =
    frame === 20 || frame === 21 ? [-0.27, 1.10, 0.50]
    : frame === 22 ? [-0.30, 1.08, 0.53]
    : frame === 23 ? [-0.24, 1.12, 0.47]
    : undefined;
  return <Stage pose={applyProbePose} cam={cam} rod={frame === 11 || frame >= 15} rodPos={rodPos} />;
};

export const BaseProof: React.FC = () => (
  <Stage pose={applyProofPose} cam={{ pos: [0.4, 1.15, 3.3], tgt: [0, 0.95, 0], fov: 40 }} />
);
