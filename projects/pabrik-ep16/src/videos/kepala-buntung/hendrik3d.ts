// Meneer Hendrik as REAL 3D geometry — the jaka3d.ts actor system with
// the head AND NECK REMOVED BY DESIGN: he is the Kepala Buntung. There
// is no head group, no neck, no flesh, no blood — the torso ENDS at the
// shoulder line and only a FLAT collar rim lies on the shoulders, its
// opening closed by a dark cloth disc flush with the rim (the Ep.11 v3
// verdict: the old tall collar cylinder read as a head/neck stump from
// behind — "leher sampai kepala sekalian yang tidak ada"). Dark-grey
// colonial wool suit + tie, white
// shirt front, tall boots. In his right hand an OIL LANTERN with a real
// flame: emissive glass + a warm PointLight that rides the hand, so the
// light genuinely lights Satria, the doors and the floor around him —
// and at L12 it is the ONLY thing a phone camera catches, floating down
// the corridor. Poses: stand (stopped at a door, inspecting), walk (the
// fixed route, boot steps, lantern leading), raise (L24 jumpscare —
// already standing there, lantern lifted high).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";

export type HendrikPose = "stand" | "walk" | "raise";
export type HendrikState = {
  x: number; z: number; y?: number; yaw: number; pose: HendrikPose;
  phase?: number; scale?: number;
};

const SUIT = "#43464c";          // dark grey colonial wool, true colour
const SUIT_SH = "#33363c";
const SHIRTW = "#a29c8f";        // old white shirt front (dimmed: at
// lantern distance the pure white blew out into glowing bars that
// read as light leaking from inside the chest — the S2 verdict)
const TIE = "#1f2126";
const BOOT = "#241c15";          // tall leather boots
const SKIN = "#e3d5c2";          // pale hands (a ghost's pallor, by design)
const METAL = "#2a2c30";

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

/** radial glow sprite texture for the lantern halo (canvas, self-made). */
const glowTexture = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,0.85)");
  gr.addColorStop(0.4, "rgba(255,255,255,0.28)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  return t;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class HendrikActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();          // origin at the waist
  private armL: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private belt: THREE.Mesh;
  private lanternG = new THREE.Group();
  private flame!: THREE.Mesh;
  private lampLight!: THREE.PointLight;

  constructor() {
    const suit = std(SUIT, 0.98), suitSh = std(SUIT_SH, 0.98);
    const boot = std(BOOT, 0.75);
    const skin = std(SKIN, 0.85);

    // ================= legs: suit trousers + TALL BOOTS ================
    this.thighL = seg(0.066, 0.052, suit); this.thighR = seg(0.066, 0.052, suit);
    this.shinL = seg(0.052, 0.040, boot); this.shinR = seg(0.052, 0.040, boot); // the boot shaft IS the shin
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.032, 0.25), boot);
      sole.position.set(0, 0.016, 0.04); sole.castShadow = true;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), boot);
      toe.scale.set(1.0, 0.55, 1.3); toe.position.set(0, 0.033, 0.145);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.047, 12, 10), boot);
      upper.scale.set(0.95, 0.62, 1.5); upper.position.set(0, 0.048, 0.035);
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 0.05), boot);
      heel.position.set(0, 0.022, -0.075);
      g.add(sole, toe, upper, heel);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // belt line at the waist (suit trousers)
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.182, 0.05, 24), suitSh);
    this.belt.castShadow = true;
    this.group.add(this.belt);

    // ================= torso: colonial suit lathe with tails ============
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.06), new THREE.Vector2(0.185, -0.06), new THREE.Vector2(0.20, 0.08),
      new THREE.Vector2(0.205, 0.22), new THREE.Vector2(0.20, 0.33), new THREE.Vector2(0.185, 0.43),
      new THREE.Vector2(0.155, 0.462), new THREE.Vector2(0.10, 0.472),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), suit);
    body.castShadow = true;
    this.torso.add(body);
    const profR = (y: number) => y < 0.08 ? 0.198 : y < 0.22 ? 0.203 : y < 0.33 ? 0.20 : 0.19;
    // jacket skirt / tails: a flared ring at the hem + the back tail panel
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.225, 0.13, 24, 1, true), suit);
    skirt.position.set(0, -0.10, 0);
    skirt.castShadow = true;
    this.torso.add(skirt);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.30, 0.018), suit);
    tail.position.set(0, -0.16, -0.185);
    tail.rotation.x = 0.10;
    this.torso.add(tail);
    // white shirt front: a narrowing panel from the collar to mid-chest.
    // The panel, tie and knot sit as a clean stack ON the lathe surface
    // (suit 0.202 < panel front 0.207 < tie 0.214 < knot 0.219): the old
    // offsets left the panel half-buried and the tie sunk level with
    // the suit, so lantern light caught the panel's edges as two bright
    // slits flanking a floating tie.
    const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.30, 0.010), std(SHIRTW, 0.9));
    shirtFront.position.set(0, 0.30, profR(0.30) + 0.002);
    shirtFront.rotation.x = -0.04;
    this.torso.add(shirtFront);
    // the tie: from the collar knot down the shirt front
    const knot = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.014), std(TIE, 0.9));
    knot.position.set(0, 0.435, profR(0.435) + 0.028);
    this.torso.add(knot);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.26, 0.008), std(TIE, 0.9));
    tie.position.set(0, 0.29, profR(0.29) + 0.010);
    tie.rotation.x = -0.04;
    this.torso.add(tie);
    // jacket buttons down the right of the shirt front
    for (const by of [0.36, 0.24, 0.12]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), std("#17181c", 0.5));
      btn.scale.set(1, 1, 0.55); btn.position.set(0.075, by, profR(by) - 0.002);
      this.torso.add(btn);
    }
    // chest pocket square (a headmaster's handkerchief point)
    const hanky = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.028, 0.006), std(SHIRTW, 0.9));
    hanky.position.set(-0.105, 0.335, 0.170); // on the lathe surface at
    // that x (0.169) — it floated 0.028 proud before, a glowing card
    hanky.rotation.z = 0.15;
    this.torso.add(hanky);

    // ============ THE FLAT COLLAR RIM — no neck, no stump =============
    // v3 verdict fix: the body ENDS at the shoulder line. What remains
    // is only a collar rim LYING FLAT on the shoulders — a low flared
    // ring (spans y 0.441..0.475, i.e. flush with the lathe's top at
    // 0.472, never a cylinder rising above it) with a thin lip edge,
    // and the opening closed by a dark cloth disc flush at the rim's
    // top. From front, back and side the silhouette stops at the
    // shoulders: no head, no neck, no elongated stump. No skin
    // material anywhere above the shoulders.
    const collarRim = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.140, 0.034, 20), suitSh);
    collarRim.position.set(0, 0.458, 0);
    collarRim.castShadow = true;
    this.torso.add(collarRim);
    const collarLip = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.009, 8, 20), suit);
    collarLip.rotation.x = Math.PI / 2;
    collarLip.position.set(0, 0.470, 0);
    this.torso.add(collarLip);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.102, 20),
      new THREE.MeshStandardMaterial({ color: "#0e0f12", roughness: 1 }));
    cap.rotation.x = -Math.PI / 2;
    cap.position.set(0, 0.469, 0);
    this.torso.add(cap);

    // ================= arms: suit sleeves, pale hands ===================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.060, 0.041, suit);
      arm.fore = seg(0.032, 0.024, suitSh);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // ================= the OIL LANTERN (right hand) =====================
    // hangs from the hand by its handle; the flame is a bright basic
    // mesh (bloom picks it up), the glass glows warm, and a REAL
    // PointLight rides inside it — the light that betrays him at L12
    // and floods Satria at L24.
    {
      const metal = std(METAL, 0.55);
      const darkMetal = std("#1d1f23", 0.6);
      // curved carry handle on top — a clear half-arc the fingers close
      // over; it is the lantern's silhouette signature, kept BIG enough
      // to read at jumpscare distance (the old 0.035 arc dissolved into
      // the halo and the whole prop read as a plain tube).
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0075, 8, 22, Math.PI), metal);
      handle.position.set(0, -0.012, 0.02);
      // chimney cap flaring down over the glass chamber
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.066, 0.045, 14), metal);
      capTop.position.set(0, -0.085, 0.02);
      const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.006, 8, 22), metal);
      capRing.rotation.x = Math.PI / 2; capRing.position.set(0, -0.108, 0.02);
      // glass chamber: warm emissive glass with the flame inside it
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.145, 16),
        new THREE.MeshStandardMaterial({
          color: "#ffca7a", roughness: 0.35, transparent: true, opacity: 0.5,
          emissive: "#ff9c3c", emissiveIntensity: 1.15,
        }));
      glass.position.set(0, -0.185, 0.02);
      this.flame = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.8, 0.85), fog: false }));
      this.flame.scale.set(0.55, 1.6, 0.55);
      this.flame.position.set(0, -0.19, 0.02);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 1.7), fog: false }));
      core.scale.set(0.6, 1.5, 0.6);
      core.position.set(0, -0.185, 0.02);
      // frame: four vertical bars caging the glass, cap ring to base ring
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.155, 0.008), darkMetal);
        bar.position.set(Math.sin(a) * 0.068, -0.185, 0.02 + Math.cos(a) * 0.068);
        this.lanternG.add(bar);
      }
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.006, 8, 22), metal);
      baseRing.rotation.x = Math.PI / 2; baseRing.position.set(0, -0.258, 0.02);
      // fuel-tank base: a wide squat disc under the chamber
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.074, 0.038, 14), metal);
      base.position.set(0, -0.278, 0.02);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(), color: "#ffbe78", transparent: true, opacity: 0.45,
        depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      }));
      halo.scale.set(0.44, 0.44, 1);
      halo.position.set(0, -0.185, 0.02);
      this.lampLight = new THREE.PointLight("#ffb45c", 3.4, 11, 1.8);
      this.lampLight.position.set(0, -0.18, 0.02);
      this.lanternG.add(handle, capTop, capRing, glass, this.flame, core, baseRing, base, halo, this.lampLight);
      this.armR.hand.add(this.lanternG);
    }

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
  update(s: HendrikState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    // no breath, no idle sway: his stillness is the point — only the
    // flame moves. The torso rides a hair lower in the walk so the IK
    // boot steps land planted.
    let waistY = 0.96, lean = 0.02;
    let hL = new THREE.Vector3(-0.25, -0.42, 0.02);
    let hR = new THREE.Vector3(0.26, -0.16, 0.30); // lantern carried forward
    let legs: "stand" | "walk" = "stand";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "walk": {
        legs = "walk";
        waistY = 0.925 - Math.abs(Math.sin(cyc)) * 0.012;
        lean = 0.045;
        // the lantern arm stays LEVEL and forward — the light leads him
        // down the route and never swings; the free arm swings stiffly
        hR.set(0.26, -0.10, 0.34);
        hL.set(-0.25, -0.42, Math.sin(cyc) * 0.045);
        break;
      }
      case "raise": { // L24: already there — lantern lifted to head height
        hR.set(0.34, 0.60, 0.42);
        hL.set(-0.26, -0.44, 0.0);
        lean = -0.01;
        break;
      }
      default: { // stand: stopped at a door, inspecting — lantern mid-height
        hR.set(0.27, -0.02, 0.33);
        break;
      }
    }

    // ---- placement ------------------------------------------------------
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    this.group.scale.setScalar(s.scale ?? 1.03);

    // ---- torso ------------------------------------------------------------
    this.torso.position.y = waistY;
    this.torso.rotation.x = lean;
    this.torso.rotation.z = legs === "walk" ? Math.sin(cyc) * 0.015 : 0;
    this.belt.position.y = waistY - 0.02;

    // ---- arms ---------------------------------------------------------------
    const shL = new THREE.Vector3(-0.19, 0.40, 0.01);
    const shR = new THREE.Vector3(0.19, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);

    // ---- flame life: a small uneven flicker (the only motion he owns) -----
    const fl = 0.9 + 0.14 * Math.sin(t * 11.3) * Math.sin(t * 5.7 + 1.3) + 0.05 * Math.sin(t * 23.7);
    this.flame.scale.set(0.55 * fl, 1.6 * (1.95 - fl) * 0.8, 0.55 * fl);
    this.lampLight.intensity = 3.4 * (0.92 + 0.10 * (fl - 0.9));

    // ---- legs: two-bone IK to explicit foot targets (jaka3d v4 pattern) --
    const L1 = 0.44, L2 = 0.44, ANK = 0.065;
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
      const stride = 0.27; // long, deliberate headmaster's strides
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const lift = 0.085 * Math.max(0, Math.cos(c));
        poseLegIK(thigh, shin, shoeG, sx * 0.094, sx * 0.10, ANK + lift, stride * Math.sin(c), lift <= 0.001);
      }
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.094, -0.10, ANK, 0.015, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.094, 0.10, ANK, -0.012, true);
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the lantern (for the world's light-pool staging). */
  lanternWorld(out: THREE.Vector3) {
    return this.flame.getWorldPosition(out);
  }
}
