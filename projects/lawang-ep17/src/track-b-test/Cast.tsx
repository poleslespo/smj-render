// Track B CAST — Ep.16 cast stills on the approved BASE v6 variants
// (blender-track-b/cast-{joko,karso,dewi,sopir}.glb). Same stage,
// lights and cameras as the base test tree. Poses are pure functions
// of the frame, bones driven from bind quaternions via Character.tsx.
// Props (Joko's flashlight, Dewi's logbook) are scene objects fitted
// to the posed hands — the same precedent as the grip rod in Test.tsx.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { GradeEffect, GradeParams } from "../videos/layang/grade";
import { loadRig, resetPose, rot, morph, curlHand, Rig } from "./Character";

// ------------------------------------------------------------ colour stage
// The cast stage used to be plain R3F defaults: all-white lights at
// high total intensity, ACES filmic tone mapping, NO grade — every
// colour rendered pale/washed (user: "warnanya pucat semua"). The
// GLB materials were never the problem (their baseColorFactors are
// the authored sRGB values, verified on disk). The fix mirrors the
// aired episodes' colour pipeline (suster-ngesot/Episode.tsx):
// warm key + cool fill at modelling (not flooding) levels, NEUTRAL
// tone mapping, and the GRADE_DAY10 grade at full strength.
// GRADE_DAY10 copied verbatim from suster-ngesot/Episode.tsx
// (importing it from there would drag the whole episode module
// graph into the track-b bundle).
const CAST_GRADE_DAY: GradeParams = {
  ky: [0, 0.13, 0.31, 0.57, 0.83, 0.94, 1],
  sat: [1.08, 1.15, 1.13],
  tintS: [0.012, 0.004], tintM: [0.004, 0.001], tintH: [-0.006, 0.003],
  vig: [0.08, 0.5],
};

const Post: React.FC = () => {
  const fx = useMemo(() => ({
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

export const CHARS = ["joko", "karso", "dewi", "sopir"] as const;
export type CharName = (typeof CHARS)[number] | "bima" | "wiryo" | "rina" | "noni";

// ---------------------------------------------------------------- rig load
// The empty-still trap (root-caused here, mislabelled a "SwiftShader
// race" in the base tree's notes): if continueRender fires in the
// same microtask as setRigs, Remotion can capture the frame BEFORE
// React commits the tree that contains the mesh — the still then
// shows the bare stage (props visible, character missing). The
// handle must be released from an effect AFTER the rig state has
// committed, plus a beat for the R3F canvas to paint the mesh.
// CastStills loads only its own character; CastGroup loads all four.
export function useRigs(names: readonly CharName[], settleMs: number): Rig[] | null {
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
export type CamDef = { pos: [number, number, number]; tgt: [number, number, number]; fov: number };
export const CamRig: React.FC<{ cam: CamDef }> = ({ cam }) => {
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
const CAM_FACE: CamDef = { pos: [0, 1.62, 1.15], tgt: [0, 1.59, 0], fov: 35 };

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
  // ledger carried vertically at her left side, left forearm up so
  // the hand sits under the book's bottom edge (a two-hand front
  // carry put both hands outside the book's footprint — it floated;
  // the side carry makes real one-hand contact and reads instantly)
  resetPose(rig);
  rot(rig, "upper_arm_L", -0.1, 0, -0.05);
  rot(rig, "forearm_L", -0.55, 0, 0);
  rot(rig, "upper_arm_R", -0.02, 0, 0.06);
  rot(rig, "forearm_R", -0.14, 0, 0);
  curlHand(rig, "L", 0.55, 0.65, "x", -1, 0.4);
  curlHand(rig, "R", 0.15, 0.2, "x", -1, 0.4);
  rot(rig, "head", 0.03, 0, 0);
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

// Dewi's ledger, carried vertically at her left side: covers face
// outward/inward, spine at the bottom, her left hand underneath.
const Logbook: React.FC<{ x?: number }> = ({ x = 0 }) => (
  <group position={[x + 0.27, 1.04, 0.09]} rotation={[0.03, 0, 0.03]}>
    <mesh>
      <boxGeometry args={[0.036, 0.345, 0.255]} />
      <meshStandardMaterial color="#ece2c8" roughness={0.9} />
    </mesh>
    <mesh position={[0.023, 0, 0]}>
      <boxGeometry args={[0.010, 0.36, 0.27]} />
      <meshStandardMaterial color="#4a2019" roughness={0.6} />
    </mesh>
    <mesh position={[-0.023, 0, 0]}>
      <boxGeometry args={[0.010, 0.36, 0.27]} />
      <meshStandardMaterial color="#4a2019" roughness={0.6} />
    </mesh>
    <mesh position={[0, -0.174, 0]}>
      <boxGeometry args={[0.046, 0.012, 0.27]} />
      <meshStandardMaterial color="#3a1811" roughness={0.6} />
    </mesh>
  </group>
);

// ---------------------------------------------------------------- stage
// Episode-style rig (final, tuned against Jaka's aired frame):
// warm key (#ffc182, the episodes' key colour) from the side-top
// for modelling + skin warmth; a NEAR-NEUTRAL front fill (#e9edf4)
// as the dominant camera-facing light — near-neutral albedos
// (black trousers!) mirror the light that hits them, so a warm
// front light tints them brown while warm-albedo skin stays warm
// under neutral light; cool rim (#b9c8de, the episodes' fill
// colour); low warm hemisphere. Total light well below the old
// all-white flood so shading (and therefore saturation) survives.
// Backdrop/ground deepened a step from the old pale blue-grey/sage
// for the same reason.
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
    <AbsoluteFill style={{ backgroundColor: "#aebfab" }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: cam.fov, position: cam.pos }}
        gl={{ antialias: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}>
        <Lights />
        {rig && <primitive object={rig.group} />}
        {name === "joko" && <Flashlight />}
        {name === "dewi" && <Logbook />}
        <CamRig cam={cam} />
        <Post />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ blink proof
// Two natural blinks across 90 frames @30 fps (f22-29 and f58-65):
// close in 3 frames, hold 2, reopen in 3 (~270 ms per blink).
function blinkCurve(f: number): number {
  const tri = (t: number) => (t < 3 ? t / 3 : t < 5 ? 1 : t < 8 ? 1 - (t - 5) / 3 : 0);
  if (f >= 22 && f < 30) return tri(f - 22);
  if (f >= 58 && f < 66) return tri(f - 58);
  return 0;
}

export const CastBlink: React.FC = () => {
  const frame = useCurrentFrame();
  const rigs = useRigs(["joko"], 500);
  const rig = rigs?.[0] ?? null;
  if (rig) {
    standPose(rig);
    morph(rig, "blink", blinkCurve(frame));
    rig.group.position.set(0, 0, 0);
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#aebfab" }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: CAM_FACE.fov, position: CAM_FACE.pos }}
        gl={{ antialias: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}>
        <Lights />
        {rig && <primitive object={rig.group} />}
        <CamRig cam={CAM_FACE} />
        <Post />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ blink scene proof
// The frozen face close-up (CastBlink) measures clean yet reads as
// screen flicker to the user: two oversized eye discs toggling on an
// otherwise frozen stare. The fair test is blinking inside normal
// moving footage — Joko at MEDIUM shot in a plain room corner, head
// turning, weight shifting, breathing, the flashlight raised once —
// with blinks at a natural rate (~1 per 2.7 s) on a SOFT curve
// (close 4f -> hold 2f -> open 4f). The flashlight is ATTACHED to the
// hand_R bone (three.js attach at the frame-0 grip pose), so it rides
// the arm rigidly when the arm raises — a static scene prop would
// detach from the fist mid-gesture.
const smooth01 = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
function track(keys: [number, number][], f: number): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, v0] = keys[i - 1]; const [f1, v1] = keys[i];
      return v0 + (v1 - v0) * smooth01((f - f0) / (f1 - f0));
    }
  }
  return keys[keys.length - 1][1];
}

function sceneBlink(f: number): number {
  const soft = (t: number) => (t < 4 ? smooth01(t / 4) : t < 6 ? 1 : t < 10 ? 1 - smooth01((t - 6) / 4) : 0);
  if (f >= 48 && f < 58) return soft(f - 48);
  if (f >= 128 && f < 138) return soft(f - 128);
  return 0;
}

function jokoScenePose(rig: Rig, f: number) {
  resetPose(rig);
  const raise = track([[0, 0], [100, 0], [124, 1], [148, 1], [170, 0], [180, 0]], f);
  rot(rig, "upper_arm_R", -0.55 - 0.38 * raise, 0, 0.06);
  rot(rig, "forearm_R", -1.05 + 0.35 * raise, 0, 0);
  rot(rig, "hand_R", 0, 1.35, 0);
  curlHand(rig, "R", 1.0, 1.2, "x", -1, 0.5);
  rot(rig, "forearm_L", -0.14, 0, 0);
  const yaw = track([[0, 0], [28, 0], [58, 0.30], [88, 0.30], [112, 0.06], [138, -0.20], [164, -0.20], [180, -0.05]], f);
  const pitch = track([[0, 0.02], [95, 0.02], [120, 0.10], [148, 0.10], [170, 0.03], [180, 0.02]], f);
  rot(rig, "neck", pitch * 0.4, yaw * 0.4, 0);
  rot(rig, "head", pitch, yaw, 0);
  rot(rig, "chest", 0.012 * Math.sin((f * Math.PI * 2) / 72), 0, 0.018 * Math.sin((f * Math.PI * 2) / 210 + 0.5));
  morph(rig, "neutral", 1);
  morph(rig, "blink", sceneBlink(f));
}

// Attach the flashlight to the hand_R bone ONCE, synchronously in the
// comp body (the same level where poses are applied — an earlier
// useEffect version never fired inside the R3F tree under Remotion's
// on-demand frameloop, and the torch silently never appeared).
// The attach is computed at the frame-0 grip pose; the caller re-applies
// the real frame pose afterwards, and the torch rides the hand rigidly.
function ensureTorch(rig: Rig) {
  const hand = rig.bones.get("hand_R") as (THREE.Bone & { __torch?: THREE.Group }) | undefined;
  if (!hand || hand.__torch) return;
  jokoScenePose(rig, 0);
  const torch = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.17, 16),
    new THREE.MeshStandardMaterial({ color: "#26282b", roughness: 0.45, metalness: 0.35 }));
  body.position.set(0, -0.045, 0);
  const headM = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.023, 0.045, 16),
    new THREE.MeshStandardMaterial({ color: "#9aa0a3", roughness: 0.35, metalness: 0.6 }));
  headM.position.set(0, 0.0625, 0);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.004, 16),
    new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffedb0", emissiveIntensity: 0.35, roughness: 0.4 }));
  lens.position.set(0, 0.086, 0);
  torch.add(body, headM, lens);
  torch.position.set(-0.27, 1.16, 0.50); // the fitted grip spot (CastStills Flashlight)
  rig.group.add(torch);
  rig.group.updateMatrixWorld(true);
  hand.attach(torch);
  hand.__torch = torch;
}

// Same episode light rig as Lights, minus the ground disc (the room
// set brings its own floor).
const SceneLights: React.FC = () => (
  <>
    <color attach="background" args={["#aebfab"]} />
    <hemisphereLight args={["#ffedd8", "#5f5040", 0.45]} />
    <directionalLight position={[3.2, 3.4, 1.4]} intensity={1.15} color="#ffc182" />
    <directionalLight position={[-2.5, 2.0, -2.0]} intensity={0.35} color="#b9c8de" />
    <directionalLight position={[0, 1.6, 4.2]} intensity={0.75} color="#e9edf4" />
  </>
);

// Plain room corner: warm plaster back wall, a lit window, a door —
// enough set for the shot to read as a place, nothing to steal focus.
const RoomSet: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 1.5]}>
      <planeGeometry args={[14, 14]} />
      <meshStandardMaterial color="#77694f" roughness={1} />
    </mesh>
    <mesh position={[0, 1.6, -0.72]}>
      <boxGeometry args={[9, 3.2, 0.1]} />
      <meshStandardMaterial color="#b3a58e" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.06, -0.665]}>
      <boxGeometry args={[9, 0.12, 0.02]} />
      <meshStandardMaterial color="#5d4c38" roughness={0.8} />
    </mesh>
    <group position={[0.15, 2.02, -0.66]}>
      <mesh>
        <boxGeometry args={[0.62, 0.90, 0.05]} />
        <meshStandardMaterial color="#4c3d2c" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.50, 0.78]} />
        <meshStandardMaterial color="#d7e6ee" emissive="#cfe2ee" emissiveIntensity={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.036]}>
        <boxGeometry args={[0.04, 0.78, 0.01]} />
        <meshStandardMaterial color="#4c3d2c" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.036]}>
        <boxGeometry args={[0.50, 0.04, 0.01]} />
        <meshStandardMaterial color="#4c3d2c" roughness={0.7} />
      </mesh>
    </group>
    <group position={[-0.55, 1.07, -0.68]}>
      <mesh>
        <boxGeometry args={[0.66, 2.14, 0.06]} />
        <meshStandardMaterial color="#5d4c38" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.54, 2.02, 0.03]} />
        <meshStandardMaterial color="#77563a" roughness={0.85} />
      </mesh>
      <mesh position={[0.20, -0.05, 0.05]}>
        <sphereGeometry args={[0.028, 12, 10]} />
        <meshStandardMaterial color="#9aa0a3" roughness={0.35} metalness={0.6} />
      </mesh>
    </group>
  </group>
);

const CAM_SCENE: CamDef = { pos: [0.45, 1.45, 2.25], tgt: [0, 1.24, 0], fov: 38 };

export const CastBlinkScene: React.FC = () => {
  const frame = useCurrentFrame();
  const rigs = useRigs(["joko"], 900);
  const rig = rigs?.[0] ?? null;
  if (rig) {
    ensureTorch(rig);
    jokoScenePose(rig, frame);
    // shifted right + turned a touch toward his right: at this
    // framing the extended grip arm otherwise leaves the frame
    rig.group.position.set(0.14 + 0.02 * Math.sin((frame * Math.PI * 2) / 210 + 0.5), 0, 0);
    rig.group.rotation.y = 0.12;
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#aebfab" }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: CAM_SCENE.fov, position: CAM_SCENE.pos }}
        gl={{ antialias: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}>
        <SceneLights />
        <RoomSet />
        {rig && <primitive object={rig.group} />}
        <CamRig cam={CAM_SCENE} />
        <Post />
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
    <AbsoluteFill style={{ backgroundColor: "#aebfab" }}>
      <ThreeCanvas width={1280} height={720} camera={{ fov: CAM_GROUP.fov, position: CAM_GROUP.pos }}
        gl={{ antialias: false, powerPreference: "high-performance", toneMappingExposure: 1.06 }}>
        <Lights />
        {rigs?.map((r, i) => <primitive key={CHARS[i]} object={r.group} />)}
        <Flashlight x={GROUP_X.joko} />
        <Logbook x={GROUP_X.dewi} />
        <CamRig cam={CAM_GROUP} />
        <Post />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
