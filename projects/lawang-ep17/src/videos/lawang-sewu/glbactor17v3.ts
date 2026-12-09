// Ep.16 NEW CAST — GLB actor driver: the user-accepted Track B cast
// (blender-track-b/cast-*.glb, base-v6 system) driven from the SAME
// stageAt16 states the old in-scene actors consumed. Poses are bone
// Euler sets on the probe-verified base armature (Character.tsx
// conventions: limb flexion = rotation.x NEGATIVE = forward; knee =
// rotation.x positive; finger flexion = local x, sign −1; arm
// outward = L −z / R +z — PROBE-VERIFIED 7 Dec (v4 fix): the old
// note here claimed the opposite and poses written from it folded
// the arms across the belly — invisible from behind, the
// "armless Joko" defect the user caught on the L20 door shot).
// Each pose reproduces the old joko3d /
// warga16 / pengawas3d hand-target semantics (seal = both hands UP
// at the panel, torch = the proven grip pose, cover = both hands
// clamped over the mouth, rail = the overseer's hand forward-down).
// Morphs: neutral default, speaking pulse on talk, scared on
// frozen/cover. The GHOST gets no morph, no breath, no sway — he is
// dead still, and his eyes never blink (there is no blink morph on
// this rig; the living cast's blink lived in the old lid shells).
import * as THREE from "three";
import { resetPose, rot, morph, curlHand, type Rig } from "../../track-b-test/Character";
import { NOINK } from "../layang/ink";

export type GlbKind = "dimas" | "harso" | "noni" | "turisa" | "turisb";
export type GlbState = {
  x: number; z: number; y?: number; yaw: number; pose: string;
  phase?: number; tremble?: number;
  headYaw?: number; headPitch?: number; blink?: number;
};

export class GlbActor {
  group: THREE.Group;
  rig: Rig;
  kind: GlbKind;
  private handR = new THREE.Vector3();
  /** resolved blink-morph name on this rig (the blink-first cast
   *  rebuild adds one; matched loosely so naming variants land) */
  private blinkName: string | null | undefined;

  constructor(rig: Rig, kind: GlbKind) {
    this.rig = rig;
    this.kind = kind;
    this.group = rig.group;
    this.group.visible = false;
    // Episode dressing (smoke-round fix): the GLB cast was approved
    // WITHOUT the ink pass — on layer 0 the InkPass inks every face
    // feature (depth jumps at the eye/brow meshes) and the faces
    // smear into dark blotches. Characters belong on NOINK (the ink
    // system's own contract); the sets keep their ink. Also: the
    // GLB skin albedo (#d99e6f family) is far lighter than the old
    // actors' #a8703e and blows out under the episode rigs, so skin
    // is pulled x0.80 toward the old warmth; the ghost is pulled
    // down overall so the cold shaft light leaves him pale khaki
    // instead of clipping to a white doll.
    const ghost = kind === "noni";
    const seen = new Map<THREE.Material, THREE.Material>();
    this.group.traverse((o) => {
      o.layers.set(NOINK);
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const fixed = mats.map((mat) => {
        if (!mat) return mat;
        if (!seen.has(mat)) {
          const c = mat.clone() as THREE.MeshStandardMaterial;
          if (ghost) c.color?.multiplyScalar(0.92);
          if (c.name === "skin") c.color?.multiplyScalar(ghost ? 0.94 : 0.80);
          seen.set(mat, c);
        }
        return seen.get(mat)!;
      });
      m.material = Array.isArray(m.material) ? fixed : fixed[0];
    });
  }

  /** world position of the right hand (the torch hand). */
  handWorld(out: THREE.Vector3) {
    const b = this.rig.bones.get("hand_R");
    if (b) { b.getWorldPosition(this.handR); out.copy(this.handR); }
    return out;
  }

  /** natural blink cycle (user order, Dec 7): every living actor
   *  blinks on an offset per-character period (~2.7–4.4 s), lids
   *  fully closed for a beat — no frozen staring in dialogue or
   *  reaction shots. Driven on REAL time (not the ambient clock,
   *  which freezes in the hening beat). The ghost never blinks:
   *  dead still is his design. No-op until a rig carries a blink
   *  morph (the blink-first rebuild adds it). */
  private blink(tReal: number, seed: number) {
    if (this.blinkName === undefined) {
      this.blinkName = null;
      for (const m of this.rig.meshes) {
        const d = m.morphTargetDictionary;
        if (!d) continue;
        for (const k of Object.keys(d)) {
          if (/blink|lid|kedip|pejam|closed|tutup/i.test(k)) { this.blinkName = k; break; }
        }
        if (this.blinkName) break;
      }
    }
    if (!this.blinkName) return;
    const period = 2.7 + (seed % 4) * 0.55;
    const ph = (tReal + seed * 1.37) % period;
    const B = 0.24;
    let v = 0;
    if (ph < B) {
      const u = ph / B;
      v = u < 0.35 ? u / 0.35 : u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45;
    }
    for (const m of this.rig.meshes) {
      const d = m.morphTargetDictionary;
      if (d && d[this.blinkName] !== undefined && m.morphTargetInfluences) {
        m.morphTargetInfluences[d[this.blinkName]] = v;
      }
    }
  }

  update(s: GlbState, t: number, tReal?: number) {
    const rig = this.rig;
    this.group.visible = true;
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.set(0, s.yaw, 0);
    if (s.pose === "fall") {
      // flat on his back: pitch about the ankles, body resting at
      // floor level behind his feet (verified at the stills pass)
      this.group.rotation.set(-1.42, s.yaw, 0, "YXZ" as THREE.EulerOrder);
      this.group.position.y = (s.y ?? 0) + 0.05;
    }
    if (s.tremble) {
      this.group.position.x += Math.sin(t * 31) * 0.008 * s.tremble;
      this.group.position.z += Math.cos(t * 27) * 0.006 * s.tremble;
    }
    resetPose(rig);
    const ghost = this.kind === "noni";
    const ph = s.phase ?? 0;
    let headYaw = s.headYaw ?? (s.pose === "stand" && !ghost ? Math.sin(t * 0.4 + (s.blink ?? 1)) * 0.10 : 0);
    let headPitch = s.headPitch ?? 0.03;
    let lean = 0.0;

    // ---- base arms: relaxed hang ----------------------------------
    const arm = (side: "L" | "R", ux: number, uz: number, fx: number) => {
      rot(rig, `upper_arm_${side}`, ux, 0, uz);
      rot(rig, `forearm_${side}`, fx, 0, 0);
    };
    const standArms = () => { arm("L", -0.04, -0.10, -0.14); arm("R", -0.04, 0.10, -0.14); };
    standArms();
    morph(rig, "neutral", ghost ? 0 : 1);

    const gait = (run: boolean) => {
      const p = ph * Math.PI * 2;
      const sn = Math.sin(p), cs = Math.cos(p);
      const tA = run ? 0.78 : 0.52, sA = run ? 0.95 : 0.62, aA = run ? 0.55 : 0.38;
      rot(rig, "thigh_L", -tA * sn, 0, 0);
      rot(rig, "thigh_R", tA * sn, 0, 0);
      rot(rig, "shin_L", sA * Math.max(0, Math.sin(p - 2.1)), 0, 0);
      rot(rig, "shin_R", sA * Math.max(0, Math.sin(p + Math.PI - 2.1)), 0, 0);
      rot(rig, "foot_L", 0.26 * sn, 0, 0);
      rot(rig, "foot_R", -0.26 * sn, 0, 0);
      arm("L", aA * sn, -0.08, run ? -0.55 - 0.2 * cs : -0.22 - 0.10 * cs);
      arm("R", -aA * sn, 0.08, run ? -0.55 + 0.2 * cs : -0.22 + 0.10 * cs);
      this.group.position.y = (s.y ?? 0) - (run ? 0.026 : 0.018) * Math.abs(cs);
      lean = run ? 0.15 : 0.03;
      headPitch = 0.05;
    };

    switch (s.pose) {
      case "walk": {
        gait(false);
        if (this.kind === "dimas") {
          // the round: torch in the right hand, swinging low (grip
          // curl, swing halved on the torch side)
          rot(rig, "upper_arm_R", -0.19 * Math.sin(ph * Math.PI * 2), 0, 0.05);
          rot(rig, "forearm_R", -0.30, 0, 0);
          curlHand(rig, "R", 0.55, 0.7, "x", -1, 0.45);
        }
        break;
      }
      case "run": {
        gait(true);
        if (this.kind === "dimas") curlHand(rig, "R", 0.55, 0.7, "x", -1, 0.45);
        break;
      }
      case "laugh": {
        const big = this.kind === "turisa";
        const hz = big ? 5.4 : this.kind === "harso" ? 3.4 : 5.0;
        const bob = Math.abs(Math.sin(t * hz));
        this.group.position.y = (s.y ?? 0) + bob * (big ? 0.016 : 0.010);
        lean = big ? -0.09 : -0.05;
        headPitch = (big ? -0.22 : -0.15) + Math.sin(t * hz) * 0.04;
        arm("L", -0.10, -0.16, -0.30);
        if (big) arm("R", -0.35, 0.10, -0.75); // hand toward the belly
        else arm("R", -0.16, 0.16, -0.35);
        break;
      }
      case "talk": {
        arm("R", -0.30, 0.06, -0.95 + Math.sin(t * 6) * 0.06);
        arm("L", -0.06, -0.05, -0.25);
        lean = 0.04;
        headPitch = s.headPitch ?? 0.0;
        morph(rig, "neutral", 0.25);
        morph(rig, "speaking", 0.45 + 0.55 * Math.abs(Math.sin(t * 8.5)));
        break;
      }
      case "point": {
        arm("R", -1.30, 0.04, -0.12);
        arm("L", -0.04, -0.05, -0.14);
        headPitch = s.headPitch ?? 0.08;
        // pointing hand: index straight, the rest curled (rot()
        // replaces, so set every finger's net angle directly)
        for (const f of ["middle", "ring", "pinky"] as const) {
          rot(rig, `${f}_1_R`, -0.65, 0, 0); rot(rig, `${f}_2_R`, -0.80, 0, 0);
        }
        rot(rig, "index_1_R", -0.05, 0, 0); rot(rig, "index_2_R", -0.08, 0, 0);
        rot(rig, "thumb_1_R", -0.40, 0, 0); rot(rig, "thumb_2_R", -0.32, 0, 0);
        break;
      }
      case "seal": {
        // both hands UP at the padlock / paper seal (chest height,
        // close together) — fastening, checking, re-sealing
        arm("L", -1.00, -0.15, -0.35);
        arm("R", -1.00, 0.15, -0.35);
        lean = 0.10;
        curlHand(rig, "L", 0.35, 0.45, "x", -1, 0.3);
        curlHand(rig, "R", 0.35, 0.45, "x", -1, 0.3);
        break;
      }
      case "sign": {
        // Dewi signing the seal: pen hand UP at the paper with a
        // small writing oscillation, other hand steadying it
        arm("R", -0.95, 0.10, -0.40 + Math.sin(t * 13) * 0.035);
        arm("L", -0.90, -0.12, -0.35);
        lean = 0.10;
        curlHand(rig, "R", 0.5, 0.6, "x", -1, 0.4);
        curlHand(rig, "L", 0.3, 0.4, "x", -1, 0.3);
        break;
      }
      case "hold": {
        // Dewi: the logbook in both hands, low at the waist-chest,
        // hands under its bottom corners (the world places the book)
        arm("L", -0.55, -0.06, -0.15);
        arm("R", -0.55, 0.06, -0.15);
        curlHand(rig, "L", 0.40, 0.5, "x", -1, 0.35);
        curlHand(rig, "R", 0.40, 0.5, "x", -1, 0.35);
        break;
      }
      case "torch": {
        // the proven grip pose (PIPELINE BASE v2): forearm forward,
        // hand rolled so the flexion arc wraps the flashlight
        arm("R", -0.55, 0.06, -1.05);
        rot(rig, "hand_R", 0, 1.35, 0);
        curlHand(rig, "R", 1.0, 1.2, "x", -1, 0.5);
        arm("L", -0.06, -0.06, -0.25);
        lean = 0.07;
        break;
      }
      case "cover": {
        // BOTH hands clamped over his mouth — he does not answer
        arm("L", -0.32, -0.28, -2.30);
        arm("R", -0.32, 0.28, -2.30);
        lean = 0.03;
        headPitch = s.headPitch ?? -0.04;
        morph(rig, "neutral", 0.2);
        morph(rig, "scared", 0.75);
        break;
      }
      case "frozen": {
        // the startle: flung upright, torch arm jerking up, the
        // other arm half-out, eyes wide (scared morph)
        arm("L", -0.15, -0.55, -0.30);
        arm("R", -0.50, 0.30, -0.90);
        curlHand(rig, "R", 0.55, 0.7, "x", -1, 0.45);
        lean = -0.07;
        headPitch = s.headPitch ?? -0.10;
        morph(rig, "neutral", 0);
        morph(rig, "scared", 1);
        break;
      }
      case "rail": {
        // the overseer: right hand forward-down on the platform
        // rail, left arm straight at his side, chin down (headPitch
        // comes from the state). No breath, no morph, no sway.
        arm("R", -0.50, 0.03, -0.35);
        arm("L", -0.03, -0.03, -0.06);
        lean = 0.04;
        break;
      }
      case "chalk": {
        // writing a number on a door: right arm UP-forward at door
        // height with a small scribbling oscillation, body leaned in
        arm("R", -1.62, 0.05, -0.55 + Math.sin(t * 11) * 0.045);
        arm("L", -0.06, -0.06, -0.22);
        curlHand(rig, "R", 0.62, 0.75, "x", -1, 0.45);
        lean = 0.09;
        headPitch = s.headPitch ?? -0.06;
        break;
      }
      case "give": {
        // handing something over: right arm extended at waist
        // height, palm open; used by Rina (chalk + spare keys) and
        // by Bima receiving (same arm, lighter curl)
        arm("R", -0.78, 0.05, -0.30);
        arm("L", -0.05, -0.05, -0.18);
        curlHand(rig, "R", 0.18, 0.25, "x", -1, 0.3);
        lean = 0.06;
        break;
      }
      case "pace": {
        // the NONI's pacing gait: legs glide in a slow short
        // stride, arms hang DEAD (standArms from the base), no
        // lean, no arm swing — she does not walk so much as drift
        // back and forth. Head stays level, chin a touch down.
        const p = ph * Math.PI * 2;
        const sn = Math.sin(p);
        rot(rig, "thigh_L", -0.24 * sn, 0, 0);
        rot(rig, "thigh_R", 0.24 * sn, 0, 0);
        rot(rig, "shin_L", 0.28 * Math.max(0, Math.sin(p - 2.1)), 0, 0);
        rot(rig, "shin_R", 0.28 * Math.max(0, Math.sin(p + Math.PI - 2.1)), 0, 0);
        rot(rig, "foot_L", 0.12 * sn, 0, 0);
        rot(rig, "foot_R", -0.12 * sn, 0, 0);
        this.group.position.y = (s.y ?? 0) - 0.008 * Math.abs(Math.cos(p));
        headPitch = 0.07;
        break;
      }
      case "fall": {
        // flat on his back (the group pitch is set in update):
        // arms flung out, knees bent up, scared morph held
        arm("L", -0.5, -0.9, -0.3);
        arm("R", -0.5, 0.9, -0.3);
        rot(rig, "thigh_L", -0.5, 0, 0); rot(rig, "thigh_R", -0.38, 0, 0);
        rot(rig, "shin_L", 0.55, 0, 0); rot(rig, "shin_R", 0.42, 0, 0);
        morph(rig, "neutral", 0);
        morph(rig, "scared", 0.9);
        break;
      }
      default: break; // stand
    }

    // ---- head + breath (the ghost gets neither breath nor sway) --
    if (!ghost) {
      rot(rig, "chest", Math.sin(t * 1.7) * 0.010 + lean * 0.4, 0, 0);
      rot(rig, "spine", lean * 0.6, 0, 0);
    } else {
      rot(rig, "spine", lean, 0, 0);
    }
    rot(rig, "neck", headPitch * 0.3, headYaw * 0.3, 0);
    rot(rig, "head", headPitch * 0.7, headYaw * 0.7, 0);
    // frozen / cover are held-breath statues by design (the voice
    // beat + the scare): the blink cycle yields to them
    if (!ghost && s.pose !== "frozen" && s.pose !== "cover") this.blink(tReal ?? t, s.blink ?? 5);
    this.group.updateMatrixWorld(true);
  }
}
