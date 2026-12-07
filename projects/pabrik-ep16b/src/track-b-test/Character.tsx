// Track B BASE v1 — rig driver for the from-zero Blender base
// (blender-track-b/base.glb). Loading follows the proven pattern:
// GLTFLoader in the OUTER Remotion tree (see Test.tsx), bones driven
// from bind quaternions, morphs set on every skinned primitive.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type Rig = {
  group: THREE.Group;
  bones: Map<string, THREE.Bone>;
  bind: Map<string, THREE.Quaternion>;
  meshes: THREE.SkinnedMesh[];
};

export async function loadRig(url: string): Promise<Rig> {
  const gltf = await new GLTFLoader().loadAsync(url);
  const group = gltf.scene;
  const bones = new Map<string, THREE.Bone>();
  const bind = new Map<string, THREE.Quaternion>();
  const meshes: THREE.SkinnedMesh[] = [];
  group.traverse((o) => {
    if ((o as THREE.Bone).isBone) {
      const b = o as THREE.Bone;
      bones.set(b.name, b);
      bind.set(b.name, b.quaternion.clone());
    }
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) {
      const m = o as THREE.SkinnedMesh;
      m.frustumCulled = false;
      meshes.push(m);
    }
  });
  return { group, bones, bind, meshes };
}

const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
export function resetPose(rig: Rig) {
  for (const [name, b] of rig.bones) b.quaternion.copy(rig.bind.get(name)!);
  for (const m of rig.meshes) {
    if (m.morphTargetInfluences) m.morphTargetInfluences.fill(0);
  }
}

/** Apply an Euler delta (radians, XYZ order) on top of the bind pose. */
export function rot(rig: Rig, name: string, x = 0, y = 0, z = 0) {
  const b = rig.bones.get(name);
  if (!b) return;
  _e.set(x, y, z);
  _q.setFromEuler(_e);
  b.quaternion.copy(rig.bind.get(name)!).multiply(_q);
}

export function morph(rig: Rig, name: "neutral" | "scared" | "speaking" | "blink", v: number) {
  for (const m of rig.meshes) {
    const d = m.morphTargetDictionary;
    if (d && d[name] !== undefined && m.morphTargetInfluences) {
      m.morphTargetInfluences[d[name]] = v;
    }
  }
}

export const FINGERS = ["index", "middle", "ring", "pinky"] as const;

/** Curl one hand's fingers. amt in radians, applied about the axis
 *  chosen by the caller after the axis probe (see POSE_NOTES in
 *  Test.tsx): axis "y" with per-side sign, or "x". */
export function curlHand(
  rig: Rig, side: "L" | "R", amt1: number, amt2: number,
  axis: "x" | "y", sign: number, thumbAmt?: number,
) {
  for (const f of FINGERS) {
    if (axis === "y") {
      rot(rig, `${f}_1_${side}`, 0, sign * amt1, 0);
      rot(rig, `${f}_2_${side}`, 0, sign * amt2, 0);
    } else {
      rot(rig, `${f}_1_${side}`, sign * amt1, 0, 0);
      rot(rig, `${f}_2_${side}`, sign * amt2, 0, 0);
    }
  }
  const t = thumbAmt ?? amt1 * 0.8;
  if (axis === "y") {
    rot(rig, `thumb_1_${side}`, 0, sign * t, 0);
    rot(rig, `thumb_2_${side}`, 0, sign * t * 0.8, 0);
  } else {
    rot(rig, `thumb_1_${side}`, sign * t, 0, 0);
    rot(rig, `thumb_2_${side}`, sign * t * 0.8, 0, 0);
  }
}
