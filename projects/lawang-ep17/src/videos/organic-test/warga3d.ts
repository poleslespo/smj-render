// warga3d.ts — TRACK A proof actor: a generic villager built ENTIRELY
// with the organic3d kit (no episode character, not used in any
// episode). Identity kit on top of buildBody(): structured eyes with
// blink shells, swept-tube brows/mouth, a MERGED hair mass (cap +
// fringe + side/back locks as one geometry), and beveled-extrude
// sandal soles with swept straps.
// Choreography for the proof clip: walk cycle (FK gait) throughout,
// right-arm wave at 1.1–2.3 s, head turn at 2.5–4.0 s, blinks.
import * as THREE from "three";
import {
  BodyRig, buildBody, makeEye, EyeRig, sweepForm, mergeSkin, beveledPlate, std, smooth,
} from "../../lib/organic3d";

const SKIN = "#d99e6f";
const HAIR = "#17110c";
const HAIR_HI = "#2a2019";

export class WargaActor {
  rig: BodyRig;
  group: THREE.Group;
  private eyeL: EyeRig; private eyeR: EyeRig;

  constructor() {
    this.rig = buildBody({
      skin: SKIN, hair: HAIR,
      shirt: "#cfc4a5", shirtShade: "#b3a684",
      lower: "#4a3b63", lowerShade: "#372a4c",
      sleeve: "short", skirt: true,
    });
    this.group = this.rig.group;
    const head = this.rig.head;
    const face = (head as THREE.Group & { face?: THREE.Group }).face!;
    const surfZ = this.rig.headSurfZ;
    const skinM = std(SKIN, 0.8);
    const hairM = std(HAIR, 0.6);
    const hairHiM = std(HAIR_HI, 0.55);

    // ---- eyes + brows + mouth (surface jewellery on the sculpt) ----
    this.eyeL = makeEye(-1, { x: 0.072, y: 0.005, surfZ, skin: skinM, iris: "#3a2312" });
    this.eyeR = makeEye(1, { x: 0.072, y: 0.005, surfZ, skin: skinM, iris: "#3a2312" });
    face.add(this.eyeL.group, this.eyeR.group);
    for (const s of [-1, 1] as const) {
      const brow = sweepForm([
        [s * 0.110, 0.068, surfZ(s * 0.110, 0.068) + 0.004],
        [s * 0.072, 0.077, surfZ(s * 0.072, 0.077) + 0.006],
        [s * 0.036, 0.074, surfZ(s * 0.036, 0.074) + 0.006],
        [s * 0.012, 0.067, surfZ(s * 0.012, 0.067) + 0.004],
      ], [0.0095, 0.0115, 0.0115, 0.008], std("#17100b", 0.85), 12, 8);
      brow.castShadow = false;
      face.add(brow);
    }
    const mouth = sweepForm([
      [-0.032, -0.108, surfZ(-0.032, -0.108) + 0.001],
      [-0.010, -0.112, surfZ(-0.010, -0.112) + 0.002],
      [0.010, -0.112, surfZ(0.010, -0.112) + 0.002],
      [0.032, -0.108, surfZ(0.032, -0.108) + 0.001],
    ], [0.0036, 0.0044, 0.0044, 0.0036], std("#8a5a44", 0.8), 12, 8);
    mouth.castShadow = false;
    face.add(mouth);

    // ---- hair mass: cap + fringe + side locks, MERGED to one mesh --
    // Locks are seated ON the sculpt surface via surfZ (the v1 fringe
    // used eyeballed z values and sank inside the head; the v1 back
    // locks poked through the cap silhouette and were removed — the
    // cap itself covers the back).
    const R = 0.215;
    const parts: THREE.BufferGeometry[] = [];
    const cap = new THREE.SphereGeometry(R * 1.03, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.38);
    cap.scale(1.0, 1.06, 0.98); cap.translate(0, 0.016, -0.004);
    parts.push(cap);
    const lockGeo = (pts: [number, number, number][], radii: number[], hi = false) => {
      const m = sweepForm(pts, radii, hi ? hairHiM : hairM, 18, 9);
      return m.geometry;
    };
    // fringe rides ON the cap surface (cap ≈ surfZ × 1.03 + offset),
    // so the locks — not the cap's raw rim — draw the hairline
    const onFace = (x: number, y: number): [number, number, number] => [x, y, surfZ(x, y) * 1.035 + 0.008];
    parts.push(lockGeo([ // fringe sweep across the hairline
      onFace(-0.125, 0.150), onFace(-0.045, 0.168), onFace(0.050, 0.162), onFace(0.130, 0.142),
    ], [0.031, 0.037, 0.036, 0.028], true));
    for (const s of [-1, 1] as const) {
      parts.push(lockGeo([
        [s * 0.182, 0.105, 0.048], [s * 0.204, 0.038, -0.002], [s * 0.195, -0.024, -0.048],
      ], [0.034, 0.036, 0.026]));
    }
    const hair = mergeSkin(parts, hairM);
    hair.position.set(0, 0.125, 0);
    head.add(hair);

    // ---- sandals: beveled sole + swept strap on each foot -----------
    for (const ankle of [this.rig.ankleL, this.rig.ankleR]) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.0);
      shape.bezierCurveTo(0.048, 0.01, 0.052, 0.07, 0.046, 0.13);
      shape.bezierCurveTo(0.040, 0.20, 0.026, 0.235, 0.0, 0.24);
      shape.bezierCurveTo(-0.026, 0.235, -0.040, 0.20, -0.046, 0.13);
      shape.bezierCurveTo(-0.052, 0.07, -0.048, 0.01, 0, 0.0);
      const sole = beveledPlate(shape, 0.010, 0.005, std("#3a2a1a", 0.8));
      sole.geometry.rotateX(Math.PI / 2);
      sole.position.set(0, -0.052, -0.062);
      ankle.add(sole);
      const strap = sweepForm(
        [[-0.046, -0.006, 0.052], [0, 0.020, 0.070], [0.046, -0.006, 0.052]],
        [0.0075, 0.0085, 0.0075], std("#2c1f12", 0.75), 14, 8);
      ankle.add(strap);
    }
  }

  /** Diagnostic: park both lids at an absolute rotation (proof only). */
  debugLid(angle: number) {
    this.eyeL.lid.rotation.x = angle;
    this.eyeR.lid.rotation.x = angle;
  }

  /** Neutral standing pose (the stills). */
  poseStill() {
    const r = this.rig;
    r.shoulderL.rotation.set(0.05, 0, -0.11);
    r.shoulderR.rotation.set(0.05, 0, 0.11);
    r.elbowL.rotation.set(-0.16, 0, 0);
    r.elbowR.rotation.set(-0.16, 0, 0);
    r.head.rotation.set(0, 0, 0);
    this.eyeL.setBlink(0); this.eyeR.setBlink(0);
  }

  /** Proof-clip choreography at 30 fps. */
  update(frame: number) {
    const r = this.rig;
    const t = frame / 30;
    const p = t * Math.PI * 2 * 0.85; // walk phase
    const s = Math.sin(p), c = Math.cos(p);
    // gait (FK): thigh swing (kept inside the sarong's flare),
    // knee fold peaking mid-swing, ankle compensation
    r.hipL.rotation.x = -0.36 * s;
    r.hipR.rotation.x = 0.36 * s;
    r.kneeL.rotation.x = 0.06 + 0.90 * Math.pow(Math.max(0, c), 1.5);
    r.kneeR.rotation.x = 0.06 + 0.90 * Math.pow(Math.max(0, -c), 1.5);
    r.ankleL.rotation.x = -(r.hipL.rotation.x + r.kneeL.rotation.x) * 0.72;
    r.ankleR.rotation.x = -(r.hipR.rotation.x + r.kneeR.rotation.x) * 0.72;
    // body: bob, sway, counter-rotation, slight forward lean
    r.group.position.y = 0.020 * Math.abs(Math.sin(p + 0.4));
    r.torso.rotation.set(0.045, 0.06 * s, 0.045 * s);
    // left arm: natural counter-swing
    r.shoulderL.rotation.set(0.38 * s, 0, -0.11);
    r.elbowL.rotation.set(-0.22 - 0.10 * Math.max(0, -s), 0, 0);
    // right arm: swing, overridden by the wave at 1.1–2.3 s
    const env = smooth((t - 1.1) / 0.25) * (1 - smooth((t - 2.05) / 0.25));
    r.shoulderR.rotation.set(
      -0.38 * s * (1 - env),
      0,
      0.11 * (1 - env) + env * 2.30,
    );
    r.elbowR.rotation.set(
      (-0.22 - 0.10 * Math.max(0, s)) * (1 - env),
      0,
      env * (0.55 + 0.45 * Math.sin(t * 13)),
    );
    // head turn: to his left at 2.5–3.2 s, back, slight right at 3.4–4.0
    const turnL = smooth((t - 2.5) / 0.3) * (1 - smooth((t - 3.1) / 0.3));
    const turnR = smooth((t - 3.35) / 0.3) * (1 - smooth((t - 3.85) / 0.25));
    r.head.rotation.set(0.03, 0.55 * turnL - 0.30 * turnR, 0.02 * s);
    // blinks at ~0.7 s, ~1.9 s, ~3.1 s (7-frame pulses)
    let blink = 0;
    for (const bt of [0.7, 1.9, 3.1]) {
      const d = Math.abs(t - bt);
      if (d < 0.12) blink = Math.max(blink, 1 - d / 0.12);
    }
    this.eyeL.setBlink(blink); this.eyeR.setBlink(blink);
  }
}
