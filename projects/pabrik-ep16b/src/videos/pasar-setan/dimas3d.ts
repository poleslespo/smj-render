// Dimas as REAL 3D geometry — built on the Ep.12 galih3d.ts system
// (the user's approved in-scene actor pattern): modelled volume,
// structured eyes with real blink shells, a neck that turns, arms aimed
// per pose, and legs driven by two-bone IK to explicit foot targets —
// he WALKS, he does not glide, and every pose is grounded (the Ep.10 v4
// grounding rule: feet first, hips solved from them).
// Dimas: hiker ±26, the STOCKIER build of the group — torso lathe radii
// ×1.12 over the base actor, broad shoulders, waist a touch lower,
// group scale 0.97. Army-green jacket as ONE lathe volume, dark
// trousers, hiking boots. NO carrier (he is the photographer) — a small
// rigid SLING BAG rides at his left hip instead. His CURLY HAIR is a
// MASS, not strands (the user's new standing rule): a cluster of small
// spheres fused into one readable curly volume over the top and sides
// of the head — lock() strands are FORBIDDEN for his hair (brows and
// mouth still use lock()).
// Phone in his right hand: dark slab, bright screen, and a bright
// FLASH DISC on the phone's upper back (the galih phone pattern,
// expanded) — the flash source for the L13 group photo.
// Poses: stand (relaxed, phone low in the right hand), walk (steady
// stride IK), selfie (L13 — right arm FULLY EXTENDED forward-up,
// phone turned back toward the group, head turned up to the phone,
// ready-to-shoot expression; this is the pose the trio photo uses),
// frozen (startle, eyes wide), foto (phone held two-handed at his
// chest, head bowed reviewing the shot he just took).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt13 } from "./cast13";

export type DimasPose = "stand" | "walk" | "selfie" | "frozen" | "foto";
export type DimasState = {
  x: number; z: number; y?: number; yaw: number; pose: DimasPose;
  phase?: number; tremble?: number;
  headYaw?: number; headPitch?: number; blink?: number;
  /** per-shot override of the right-hand target (torso space). */
  handR?: [number, number, number];
};

const SKIN = "#b57e4c";
const HAIR = "#120d09";          // curly mass, near-black
const JACKET = "#4a6741";        // army green, true colour
const JACKET_SH = "#38503a";
const TROUSER = "#2c2f33";
const SHOE = "#4a3826";          // hiking boot brown
const SHOE_SOLE = "#241c14";
const BAG = "#57462c";           // rigid sling bag, worn canvas brown
const BAG_SH = "#42341f";
const INK = "#1d130c";
const IRIS = "#2e1c0e";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** tapered swept tube along a curve (brows, mouth — NEVER his hair). */
const lock = (pts: [number, number, number][], radii: number[], mat: THREE.Material, seg = 22, radial = 10) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const c = curve.getPointAt(u);
    const fr = u * (radii.length - 1), i0 = Math.min(radii.length - 2, Math.floor(fr));
    const r = radii[i0] + (radii[i0 + 1] - radii[i0]) * (fr - i0);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const nx = Math.cos(a), ny = Math.sin(a);
      pos.push(c.x + (N.x * nx + B.x * ny) * r, c.y + (N.y * nx + B.y * ny) * r, c.z + (N.z * nx + B.z * ny) * r);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};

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

/** sculpted head: young man (galih3d pattern) — clean jaw, slight brow ridge. */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.04; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.13 * k;
      v.z *= 1 - 0.05 * k;
      if (ny > -0.62 && ny < -0.2) v.x *= 1 + 0.02;
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.02 * (ny - 0.25);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.04, c = R * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; sleeve: THREE.Mesh | null; hand: THREE.Group };

export class DimasActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();          // origin at the waist
  private headG = new THREE.Group();          // neck pivot
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private belt: THREE.Mesh;
  private phoneG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.8);
    const jacket = std(JACKET, 0.95), jacketSh = std(JACKET_SH, 0.95);
    const hairM = std(HAIR, 0.65);
    const trouser = std(TROUSER, 0.95);
    // stockier + slightly shorter read: the whole figure at 0.97
    this.group.scale.setScalar(0.97);

    // ================= legs (posed per-frame by IK) ===================
    // thicker limbs for the berisi build
    this.thighL = seg(0.072, 0.056, trouser); this.thighR = seg(0.072, 0.056, trouser);
    this.shinL = seg(0.052, 0.04, trouser); this.shinR = seg(0.052, 0.04, trouser);
    const shoe = (g: THREE.Group) => {
      // hiking boot: chunky dark sole, brown toe + upper, ankle cuff
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.034, 0.25), std(SHOE_SOLE, 0.7));
      sole.position.set(0, 0.017, 0.035); sole.castShadow = true;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), std(SHOE, 0.75));
      toe.scale.set(1.0, 0.55, 1.3); toe.position.set(0, 0.036, 0.135);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), std(SHOE, 0.8));
      upper.scale.set(0.95, 0.62, 1.5); upper.position.set(0, 0.05, 0.03);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.05, 12), std(SHOE_SOLE, 0.85));
      cuff.position.set(0, 0.075, -0.01);
      g.add(sole, toe, upper, cuff);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // belt at the waist (radius follows the ×1.12 torso)
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.197, 0.202, 0.055, 24), std("#101216", 0.7));
    this.belt.castShadow = true;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 0.012), std("#9aa2ac", 0.4));
    buckle.position.set(0, 0, 0.20);
    this.belt.add(buckle);
    this.group.add(this.belt);

    // ================= torso: army jacket, ONE lathe volume ============
    // base-actor profile radii ×1.12 (berisi), shoulders kept broad;
    // darker hem band, standing collar, dark zipper down the front.
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.195, -0.05), new THREE.Vector2(0.206, 0.1),
      new THREE.Vector2(0.222, 0.24), new THREE.Vector2(0.226, 0.33), new THREE.Vector2(0.202, 0.43),
      new THREE.Vector2(0.159, 0.485), new THREE.Vector2(0.094, 0.5),
    ];
    const jacketM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), jacket);
    jacketM.castShadow = true;
    this.torso.add(jacketM);
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.199, 0.204, 0.055, 28, 1, true), jacketSh);
    hem.position.set(0, -0.028, 0);
    this.torso.add(hem);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.112, 0.055, 20, 1, true), jacketSh);
    collar.position.set(0, 0.478, 0.002);
    this.torso.add(collar);
    const profR = (y: number) => y < 0.1 ? 0.204 : y < 0.24 ? 0.218 : y < 0.33 ? 0.223 : 0.209;
    const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.42, 0.005), std("#2c332a", 0.6));
    zipper.position.set(0, 0.20, profR(0.20) + 0.001);
    this.torso.add(zipper);
    // chest pocket flap on the left chest (hiker read, no patches/logos)
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.008), jacketSh);
    pocket.position.set(-0.115, 0.345, profR(0.345) - 0.012);
    pocket.rotation.x = -0.05;
    this.torso.add(pocket);

    // ================= sling bag at the LEFT hip (no carrier) ==========
    // small RIGID box riding on the left hip + its diagonal strap
    // crossing the chest from the right shoulder down to the bag.
    {
      const bagG = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.21, 0.095), std(BAG, 0.9));
      body.castShadow = true;
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.174, 0.09, 0.099), std(BAG_SH, 0.9));
      flap.position.set(0, 0.055, 0);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.03, 0.012), std("#9aa2ac", 0.4));
      clasp.position.set(0, 0.01, 0.052);
      bagG.add(body, flap, clasp);
      bagG.position.set(-0.255, -0.03, 0.03);
      bagG.rotation.z = 0.06;
      this.torso.add(bagG);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.66, 0.012), std(BAG_SH, 0.9));
      strap.position.set(-0.045, 0.235, 0.20);
      strap.rotation.z = 0.62;           // right shoulder -> left hip
      strap.rotation.x = -0.10;
      this.torso.add(strap);
    }

    // ================= neck + head ====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.1, 12), skin);
    neck.position.set(0, 0.47, 0);
    this.torso.add(neck);
    this.headG.position.set(0, 0.5, 0);
    const head = new THREE.Mesh(headGeo(), skin);
    head.position.set(0, 0.13, 0);
    head.castShadow = true;
    this.headG.add(head);
    const H = new THREE.Group();
    H.position.set(0, 0.13, 0);
    this.headG.add(H);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.192, -0.01, 0.002);
      H.add(ear);
    }
    // eyes: sclera + iris + pupil + highlight + blink shell (galih3d pattern)
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.07, ey = 0.0;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.033, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#f7f2e9", roughness: 0.35 }));
      white.scale.set(0.95, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.005);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 14), std(IRIS, 0.4));
      iris.scale.set(1, 1.06, 0.38);
      iris.position.set(ex, ey + 0.001, ez + 0.0115);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#120a06", roughness: 0.3 }));
      pupil.scale.set(1, 1.06, 0.35);
      pupil.position.set(ex, ey + 0.001, ez + 0.018);
      H.add(pupil);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.0038, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.2, 1.2), fog: false }));
      hl.position.set(ex - s * 0.007, ey + 0.010, ez + 0.0232);
      H.add(hl);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.0355, 0.0022, 8, 24, Math.PI * 0.6), std(INK, 0.6));
      lash.scale.set(0.97, 1.03, 1);
      lash.position.set(ex, ey + 0.004, ez + 0.009);
      lash.rotation.z = Math.PI * 0.2;
      H.add(lash);
      const shellGeo = new THREE.SphereGeometry(0.0395, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.05, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.004);
      H.add(lidG);
      const browPts: [number, number, number][] = [
        [s * 0.108, 0.066, surfZ(s * 0.108, 0.066) + 0.004],
        [s * 0.07, 0.074, surfZ(s * 0.07, 0.074) + 0.006],
        [s * 0.036, 0.072, surfZ(s * 0.036, 0.072) + 0.006],
        [s * 0.012, 0.066, surfZ(s * 0.012, 0.066) + 0.004],
      ];
      const brow = lock(browPts, [0.0095, 0.011, 0.011, 0.008], std("#17100b", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), skin);
    nose.scale.set(0.78, 0.95, 0.58);
    nose.position.set(0, -0.052, surfZ(0, -0.052) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.030, -0.104, surfZ(-0.030, -0.104) + 0.001],
      [-0.010, -0.108, surfZ(-0.010, -0.108) + 0.002],
      [0.010, -0.108, surfZ(0.010, -0.108) + 0.002],
      [0.030, -0.104, surfZ(0.030, -0.104) + 0.001],
    ], [0.0034, 0.0042, 0.0042, 0.0034], std("#8a5a44", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    // CURLY HAIR = ONE MASS (user's new standing rule): ±10 small
    // spheres (r 0.05–0.075), centres packed tight so they fuse into a
    // single curly volume over the top and down both sides of the head.
    // No lock()/strand geometry anywhere near the hair.
    const curls: [number, number, number, number][] = [
      //        x       y       z      r
      [ 0.000,  0.205,  0.015, 0.075],  // crown
      [-0.072,  0.192,  0.035, 0.066],  // front-left top
      [ 0.072,  0.192,  0.035, 0.066],  // front-right top
      [ 0.000,  0.198, -0.075, 0.070],  // back top
      [-0.082,  0.182, -0.062, 0.062],  // back-left top
      [ 0.082,  0.182, -0.062, 0.062],  // back-right top
      [-0.128,  0.148,  0.010, 0.060],  // left upper side
      [ 0.128,  0.148,  0.010, 0.060],  // right upper side
      [-0.168,  0.088, -0.018, 0.052],  // left side, over the ear top
      [ 0.168,  0.088, -0.018, 0.052],  // right side, over the ear top
      [ 0.000,  0.218, -0.028, 0.058],  // crown peak
    ];
    for (const [cx, cy, cz, cr] of curls) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 14, 12), hairM);
      puff.position.set(cx, cy, cz);
      puff.castShadow = true;
      H.add(puff);
    }
    this.torso.add(this.headG);

    // ================= arms: full-length jacket sleeves ================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.064, 0.05, jacket);
      arm.fore = seg(0.042, 0.031, jacketSh);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.039, 0.019, 0.054);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.033, 0.022, 0.028);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // ================= prop: phone in the right hand ====================
    // dark slab + bright screen on the front; on the BACK, up top, a
    // bright FLASH DISC beside the camera lens (galih phone, expanded).
    // In the selfie pose phoneG flips 180° so the screen faces back at
    // the group and the flash faces forward — the L13 flash source.
    {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.155, 0.013), std("#14161a", 0.6));
      slab.position.set(0, 0.045, 0.035); slab.rotation.x = -0.25;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.135),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.92, 1.05), fog: false }));
      scr.position.set(0, 0.048, 0.0425); scr.rotation.x = -0.25;
      const flash = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.8), fog: false }));
      flash.position.set(0.021, 0.108, 0.0275); flash.rotation.y = Math.PI; flash.rotation.x = 0.25;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.009, 12),
        new THREE.MeshStandardMaterial({ color: "#05070a", roughness: 0.25 }));
      lens.position.set(-0.018, 0.108, 0.0275); lens.rotation.y = Math.PI; lens.rotation.x = 0.25;
      this.phoneG.add(slab, scr, flash, lens);
      this.phoneG.visible = false;
      this.armR.hand.add(this.phoneG);
    }

    this.group.add(this.torso);
    this.group.visible = false;
  }

  private poseArm(arm: Arm, shoulder: THREE.Vector3, handPos: THREE.Vector3, straight = false) {
    // `straight` (selfie): the elbow sits almost ON the shoulder->hand
    // line with only a whisper of bend — a fully extended arm.
    const elbow = new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52)
      .add(straight
        ? new THREE.Vector3(Math.sign(shoulder.x) * 0.012, -0.006, -0.008)
        : new THREE.Vector3(Math.sign(shoulder.x) * 0.05, -0.025, -0.03));
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    if (arm.sleeve) { // the short sleeve covers shoulder -> 55% of the upper arm
      const mid = new THREE.Vector3().lerpVectors(shoulder, elbow, 0.55);
      aim(arm.sleeve, shoulder, mid);
    }
    arm.hand.position.copy(handPos);
  }

  /** place + pose for this frame. t in ambient-gated seconds. */
  update(s: DimasState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.7) * 0.004;
    // berisi build: waist a touch LOWER than the base actor (0.94 -> 0.92)
    let waistY = 0.92, lean = 0.02, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03, lidK = 1;
    let hL = new THREE.Vector3(-0.27, -0.40, 0.03);
    let hR = new THREE.Vector3(0.27, -0.40, 0.03);
    let legs: "stand" | "walk" = "stand";
    let armRStraight = false;
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "walk": { // steady, planted stride; arms swing, phone put away
        legs = "walk";
        waistY = 0.885 - Math.abs(Math.sin(cyc)) * 0.012;
        headPitch = 0.04;
        hL.set(-0.27, -0.40, Math.sin(cyc) * 0.13);
        hR.set(0.27, -0.40, -Math.sin(cyc) * 0.13);
        break;
      }
      case "selfie": { // L13: right arm FULLY EXTENDED forward-up, phone
        // turned back at the group; head turns up toward the phone,
        // ready-to-shoot. This is the pose the trio photo is taken in.
        armRStraight = true;
        hR.set(0.30, 0.54, 0.62);
        hL.set(-0.27, -0.38, 0.05);
        if (s.headYaw === undefined) headYaw = 0.30;      // turned toward the phone (his right)
        if (s.headPitch === undefined) headPitch = -0.20; // chin up to the raised phone
        lean = 0.03;
        break;
      }
      case "foto": { // reviewing the shot: phone two-handed at his
        // chest, head bowed down over the screen
        hR.set(0.11, 0.28, 0.35); hL.set(-0.11, 0.26, 0.34);
        if (s.headPitch === undefined) headPitch = 0.30;
        lean = 0.06;
        break;
      }
      case "frozen": { // startle: arms half-out, eyes wide
        hL.set(-0.34, 0.02, 0.24); hR.set(0.34, 0.02, 0.24);
        headPitch = -0.06; lean = -0.04; lidK = 0.22;
        break;
      }
      default: { // stand: relaxed, phone low in the right hand, slow drift
        if (s.headYaw === undefined) headYaw = Math.sin(t * 0.4) * 0.12;
      }
    }

    // ---- placement + tremble --------------------------------------------
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    if (s.tremble) {
      this.group.position.x += Math.sin(t * 31) * 0.008 * s.tremble;
      this.group.position.z += Math.cos(t * 27) * 0.006 * s.tremble;
    }

    // ---- torso + head ----------------------------------------------------
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.torso.rotation.z = legs === "walk" ? Math.sin(cyc) * 0.02 : 0;
    this.belt.position.y = waistY - 0.02;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    const lid = Math.max(0, Math.min(1, lidAt13(t, s.blink ?? 9) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    if (s.handR) hR.set(...s.handR);

    // ---- arms + phone ------------------------------------------------------
    const shL = new THREE.Vector3(-0.205, 0.40, 0.01);   // broad shoulders
    const shR = new THREE.Vector3(0.205, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR, armRStraight);
    this.phoneG.visible = s.pose === "stand" || s.pose === "selfie" || s.pose === "foto";
    // selfie: screen turns back toward the group, flash faces forward;
    // foto: screen tilts up toward his bowed face; stand: screen out.
    this.phoneG.rotation.set(
      s.pose === "foto" ? -0.7 : 0,
      s.pose === "selfie" ? Math.PI : 0,
      0,
    );

    // ---- legs: two-bone IK to explicit foot targets (galih3d v4 pattern) --
    const L1 = 0.44, L2 = 0.44, ANK = 0.06;
    const poseLegIK = (thigh: THREE.Mesh, shin: THREE.Mesh, shoeG: THREE.Group,
      hx: number, fx: number, fy: number, fz: number, planted: boolean) => {
      let az = fz, ay = fy - waistY;
      let d = Math.hypot(az, ay);
      const maxD = L1 + L2 - 0.002;
      if (d > maxD) { const k = maxD / d; az *= k; ay *= k; d = maxD; }
      const theta = Math.atan2(az, -ay);
      const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
      const A1 = theta + Math.acos(cosA);
      const hip = new THREE.Vector3(hx, waistY, 0);
      const knee = new THREE.Vector3(hx + (fx - hx) * 0.45, waistY - Math.cos(A1) * L1, Math.sin(A1) * L1);
      const ankle = new THREE.Vector3(fx, waistY + ay, az);
      aim(thigh, hip, knee);
      aim(shin, knee, ankle);
      const A2 = Math.atan2(ankle.z - knee.z, -(ankle.y - knee.y));
      shoeG.position.set(ankle.x, Math.max(0.005, ankle.y - 0.055), ankle.z - 0.02);
      shoeG.rotation.x = planted ? 0 : -A2 * 0.65;
    };
    if (legs === "walk") {
      const stride = 0.25;   // mantap: a slightly longer, planted stride
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const lift = 0.09 * Math.max(0, Math.cos(c));
        poseLegIK(thigh, shin, shoeG, sx * 0.103, sx * 0.11, ANK + lift, stride * Math.sin(c), lift <= 0.001);
      }
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.103, -0.11, ANK, 0.01, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.103, 0.11, ANK, -0.01, true);
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand (phone holder — photo-flash source). */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
