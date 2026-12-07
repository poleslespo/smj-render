// Pak Wiryo as REAL 3D geometry — built on the Ep.12 lampor actor
// system (sastro3d.ts / galih3d.ts): structured eyes with real blink
// shells, sculpted older-man head, arms aimed per pose, and legs driven
// by two-bone IK to explicit foot targets (jaka3d v4 pattern).
// Pak Wiryo: warung keeper at the Candi Cetho basecamp, ±62 — a LIGHT
// permanent stoop (far more upright than Kakek Sastro), a plain faded
// KHAKI shirt worn untucked with sleeves to the elbow, plain LONG
// TROUSERS (NO sarung — the Ep.12 lesson: split seated cloth read as
// torn), SANDALS, a thick grey moustache, NO chin beard, NO peci,
// NO spectacles.
// HAIR (new user standard): a SOLID grey MASS, never strands — a
// flattened sphere-segment rim shell around the sides and back of the
// head plus solid side/back masses, with a BALD crown: bare skin on
// top, only the grey rim around it. lock() is used ONLY for face
// features (brows, mouth, moustache), never for head hair.
// Poses: stand (relaxed, friendly-wary), talk (laying out the rules —
// right hand raised in small, calm emphasis), tunjuk (right arm
// pointing straight up the trail — "di atas sana" — head turning and
// lifting to follow the point).
// No hand props.
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt13 } from "./cast13";

export type WiryoPose = "stand" | "talk" | "tunjuk";
export type WiryoState = {
  x: number; z: number; y?: number; yaw: number; pose: WiryoPose;
  phase?: number; headYaw?: number; headPitch?: number; blink?: number;
};

const SKIN = "#c99060";
const HAIR = "#b9bcbe";          // solid grey hair mass
const SHIRT = "#9a8a70";         // faded khaki / light brown, plain
const SHIRT_SH = "#7d6f57";      // collar shade of the same shirt
const TROUSER = "#3f3a33";       // plain long trousers
const SHOE = "#4a3826";          // sandal leather brown
const INK = "#241a12";
const IRIS = "#3a2312";
const MOUST = "#eceae4";         // grey moustache

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** tapered swept tube along a curve (brows, mouth, moustache ONLY). */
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

/** sculpted head: older man (sastro pattern) — longer face, cheek sag. */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.06; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.15 * k;
      v.z *= 1 - 0.05 * k;
      if (ny > -0.6 && ny < -0.18) v.x *= 1 + 0.018;
      if (ny < -0.74) v.y += 0.008 * (-ny - 0.74) / 0.26;
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.015 * (ny - 0.25);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.06, c = R * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class WiryoActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();          // origin at the waist
  private headG = new THREE.Group();          // neck pivot
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private belt: THREE.Mesh;

  constructor() {
    const skin = std(SKIN, 0.8), skinSh = std("#a97647", 0.85);
    const shirt = std(SHIRT, 0.95);
    const hair = std(HAIR, 0.7);
    const trouser = std(TROUSER, 0.95);

    // ================= legs (posed per-frame by IK) ===================
    // LONG TROUSERS cover thigh AND shin (the trouser material is the
    // IK leg material); feet wear SANDALS (sastro pattern), not shoes.
    this.thighL = seg(0.066, 0.052, trouser); this.thighR = seg(0.066, 0.052, trouser);
    this.shinL = seg(0.048, 0.036, trouser); this.shinR = seg(0.048, 0.036, trouser);
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.25), std(SHOE, 0.8));
      sole.position.set(0, 0.009, 0.04); sole.castShadow = true;
      const toes = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), skin);
      toes.scale.set(0.95, 0.42, 1.25); toes.position.set(0, 0.02, 0.10);
      const strapA = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.016), std("#2e2015", 0.8));
      strapA.position.set(0, 0.032, 0.115); strapA.rotation.y = 0.5;
      const strapB = strapA.clone(); strapB.rotation.y = -0.5;
      g.add(sole, toes, strapA, strapB);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // plain dark waist belt (trousers, no sarung fold anywhere)
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.19, 0.06, 24), std("#2b241c", 0.8));
    this.belt.castShadow = true;
    this.group.add(this.belt);

    // ================= torso: plain khaki shirt, untucked =============
    // ONE lathe volume in a single flat faded-khaki material (no
    // texture, no pattern — the plain-shirt read that separates him
    // from Sastro's batik), shirt tail hanging to −0.14, small dark
    // buttons down a narrow placket.
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.14), new THREE.Vector2(0.18, -0.14), new THREE.Vector2(0.188, 0.02),
      new THREE.Vector2(0.198, 0.2), new THREE.Vector2(0.196, 0.32), new THREE.Vector2(0.178, 0.43),
      new THREE.Vector2(0.142, 0.485), new THREE.Vector2(0.082, 0.5),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), shirt);
    body.castShadow = true;
    this.torso.add(body);
    const profR = (y: number) => y < 0.02 ? 0.186 : y < 0.2 ? 0.196 : y < 0.32 ? 0.194 : 0.184;
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.52, 0.005), std(SHIRT_SH, 0.9));
    placket.position.set(0, 0.13, profR(0.13) + 0.001);
    this.torso.add(placket);
    for (const by of [0.28, 0.16, 0.04, -0.08]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), std("#2a2118", 0.6));
      btn.scale.set(1, 1, 0.55); btn.position.set(0, by, profR(by) + 0.004);
      this.torso.add(btn);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.017, 8, 24), std(SHIRT_SH, 0.95));
    collar.rotation.x = Math.PI / 2; collar.scale.set(1, 1, 0.75);
    collar.position.set(0, 0.478, 0.004);
    this.torso.add(collar);

    // ================= neck + head ====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.1, 12), skin);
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
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.19, -0.012, 0.002);
      H.add(ear);
    }
    // eyes: sclera + iris + pupil + highlight + lash + REAL blink shell
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.07, ey = -0.002;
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
      // older man's brow: thick, greying, outer ends drooping (weary)
      const browPts: [number, number, number][] = [
        [s * 0.11, 0.058, surfZ(s * 0.11, 0.058) + 0.004],
        [s * 0.072, 0.07, surfZ(s * 0.072, 0.07) + 0.006],
        [s * 0.036, 0.07, surfZ(s * 0.036, 0.07) + 0.006],
        [s * 0.012, 0.062, surfZ(s * 0.012, 0.062) + 0.004],
      ];
      const brow = lock(browPts, [0.010, 0.012, 0.012, 0.009], std("#6a6058", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    // forehead wrinkle arc (age, thin — sastro pattern)
    {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 4; i++) {
        const x = -0.06 + (i / 4) * 0.12;
        pts.push([x, 0.122 + Math.sin((i / 4) * Math.PI) * 0.005, surfZ(x, 0.122) + 0.0012]);
      }
      const wr = lock(pts, [0.0016, 0.0018, 0.0018, 0.0018, 0.0016], skinSh, 12, 6);
      wr.castShadow = false;
      H.add(wr);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0175, 14, 10), skin);
    nose.scale.set(0.78, 0.95, 0.58);
    nose.position.set(0, -0.054, surfZ(0, -0.054) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.029, -0.108, surfZ(-0.029, -0.108) + 0.001],
      [-0.010, -0.112, surfZ(-0.010, -0.112) + 0.002],
      [0.010, -0.112, surfZ(0.010, -0.112) + 0.002],
      [0.029, -0.108, surfZ(0.029, -0.108) + 0.001],
    ], [0.0032, 0.004, 0.004, 0.0032], std("#7d4f3a", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    // the GREY moustache over the mouth — deliberately THICKER than
    // Sastro's so it reads at a glance (a face feature, so lock() is
    // allowed here; there is NO chin beard under it — his jaw is bare)
    const moust = lock([
      [-0.040, -0.088, surfZ(-0.040, -0.088) + 0.002],
      [-0.015, -0.080, surfZ(-0.015, -0.080) + 0.003],
      [0, -0.082, surfZ(0, -0.082) + 0.003],
      [0.015, -0.080, surfZ(0.015, -0.080) + 0.003],
      [0.040, -0.088, surfZ(0.040, -0.088) + 0.002],
    ], [0.009, 0.013, 0.0115, 0.013, 0.009], std(MOUST, 0.85), 14, 8);
    moust.castShadow = false;
    H.add(moust);
    // (NO spectacles, NO chin beard, NO peci — his three clean breaks
    // from Sastro's silhouette.)

    // ============ HAIR: SOLID GREY MASS, BALD CROWN ===================
    // Built ONLY from solid volumes, never lock()/strands:
    // (1) the RIM SHELL — a flattened sphere-segment band (theta from
    //     ~60° to ~106° of the head sphere, scaled to the head's own
    //     1.06 / 0.95 proportions and sitting a hair proud of the skin)
    //     that wraps the sides and back at hairline height. Everything
    //     ABOVE the band is left uncovered: the bald crown is the bare
    //     skin head sphere itself.
    // (2) SIDE MASSES — flattened solid spheres over each ear, giving
    //     the rim real thickness where it meets the sideburn line.
    // (3) the BACK MASS — one flattened solid sphere across the
    //     occiput, so from behind the hair reads as one continuous
    //     grey mass down to the neck, not a thin painted shell.
    {
      const rimGeo = new THREE.SphereGeometry(0.207, 48, 16, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, Math.PI * 0.335, Math.PI * 0.255);
      const rim = new THREE.Mesh(rimGeo, hair);
      rim.scale.set(1.0, 1.06, 0.96);
      rim.position.y = 0.006;
      rim.castShadow = true;
      H.add(rim);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 14), hair);
        side.scale.set(0.34, 0.78, 0.92);
        side.position.set(s * 0.188, 0.005, -0.012);
        side.castShadow = true;
        H.add(side);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.165, 24, 16), hair);
      back.scale.set(1.02, 0.72, 0.42);
      back.position.set(0, 0.028, -0.148);
      back.castShadow = true;
      H.add(back);
    }
    this.torso.add(this.headG);

    // ================= arms: khaki sleeves to the elbow, bare forearms =
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.056, 0.040, shirt);
      arm.fore = seg(0.031, 0.023, skin);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // (no hand props — Wiryo's hands stay free to explain and point)

    this.group.add(this.torso);
    this.group.visible = false;
  }

  private poseArm(arm: Arm, shoulder: THREE.Vector3, handPos: THREE.Vector3) {
    const elbow = new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52)
      .add(new THREE.Vector3(Math.sign(shoulder.x) * 0.05, -0.025, -0.03));
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    arm.hand.position.copy(handPos);
  }

  /** place + pose for this frame. t in ambient-gated seconds. */
  update(s: WiryoState, t: number) {
    this.group.visible = true;
    const breath = Math.sin(t * 1.6 + 0.7) * 0.004;
    // the stoop is permanent but LIGHT (±0.08 — far more upright than
    // Sastro's 0.15): base lean + a small head pitch ride under every pose
    let waistY = 0.92, lean = 0.08, lidK = 1;
    let headYaw = s.headYaw, headPitch = (s.headPitch ?? 0.0) + 0.04;
    let hL = new THREE.Vector3(-0.25, -0.40, 0.03);
    let hR = new THREE.Vector3(0.25, -0.40, 0.03);

    switch (s.pose) {
      case "talk": { // laying out the rules: right hand raised, small
        // CALM emphatic movements (Sastro's talk pattern, toned down —
        // slower circles, smaller amplitude)
        lean = 0.11;
        headPitch += Math.sin(t * 1.1) * 0.025;
        hR.set(0.28 + 0.02 * Math.sin(t * 1.3), -0.04 + 0.02 * Math.sin(t * 1.7), 0.27 + 0.02 * Math.cos(t * 1.3));
        hL.set(-0.25, -0.38, 0.05);
        break;
      }
      case "tunjuk": { // right arm pointing straight up the trail —
        // hand far forward and ABOVE the shoulder so the arm reads as
        // one straight pointing line; the head turns toward the point
        // and lifts to look along it ("di atas sana")
        lean = 0.05;
        hR.set(0.24, 0.52, 0.50);
        hL.set(-0.26, -0.38, 0.04);
        if (headYaw === undefined) headYaw = 0.16;
        if (s.headPitch === undefined) headPitch = -0.20;
        break;
      }
      default: { // stand: relaxed hands, breath + slow friendly-wary
        // head drift (an explicit headYaw from the caller wins)
        if (headYaw === undefined) headYaw = Math.sin(t * 0.45 + 1.7) * 0.10;
        break;
      }
    }

    // ---- placement ------------------------------------------------------
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;

    // ---- torso + head -----------------------------------------------------
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.torso.rotation.z = Math.sin(t * 0.8) * 0.006;
    this.belt.position.y = waistY - 0.02;
    this.headG.rotation.y = headYaw ?? 0;
    this.headG.rotation.x = headPitch;
    const lid = Math.max(0, Math.min(1, lidAt13(t, s.blink ?? 7) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    // ---- arms -------------------------------------------------------------
    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);

    // ---- legs: two-bone IK to explicit foot targets (jaka3d v4 pattern) --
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
    poseLegIK(this.thighL, this.shinL, this.shoeL, -0.094, -0.10, ANK, 0.01, true);
    poseLegIK(this.thighR, this.shinR, this.shoeR, 0.094, 0.10, ANK, -0.01, true);
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand. */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
