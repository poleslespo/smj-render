// The ANTU BANYU as REAL 3D geometry — folklore canon (script's
// research guards): a water being of Sungai Musi, part human, part
// small ape — a body of long thick FUR, very long black SLIMY hair,
// a PROTRUDING muzzle (mulut monyong) with sharp teeth, LONG NAILS;
// wet, slime-sheened, fishy. The folklore's gore detail is BANNED
// and absent: the horror is behavioural — it holds the line, plays
// the fisherman, and surfaces WITHOUT A SOUND a hand's breadth from
// his face.
// Readability (standing rule): at a glance it must read as a wet,
// furred, long-haired FACE rising out of the river with one
// long-nailed hand — muzzle forward, amber eyes open, hair a single
// dripping MASS (never strands), nails pale and long.
// It does NOT blink (fixed open lids, like the Ep.14 ghosts). Its
// origin sits ON the water surface: parts below y 0 are under the
// opaque river plane and hidden from any above-water camera.
// Poses: "surface" (the jumpscare: head + shoulders + the gripping
// arm above the surface), "rise" (head only, low — the almost-seen
// beats), "hand" (ONLY the forearm + long-nailed hand break the
// surface, gripping the line — L19–L23 seen from above/behind).
// Local space: +Z = facing, origin at the waterline.
import * as THREE from "three";

export type AntuPose = "surface" | "rise" | "hand";
export type AntuState = {
  x: number; z: number; yaw: number; pose: AntuPose;
  /** local target of the gripping hand (surface/hand poses). */
  hand?: [number, number, number];
  headYaw?: number; headPitch?: number;
  /** extra rise of the whole body out of the water (the jumpscare
   *  rides HIGH: chest clear of the surface, face up at Rizal). */
  lift?: number;
};

const FUR = "#241c14";        // wet black-brown fur
const FUR2 = "#322619";
const SKIN = "#57493a";       // slimy grey-brown face skin
const HAIR = "#0d0f0c";       // wet black hair mass
const NAIL = "#d8cfb4";       // pale long nails
const TEETH = "#e8e2d2";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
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

const R = 0.21;
const headGeo = () => {
  // a heavy-browed, long-faced head: longer than a human's, the
  // lower face drawn forward into the muzzle base.
  const g = new THREE.SphereGeometry(R, 44, 30);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.10; v.z *= 0.98;
    if (ny < 0.1 && v.z > 0) {
      const k = Math.pow(0.1 - ny, 1.3);
      v.z *= 1 + 0.38 * k;                 // the face juts forward
      v.y -= 0.02 * k;
    }
    if (ny < -0.4) v.x *= 1 - 0.10 * (-ny - 0.4); // jaw narrows under the muzzle
    if (ny > 0.35 && v.z > 0) v.z *= 1 + 0.05 * (ny - 0.35); // brow shelf
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};

export class AntuActor3D {
  group = new THREE.Group();
  private body = new THREE.Group();   // everything that rises/sinks
  private headG = new THREE.Group();
  private upArm: THREE.Mesh;
  private foreArm: THREE.Mesh;
  private handG = new THREE.Group();

  constructor() {
    const fur = std(FUR, 0.95);
    const fur2 = std(FUR2, 0.95);
    const skin = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.28 }); // wet sheen
    const hairM = new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.35 }); // dripping wet

    // ---- shoulders / upper chest: a furred mass at the waterline --
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.30, 24, 16), fur);
    chest.scale.set(1.25, 0.62, 0.95);
    chest.position.set(0, -0.02, 0);
    chest.castShadow = true;
    this.body.add(chest);
    for (const s of [-1, 1]) {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 12), fur2);
      sh.scale.set(1, 0.85, 1);
      sh.position.set(s * 0.27, 0.06, 0);
      sh.castShadow = true;
      this.body.add(sh);
    }

    // ---- head -------------------------------------------------------
    this.headG.position.set(0, 0.30, 0.01);
    const head = new THREE.Mesh(headGeo(), skin);
    head.position.set(0, 0.10, 0);
    head.castShadow = true;
    this.headG.add(head);
    const H = new THREE.Group();
    H.position.set(0, 0.10, 0);
    this.headG.add(H);
    // the MUZZLE (mulut monyong): a forward snout mass + dark mouth +
    // a row of small sharp teeth (canon) — no gore, just teeth.
    {
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 14), skin);
      snout.scale.set(0.95, 0.62, 1.25);
      snout.position.set(0, -0.075, 0.155);
      snout.castShadow = true;
      H.add(snout);
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.016, 0.02),
        new THREE.MeshStandardMaterial({ color: "#120c08", roughness: 0.6 }));
      mouth.position.set(0, -0.105, 0.245);
      H.add(mouth);
      for (let i = 0; i < 5; i++) { // upper teeth: small pale cones
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.0075, 0.028, 6), std(TEETH, 0.4));
        tooth.rotation.x = Math.PI;
        tooth.position.set(-0.042 + i * 0.021, -0.118, 0.246);
        H.add(tooth);
      }
      for (const s of [-1, 1]) { // the two long canines
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.010, 0.045, 6), std(TEETH, 0.4));
        fang.rotation.x = Math.PI;
        fang.position.set(s * 0.052, -0.122, 0.244);
        H.add(fang);
      }
      // nostrils: two dark pits on the snout top
      for (const s of [-1, 1]) {
        const n = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8),
          new THREE.MeshStandardMaterial({ color: "#0e0a06", roughness: 0.5 }));
        n.scale.set(1, 0.5, 1);
        n.position.set(s * 0.032, -0.028, 0.238);
        H.add(n);
      }
    }
    // eyes: AMBER, wide, NO blink (fixed lids) — deep-set under the
    // brow shelf, with a wet highlight.
    for (const s of [-1, 1]) {
      const ex = s * 0.076, ey = 0.028;
      const ez = 0.175;
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.036, 22, 16),
        new THREE.MeshStandardMaterial({ color: "#ddd6c2", roughness: 0.3 }));
      white.scale.set(0.98, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.006);
      H.add(white);
      // NOTE (Fase A smoke check): a glossy iris under the orange
      // MAGRIB key blooms into a saturated RED dot — and red eyes
      // belong to the pocong ONLY. The iris is therefore near-matte
      // with a dull amber emissive: it reads GOLD, never red, and
      // never blooms.
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.029, 20, 14),
        new THREE.MeshStandardMaterial({ color: "#d9a83e", roughness: 0.6, emissive: "#7a5212", emissiveIntensity: 0.55 }));
      iris.scale.set(1, 1.05, 0.4);
      iris.position.set(ex, ey, ez + 0.010);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.013, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#0a0603", roughness: 0.25 }));
      pupil.scale.set(1, 1.1, 0.35);
      pupil.position.set(ex, ey, ez + 0.017);
      H.add(pupil);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.0042, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.9, 0.9), fog: false }));
      hl.position.set(ex - s * 0.008, ey + 0.011, ez + 0.022);
      H.add(hl);
      // fixed brow shelf shadow mass over each eye (fur)
      const brow = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), fur);
      brow.scale.set(1.15, 0.42, 0.7);
      brow.position.set(ex, ey + 0.052, ez - 0.012);
      H.add(brow);
      // ear: small, furred, at the side
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), fur);
      ear.scale.set(0.4, 0.75, 0.6);
      ear.position.set(s * 0.20, 0.01, 0.0);
      H.add(ear);
    }
    // HAIR = ONE LONG WET MASS: crown hood + two side falls + a long
    // back fall that reaches the water — a single dripping silhouette.
    {
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.228, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.60), hairM);
      hood.scale.set(1.0, 1.08, 1.0);
      hood.position.set(0, 0.022, -0.016);
      hood.rotation.x = -0.10;
      hood.castShadow = true;
      H.add(hood);
      for (const s of [-1, 1]) {
        const fall = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), hairM);
        fall.scale.set(0.45, 1.65, 0.85);
        fall.position.set(s * 0.20, -0.16, -0.03);
        fall.castShadow = true;
        H.add(fall);
      }
      const backFall = new THREE.Mesh(new THREE.SphereGeometry(0.175, 20, 14), hairM);
      backFall.scale.set(0.98, 1.55, 0.52);
      backFall.position.set(0, -0.17, -0.135);
      backFall.castShadow = true;
      H.add(backFall);
      // slime gloss blobs on the hair (wet reading)
      for (const [sx, sy, sz] of [[-0.12, 0.16, 0.10], [0.14, 0.10, 0.06], [0.02, 0.20, -0.08]] as const) {
        const blob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8),
          new THREE.MeshStandardMaterial({ color: "#5c6636", roughness: 0.1 }));
        blob.scale.set(1, 0.5, 1);
        blob.position.set(sx, sy, sz);
        H.add(blob);
      }
    }
    this.body.add(this.headG);

    // ---- the gripping arm: furred tubes + a long-nailed hand --------
    this.upArm = seg(0.062, 0.048, fur);
    this.foreArm = seg(0.044, 0.032, fur2);
    this.body.add(this.upArm, this.foreArm);
    {
      // palm + four long fingers, each tipped with a PALE LONG NAIL,
      // curled as if around a fishing line.
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.042, 0.020, 0.058);
      palm.castShadow = true;
      this.handG.add(palm);
      for (let i = 0; i < 4; i++) {
        const fx = -0.030 + i * 0.020;
        const finger = seg(0.009, 0.006, skin);
        const base = new THREE.Vector3(fx, -0.004, 0.045);
        const tip = new THREE.Vector3(fx * 0.8, -0.045, 0.075);
        aim(finger, base, tip);
        this.handG.add(finger);
        const nail = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.045, 6), std(NAIL, 0.35));
        nail.position.copy(tip).add(new THREE.Vector3(0, -0.018, 0.016));
        nail.rotation.x = Math.PI * 0.78;
        nail.castShadow = true;
        this.handG.add(nail);
      }
      const thumb = seg(0.010, 0.007, skin);
      aim(thumb, new THREE.Vector3(0.042, -0.002, 0.01), new THREE.Vector3(0.030, -0.038, 0.05));
      this.handG.add(thumb);
    }
    this.body.add(this.handG);

    this.group.add(this.body);
    this.group.visible = false;
  }

  update(s: AntuState) {
    this.group.visible = true;
    this.group.position.set(s.x, 0, s.z);
    this.group.rotation.y = s.yaw;

    // vertical staging per pose: the waterline hides the rest
    let sink = 0; // how far the whole body rides DOWN
    if (s.pose === "rise") sink = 0.16;
    if (s.pose === "hand") sink = 0.62;
    this.body.position.y = -sink + (s.lift ?? 0);
    this.headG.rotation.y = s.headYaw ?? 0;
    this.headG.rotation.x = s.headPitch ?? 0.02;

    // the gripping arm, in BODY-local space (the arm meshes are
    // children of `body`, which carries the sink). s.hand is given
    // in GROUP space (y = height above the water), so convert:
    // body-local y = group y + sink.
    const shL = new THREE.Vector3(0.27, 0.10, 0.02);
    const lift = s.lift ?? 0;
    const hdL = s.hand
      ? new THREE.Vector3(s.hand[0], s.hand[1] + sink - lift, s.hand[2])
      : new THREE.Vector3(0.30, 0.16 + sink - lift, 0.42);
    const elL = new THREE.Vector3().lerpVectors(shL, hdL, 0.5)
      .add(new THREE.Vector3(0.06, -0.10, -0.02));
    aim(this.upArm, shL, elL);
    aim(this.foreArm, elL, hdL);
    this.handG.position.copy(hdL);
    this.group.updateMatrixWorld(true);
  }
}
