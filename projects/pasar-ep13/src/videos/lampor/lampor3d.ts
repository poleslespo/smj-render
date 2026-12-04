// The LAMPOR procession as REAL 3D geometry — a flying funeral bier
// (keranda) on two long bamboo poles, carried by four tall DARK
// bearers. Canon (folklore, researched for the script): the bearers
// are never clearly seen — so by design they are draped figures in
// near-black cloth, heads bowed under a hood, and where a face should
// be there is only a flat black void: NO facial features at all (the
// darkness is the design, not a missing face — the exact opposite of
// the headed actors' structured-face rule, and deliberate).
// The keranda reads at a glance: bamboo poles with node rings, a woven
// tikar platform, white cloth draped at its sides. EMPTY it flies high
// and light with only a folded cloth aboard; LOADED it flies LOW, the
// bearers stooped, and a tied white SHROUD lies on the platform — the
// passenger it came for (script beats L17 vs L21/L26).
// BearerSolo is the same figure alone — the L24 jumpscare: already
// standing in front of Galih's face when he looks up.
// Local space: +Z = facing/travel, origin at the ground under the figure.
import * as THREE from "three";

const ROBE = "#14151b";
const ROBE2 = "#17141d";
const VOID = "#020203";
const HAND = "#8f8a80";          // pale grey hands on the poles
const BAMBOO = "#b99b5f";
const BAMBOO_SH = "#8a6f3e";
const CLOTH = "#ddd5bf";         // kafan white, true colour
const STRING = "#7a6748";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });

/** a unit cylinder (spans y 0..-1) re-aimed from -> to: a limb segment. */
const seg = (r0: number, r1: number, mat: THREE.Material) => {
  const g = new THREE.CylinderGeometry(r1, r0, 1, 12);
  g.translate(0, -0.5, 0);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};
const DOWN = new THREE.Vector3(0, -1, 0);
const aim = (m: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3) => {
  const d = new THREE.Vector3().subVectors(to, from);
  const len = Math.max(0.001, d.length());
  m.position.copy(from);
  m.quaternion.setFromUnitVectors(DOWN, d.normalize());
  m.scale.set(1, len, 1);
};

// ---------------- one bearer ----------------
type BearerRig = {
  group: THREE.Group;
  upper: THREE.Group;            // stoops as one piece above the hem
  headG: THREE.Group;
  shinL: THREE.Mesh; shinR: THREE.Mesh;
  footL: THREE.Mesh; footR: THREE.Mesh;
  upL: THREE.Mesh; foreL: THREE.Mesh; handL: THREE.Group;
  upR: THREE.Mesh; foreR: THREE.Mesh; handR: THREE.Group;
};

const buildBearer = (mat: THREE.Material): BearerRig => {
  const group = new THREE.Group();
  const upper = new THREE.Group();
  group.add(upper);
  // robe: a long draped lathe, hem at y 0.12 (the shins emerge below)
  const prof: THREE.Vector2[] = [
    new THREE.Vector2(0.02, 0.12), new THREE.Vector2(0.205, 0.12), new THREE.Vector2(0.215, 0.3),
    new THREE.Vector2(0.185, 0.8), new THREE.Vector2(0.178, 1.2), new THREE.Vector2(0.205, 1.42),
    new THREE.Vector2(0.15, 1.52), new THREE.Vector2(0.088, 1.57),
  ];
  const robe = new THREE.Mesh(new THREE.LatheGeometry(prof, 22), mat);
  robe.castShadow = true;
  upper.add(robe);
  // shoulder drape: a dark cloth cone over the shoulders and hood base.
  // Its top rim stays LOW and NARROW (r 0.085 at y 1.565) — an earlier,
  // taller drape (rim r 0.10 at y 1.62) swallowed the head sphere and
  // buried the void disc inside the cone, so the figure read as one
  // grey mass with no face at all (user verdict on the S2 still).
  const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.295, 0.30, 18, 1, true), mat);
  drape.position.set(0, 1.415, 0);
  drape.castShadow = true;
  upper.add(drape);
  // head: hooded, held HIGH clear of the drape — a dark sphere with a
  // FLAT BLACK VOID for a face, framed by a cloth rim ring so the
  // opening reads instantly as a hood with nobody inside it.
  const headG = new THREE.Group();
  headG.position.set(0, 1.66, 0.03);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 16), mat);
  hood.scale.set(1, 1.14, 1.04);
  hood.castShadow = true;
  headG.add(hood);
  const voidDisc = new THREE.Mesh(new THREE.CircleGeometry(0.135, 20),
    new THREE.MeshBasicMaterial({ color: VOID, fog: false }));
  voidDisc.scale.set(1, 1.18, 1);
  voidDisc.position.set(0, -0.05, 0.146);
  voidDisc.rotation.x = 0.10;
  headG.add(voidDisc);
  const hoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.144, 0.02, 8, 24),
    std("#26232e", 1.0));
  hoodRim.scale.set(1, 1.18, 1);
  hoodRim.position.set(0, -0.05, 0.140);
  hoodRim.rotation.x = 0.10;
  hoodRim.castShadow = true;
  headG.add(hoodRim);
  upper.add(headG);
  // arms: robe sleeves + pale hands
  const mkArm = () => {
    const up = seg(0.052, 0.040, mat);
    const fore = seg(0.036, 0.027, mat);
    const hand = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), std(HAND, 0.85));
    palm.scale.set(0.034, 0.016, 0.05);
    palm.castShadow = true;
    hand.add(palm);
    upper.add(up, fore, hand);
    return { up, fore, hand };
  };
  const aL = mkArm(), aR = mkArm();
  // shins + feet below the hem (they step slowly, skimming the ground)
  const shinL = seg(0.040, 0.030, mat), shinR = seg(0.040, 0.030, mat);
  const footGeo = new THREE.BoxGeometry(0.075, 0.03, 0.21);
  const footL = new THREE.Mesh(footGeo, mat); footL.castShadow = true;
  const footR = new THREE.Mesh(footGeo, mat); footR.castShadow = true;
  group.add(shinL, shinR, footL, footR);
  return {
    group, upper, headG, shinL, shinR, footL, footR,
    upL: aL.up, foreL: aL.fore, handL: aL.hand,
    upR: aR.up, foreR: aR.fore, handR: aR.hand,
  };
};

const poseArmB = (b: BearerRig, side: -1 | 1, target: THREE.Vector3) => {
  const up = side < 0 ? b.upL : b.upR, fore = side < 0 ? b.foreL : b.foreR, hand = side < 0 ? b.handL : b.handR;
  const sh = new THREE.Vector3(side * 0.175, 1.44, 0.01);
  const elbow = new THREE.Vector3().lerpVectors(sh, target, 0.52)
    .add(new THREE.Vector3(side * 0.045, -0.03, -0.02));
  aim(up, sh, elbow);
  aim(fore, elbow, target);
  hand.position.copy(target);
};

/** animate one bearer. gripIn: the inner hand holds the pole at this
 *  local target (null = both arms hang, the solo/jumpscare figure). */
const animateBearer = (b: BearerRig, t: number, phase: number, stoop: number,
  gripIn: { side: -1 | 1; at: THREE.Vector3 } | null, bow = 0.42) => {
  b.upper.rotation.x = stoop;
  b.headG.rotation.x = bow + Math.sin(t * 0.9 + phase * 3.1) * 0.02;
  const cyc = phase * Math.PI * 2;
  for (const [shin, foot, sx, off] of [
    [b.shinL, b.footL, -1, Math.PI], [b.shinR, b.footR, 1, 0],
  ] as const) {
    const c = cyc + off;
    const az = Math.sin(c) * 0.15, ay = 0.055 + Math.max(0, Math.cos(c)) * 0.075;
    const knee = new THREE.Vector3(sx * 0.085, 0.52, az * 0.35);
    const ankle = new THREE.Vector3(sx * 0.088, ay, az);
    aim(shin, knee, ankle);
    foot.position.set(ankle.x, Math.max(0.018, ankle.y - 0.03), ankle.z + 0.03);
  }
  if (gripIn) {
    poseArmB(b, gripIn.side, gripIn.at);
    const outSide = (gripIn.side * -1) as -1 | 1;
    poseArmB(b, outSide, new THREE.Vector3(outSide * 0.235, 0.78 + Math.sin(t * 1.3 + phase) * 0.008, 0.02));
  } else {
    poseArmB(b, -1, new THREE.Vector3(-0.235, 0.80, 0.10));
    poseArmB(b, 1, new THREE.Vector3(0.235, 0.80, 0.10));
  }
};

// ---------------- the procession ----------------
export type LamporState = {
  x: number; z: number; yaw: number;
  /** true once it carries its passenger: flies LOW, bearers stooped,
   *  the tied shroud aboard. false = empty: high, light, folded cloth. */
  loaded?: boolean;
  /** hover height of the bearers' feet above the ground (default:
   *  0.48 empty / 0.20 loaded). */
  floatY?: number;
  /** gait phase 0..1 — advance it while the procession moves. */
  phase?: number;
  /** ambient sway 0..1 (0 freezes the group — the designed hening). */
  sway?: number;
};

export class LamporGroup {
  group = new THREE.Group();
  private bearers: BearerRig[] = [];
  private shroudG = new THREE.Group();
  private emptyG = new THREE.Group();

  constructor() {
    const mats = [std(ROBE, 1.0), std(ROBE2, 1.0), std(ROBE, 1.0), std(ROBE2, 1.0)];
    // bearers: front pair (z +1.75), back pair (z −1.75), poles between
    for (const [bx, bz] of [[-0.62, 1.75], [0.62, 1.75], [-0.62, -1.75], [0.62, -1.75]] as const) {
      const b = buildBearer(mats[this.bearers.length]);
      b.group.position.set(bx, 0, bz);
      this.group.add(b.group);
      this.bearers.push(b);
    }
    const bamboo = std(BAMBOO, 0.8), bambooSh = std(BAMBOO_SH, 0.85);
    // the two pikulan poles (y 1.47: shoulder height of the bearers)
    for (const s of [-1, 1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 4.9, 10), bamboo);
      pole.rotation.x = Math.PI / 2;
      pole.position.set(s * 0.55, 1.47, 0);
      pole.castShadow = true;
      this.group.add(pole);
      for (const nz of [-1.9, -0.65, 0.65, 1.9]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.007, 6, 12), bambooSh);
        ring.position.set(s * 0.55, 1.47, nz);
        this.group.add(ring);
      }
    }
    // cross slats + the woven platform (tikar: striped canvas)
    const tikar = new THREE.MeshStandardMaterial({ color: "#a8895a", roughness: 0.95 });
    for (const cz of [-1.05, -0.35, 0.35, 1.05]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.035, 0.09), bambooSh);
      slat.position.set(0, 1.415, cz);
      this.group.add(slat);
    }
    const plat = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 2.5), tikar);
    plat.position.set(0, 1.45, 0);
    plat.castShadow = true;
    this.group.add(plat);
    // white cloth draped over both long sides of the bier
    for (const s of [-1, 1]) {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.30, 2.3), std(CLOTH, 0.95));
      drape.position.set(s * 0.52, 1.33, 0);
      this.group.add(drape);
    }
    // LOADED: the tied shroud lying on the platform
    {
      const cloth = std(CLOTH, 0.95), string = std(STRING, 0.85);
      const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), cloth);
      body.scale.set(0.295, 0.21, 1.02);
      body.position.set(0, 1.62, 0);
      body.castShadow = true;
      this.shroudG.add(body);
      const headB = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), cloth);
      headB.position.set(0, 1.66, 0.98);
      this.shroudG.add(headB);
      const footT = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 10), cloth);
      footT.scale.set(1, 0.9, 1.3);
      footT.position.set(0, 1.60, -1.0);
      this.shroudG.add(footT);
      for (const tz of [0.68, 0.0, -0.68]) {
        // the tie wraps the shroud's ELLIPTICAL cross-section (x half
        // 0.295, y half 0.21): ring radius 0.30 squashed to 0.72 in y —
        // a round small ring would sink into the cloth and read as
        // handles poking out of the top.
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.017, 8, 22), string);
        tie.position.set(0, 1.62, tz);
        tie.scale.set(1, 0.72, 1);
        this.shroudG.add(tie);
      }
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), string);
      knot.position.set(0, 1.86, 1.06);
      this.shroudG.add(knot);
      this.group.add(this.shroudG);
    }
    // EMPTY: only a folded white cloth + a small pillow block aboard
    {
      const cloth = std(CLOTH, 0.95);
      const fold = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.045, 2.05), cloth);
      fold.position.set(0, 1.505, 0);
      fold.castShadow = true;
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.3), cloth);
      pillow.position.set(0, 1.53, 0.95);
      this.emptyG.add(fold, pillow);
      this.group.add(this.emptyG);
    }
    this.group.visible = false;
  }

  update(s: LamporState, t: number) {
    this.group.visible = true;
    const loaded = !!s.loaded;
    const sway = s.sway ?? 1;
    const floatY = s.floatY ?? (loaded ? 0.20 : 0.48);
    this.group.position.set(s.x, floatY + Math.sin(t * 1.05) * 0.022 * sway, s.z);
    this.group.rotation.set(
      Math.sin(t * 0.63) * 0.008 * sway,
      s.yaw,
      Math.sin(t * 0.82) * 0.018 * sway,
    );
    this.shroudG.visible = loaded;
    this.emptyG.visible = !loaded;
    const stoop = loaded ? 0.20 : 0.09;
    const ph = s.phase ?? 0;
    // diagonal pairs step together, like real bearers sharing a load
    const offs = [0, 0.5, 0.5, 0];
    this.bearers.forEach((b, i) => {
      const inner = (b.group.position.x < 0 ? 1 : -1) as -1 | 1;
      animateBearer(b, t, ph + offs[i], stoop, {
        side: inner,
        at: new THREE.Vector3(inner * -0.07, 1.47, 0.18),
      });
    });
    this.group.updateMatrixWorld(true);
  }

  /** world position of the keranda's centre (focus/light reference). */
  centreWorld(out: THREE.Vector3) {
    return out.setFromMatrixPosition(this.group.matrixWorld).setY(out.y + 1.55);
  }
}

// ---------------- the solo bearer (L24 jumpscare) ----------------
export type BearerState = {
  x: number; z: number; y?: number; yaw: number;
  /** "loom": arms a little raised and open, hood lifted a fraction —
   *  the jumpscare frame. "stand": arms hanging, head deep-bowed. */
  pose?: "stand" | "loom";
  tremble?: number;
};

export class BearerSolo {
  group = new THREE.Group();
  private rig: BearerRig;

  constructor() {
    this.rig = buildBearer(std(ROBE, 1.0));
    this.group.add(this.rig.group);
    // a fraction larger than a man — it towers over Galih in the frame
    this.group.scale.setScalar(1.09);
    this.group.visible = false;
  }

  update(s: BearerState, t: number) {
    this.group.visible = true;
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    if (s.tremble) {
      this.group.position.x += Math.sin(t * 29) * 0.004 * s.tremble;
    }
    const loom = s.pose === "loom";
    // loom: the hood is nearly LEVEL (bow 0.05) so the void faces Galih
    // and the camera head-on — a bowed head hid the face and the figure
    // stopped reading as a person (user verdict on the S2 still).
    animateBearer(this.rig, t, 0.13, loom ? 0.05 : 0.10, null, loom ? 0.05 : 0.46);
    if (loom) { // arms open wider, hands clear of the robe silhouette
      poseArmB(this.rig, -1, new THREE.Vector3(-0.34, 1.05, 0.26));
      poseArmB(this.rig, 1, new THREE.Vector3(0.34, 1.05, 0.26));
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the hood's void (focus reference). */
  voidWorld(out: THREE.Vector3) {
    return this.rig.headG.getWorldPosition(out);
  }
}
