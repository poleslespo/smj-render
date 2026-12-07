// Track B CAST — Ep.16 cast stills on the approved BASE v6 variants
// (blender-track-b/cast-{joko,karso,dewi,sopir}.glb). Same stage,
// lights and cameras as the base test tree. Poses are pure functions
// of the frame, bones driven from bind quaternions via Character.tsx.
// Props (Joko's flashlight, Dewi's logbook) are scene objects fitted
// to the posed hands — the same precedent as the grip rod in Test.tsx.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadRig, resetPose, rot, morph, curlHand, Rig } from "./Character";

export const CHARS = ["joko", "karso", "dewi", "sopir"] as const;
export type CharName = (typeof CHARS)[number];

// ---------------------------------------------------------------- rig load
// The empty-still trap (root-caused here, mislabelled a "SwiftShader
// race" in the base tree's notes): if continueRender fires in the
// same microtask as setRigs, Remotion can capture the frame BEFORE
// React commits the tree that contains the mesh — the still then
// shows the bare stage (props visible, character missing). The
// handle must be released from an effect AFTER the rig state has
// committed, plus a beat for the R3F canvas to paint the mesh.
// CastStills loads only its own character; CastGroup loads all four.
function useRigs(names: readonly CharName[], settleMs: number): Rig[] | null {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("cast-glb-load"));
  const [rigs, setRigs] = useState<Rig[] | null>(null);
  useState(() => {
    Promise.all(names.map((c) => loadRig(staticFile(`trackb/cast-${c}.glb`))))
      .then((r) => setRigs(r))
      .catch((e) => cancelRender(e));
  });
  useEffect(() => {
    if (!rigs) return;
    const t = setTimeout(() => continueRender(handle), settleMs);
    return () => clearTimeout(t);
  }, [rigs, handle, settleMs, continueRender]);
  return rigs;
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
const CAM_FRONT: CamDef = { pos: [0, 1.02, 3.6], tgt: [0, 0.93, 0], fov: 40 };
const CAM_T34: CamDef = { pos: [2.3, 1.35, 2.7], tgt: [0, 0.93, 0], fov: 40 };
const CAM_GROUP: CamDef = { pos: [0, 1.02, 3.6], tgt: [0, 0.90, 0], fov: 40 };

// ---------------------------------------------------------------- poses
// Axis conventions are the base rig's probe-verified ones (Test.tsx):
// limb flexion = rotation.x negative; finger flexion = local x, sign -1.
function standPose(rig: Rig) {
  resetPose(rig);
  rot(rig, "forearm_L", -0.14, 0, 0);
  rot(rig, "forearm_R", -0.14, 0, 0);
  morph(rig, "neutral", 1);
}

function jokoPose(rig: Rig) {
  // the proven grip pose: right forearm forward, hand rolled so the
  // flexion arc wraps the vertical flashlight (see PIPELINE BASE v2)
  resetPose(rig);
  rot(rig, "upper_arm_R", -0.55, 0, 0.06);
  rot(rig, "forearm_R", -1.05, 0, 0);
  rot(rig, "forearm_L", -0.14, 0, 0);
  rot(rig, "hand_R", 0, 1.35, 0);
  curlHand(rig, "R", 1.0, 1.2, "x", -1, 0.5);
  morph(rig, "neutral", 1);
}

function dewiPose(rig: Rig) {
  // both forearms up, ledger carried in front at waist height;
  // upper arms adducted so both hands land under the book's edges
  resetPose(rig);
  rot(rig, "upper_arm_L", -0.15, 0, -0.28);
  rot(rig, "upper_arm_R", -0.15, 0, 0.28);
  rot(rig, "forearm_L", -0.92, 0, 0);
  rot(rig, "forearm_R", -0.92, 0, 0);
  curlHand(rig, "L", 0.5, 0.6, "x", -1, 0.4);
  curlHand(rig, "R", 0.5, 0.6, "x", -1, 0.4);
  rot(rig, "head", 0.06, 0, 0);
  morph(rig, "neutral", 1);
}

const POSES: Record<CharName, (rig: Rig) => void> = {
  joko: jokoPose,
  karso: standPose,
  dewi: dewiPose,
  sopir: standPose,
};

// ---------------------------------------------------------------- props
const Flashlight: React.FC<{ x?: number }> = ({ x = 0 }) => (
  <group position={[x - 0.27, 0, 0.50]}>
    <mesh position={[0, 1.115, 0]}>
      <cylinderGeometry args={[0.020, 0.020, 0.17, 16]} />
      <meshStandardMaterial color="#26282b" roughness={0.45} metalness={0.35} />
    </mesh>
    <mesh position={[0, 1.2225, 0]}>
      <cylinderGeometry args={[0.027, 0.023, 0.045, 16]} />
      <meshStandardMaterial color="#9aa0a3" roughness={0.35} metalness={0.6} />
    </mesh>
    <mesh position={[0, 1.246, 0]}>
      <cylinderGeometry args={[0.023, 0.023, 0.004, 16]} />
      <meshStandardMaterial color="#fff3c4" emissive="#ffedb0" emissiveIntensity={0.35} roughness={0.4} />
    </mesh>
  </group>
);

const Logbook: React.FC<{ x?: number }> = ({ x = 0 }) => (
  <group position={[x, 1.0, 0.28]} rotation={[0.45, 0, 0]}>
    <mesh>
      <boxGeometry args={[0.29, 0.040, 0.33]} />
      <meshStandardMaterial color="#ece2c8" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.026, 0]}>
      <boxGeometry args={[0.308, 0.011, 0.348]} />
      <meshStandardMaterial color="#4a2019" roughness={0.6} />
    </mesh>
    <mesh position={[0, -0.026, 0]}>
      <boxGeometry args={[0.308, 0.011, 0.348]} />
      <meshStandardMaterial color="#4a2019" roughness={0.6} />
    </mesh>
    <mesh position={[-0.149, 0, 0]}>
      <boxGeometry args={[0.010, 0.052, 0.348]} />
      <meshStandardMaterial color="#3a1811" roughness={0.6} />
    </mesh>
  </group>
);

// ---------------------------------------------------------------- stage
const Lights: React.FC = () => (
  <>
    <color attach="background" args={["#b9c6cb"]} />
    <hemisphereLight args={["#ffffff", "#776655", 0.55]} />
    <directionalLight position={[2.2, 3.6, 3.0]} intensity={1.35} />
    <directionalLight position={[-2.5, 2.0, -2.0]} intensity={0.35} />
    <directionalLight position={[0, 1.6, 4.0]} intensity={0.35} />
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]}>
      <circleGeometry args={[8, 40]} />
      <meshStandardMaterial color="#8b9a7d" roughness={1} />
    </mesh>
  </>
);

// frames 0..7: char = CHARS[frame >> 1], camera = front (even) / 3-4 (odd)
export const CastStills: React.FC = () => {
  const frame = useCurrentFrame();
  const ci = Math.min(frame >> 1, 3);
  const name = CHARS[ci];
  const rigs = useRigs([name], 500);
  const rig = rigs?.[0] ?? null;
  if (rig) {
    POSES[name](rig);
    rig.group.position.set(0, 0, 0);
  }
  const cam = frame % 2 === 0 ? CAM_FRONT : CAM_T34;
  return (
    <AbsoluteFill style={{ backgroundColor: "#b9c6cb" }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: cam.fov, position: cam.pos }}>
        <Lights />
        {rig && <primitive object={rig.group} />}
        {name === "joko" && <Flashlight />}
        {name === "dewi" && <Logbook />}
        <CamRig cam={cam} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

const GROUP_X: Record<CharName, number> = { karso: -1.02, joko: -0.34, dewi: 0.34, sopir: 1.02 };

export const CastGroup: React.FC = () => {
  const rigs = useRigs(CHARS, 1500);
  if (rigs) {
    CHARS.forEach((name, i) => {
      POSES[name](rigs[i]);
      rigs[i].group.position.set(GROUP_X[name], 0, 0);
    });
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#b9c6cb" }}>
      <ThreeCanvas width={1280} height={720} camera={{ fov: CAM_GROUP.fov, position: CAM_GROUP.pos }}>
        <Lights />
        {rigs?.map((r, i) => <primitive key={CHARS[i]} object={r.group} />)}
        <Flashlight x={GROUP_X.joko} />
        <Logbook x={GROUP_X.dewi} />
        <CamRig cam={CAM_GROUP} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
