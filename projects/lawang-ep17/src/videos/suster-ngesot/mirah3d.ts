// Mirah as REAL 3D geometry — the fix for the rejected card ("wajahnya
// kayak tempelan stiker": the flat canvas face pasted on a plane, glaring
// next to Jaka's full Tripo mesh). Everything here is modelled volume in
// the Ep.9 template family register (flat colours, standard materials,
// ink pass does the outlining):
//   - head: a sculpted sphere (narrowed jaw, rounded chin, full cheeks)
//   - face: geometry ON the surface — structured eyes (dark-brown iris,
//     distinct pupil, tiny catchlight) under pivoting lid shells that
//     blink (state.lid 0..1), worried brow tubes, a small nose volume,
//     a pale-lipped mouth tube
//   - hair: the SILHOUETTE — swept tapered locks (custom tube geometry
//     with a radius profile) framing the face, falling past the body and
//     POOLING on the floor in the drag pose; crown cap + centre part
//   - dress: a lathe torso that follows the leaning body, hem trailing
//     flattened on the floor — no tent, no bell
//   - pose: DRAG (canon) — both arms reach/plant ahead of the head,
//     phase-driven like the card painter was (two plants per cycle);
//     plus a STANDING figure for the L23 flashback, where she is still
//     ALIVE: same head/eye construction on warmer skin, gentler worry,
//     the long hair falling behind and at her sides, dress to the floor.
// Local space: +Z = facing/drag direction, origin at the floor point
// under the head (drag) / under the feet (stand). Authored at card
// scale 1.0 equivalence.
import * as THREE from "three";

const SKIN = "#efe3d8";
const SKIN_SH = "#e2cdbb";
const SKIN_ALIVE = "#f0d3bd"; // flashback: pale, but warm — she has not died yet
const HAIR = "#0d0c12";
const HAIR_HI = "#1a1722";
const DRESS = "#e8e6df";
const DRESS_SH = "#cfccc2";
const CAP = "#f4f2ec";
const INK = "#17130f";
const CROSS = "#c8352c";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });

/** tapered swept tube along a curve — one hair lock. */
const lock = (pts: [number, number, number][], radii: number[], mat: THREE.Material, seg = 22, radial = 10) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const c = curve.getPointAt(u);
    // radius profile: piecewise-linear over the supplied radii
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

/** sculpted chibi head: sphere with a narrowed jaw + rounded chin. */
const headGeo = () => {
  const g = new THREE.SphereGeometry(0.185, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / 0.185;
    v.y *= 1.06; v.z *= 0.95;
    if (ny < 0) { // jaw taper grows toward the chin
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.30 * k;
      v.z *= 1 - 0.10 * k;
      if (ny < -0.72) v.y += 0.012 * (-ny - 0.72) / 0.28; // chin rounds up
    } else if (ny < 0.25) { // cheek fullness
      v.x *= 1 + 0.035 * (1 - Math.abs(ny - 0.05) / 0.3);
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};

/** z of the head surface (ellipsoid approx) at local x,y — for seating features. */
const surfZ = (x: number, y: number) => {
  const a = 0.185, b = 0.185 * 1.06, c = 0.185 * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

export type MirahState3D = {
  x: number; y?: number; z: number; yaw: number; ph: number; scale?: number;
  /** eyelid closure 0..1, lidAt10 semantics: 0 = open (heavy droop rest),
   *  1 = fully closed. Driven per-frame by the blink envelope. */
  lid?: number;
  /** "stand" = the flashback-alive standing figure (L23a); anything else
   *  is the canonical drag. tilt is legacy — the stand pose is authored
   *  in the figure now (waist bend + split feet), not a one-piece lean. */
  mode?: "drag" | "stand";
  tilt?: number;
};

/** lid pivot sweep (rotation.x at the eyeball centre): rest-open ->
 *  closed. The lid shell is an offset copy of the eyeball ellipsoid
 *  (radius beyond even the pupil cap, so nothing pokes through it),
 *  hugging the ball through the whole sweep; its rim travels from
 *  polar ~66deg (droop rest) to ~151deg (fully closed). */
const LID_OPEN_X = -1.09;
const LID_CLOSED_X = 0.39;

/** the flashback stand's balance-hand pose point (standUpper space). */
const STAND_BALANCE_HAND = new THREE.Vector3(-0.27, 0.06, 0.25);

export class MirahActor3D {
  group = new THREE.Group();
  private dragRoot = new THREE.Group();   // the canonical drag figure
  private body = new THREE.Group();       // surges with the drag cycle
  private headG = new THREE.Group();
  private armL = { up: null as THREE.Mesh | null, fore: null as THREE.Mesh | null, hand: new THREE.Group() };
  private armR = { up: null as THREE.Mesh | null, fore: null as THREE.Mesh | null, hand: new THREE.Group() };
  private lidPivots: THREE.Group[] = [];
  private standFigure = new THREE.Group(); // flashback-alive standing figure
  private standUpper = new THREE.Group();  // waist-up: bends at the waist, carries head/arms/hair
  private standLower = new THREE.Group();  // skirt + legs + shoes, planted on the treads
  private standGripBuilt = false;
  private standLidPivots: THREE.Group[] = [];
  private standArmL = { up: null as THREE.Mesh | null, fore: null as THREE.Mesh | null, hand: new THREE.Group() };
  private standArmR = { up: null as THREE.Mesh | null, fore: null as THREE.Mesh | null, hand: new THREE.Group() };

  constructor() {
    const skin = std(SKIN, 0.75), skinSh = std(SKIN_SH, 0.85);
    const hair = std(HAIR, 0.62), hairHi = std(HAIR_HI, 0.55);
    const dress = std(DRESS, 0.95), dressSh = std(DRESS_SH, 0.95);

    // ---------- hair floor pools + back trail (figure space) ----------
    const pool = (x: number, z: number, sx: number, sz: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), mat);
      m.scale.set(sx, 0.02, sz); m.position.set(x, 0.014, z); m.receiveShadow = true;
      this.dragRoot.add(m);
    };
    pool(0, -0.66, 0.26, 0.46, hair);            // back trail pool
    pool(-0.20, -0.18, 0.105, 0.32, hair);       // left pool
    pool(0.20, -0.18, 0.105, 0.32, hairHi);      // right pool

    // ---------- dress: lathe torso leaning back-down + trailing hem ----
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.001, 0), new THREE.Vector2(0.20, 0.0), new THREE.Vector2(0.235, 0.05),
      new THREE.Vector2(0.20, 0.16), new THREE.Vector2(0.165, 0.30), new THREE.Vector2(0.15, 0.42),
      new THREE.Vector2(0.165, 0.52), new THREE.Vector2(0.13, 0.60), new THREE.Vector2(0.088, 0.66),
    ];
    const dressMesh = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), dress);
    dressMesh.castShadow = true;
    const dressG = new THREE.Group();
    dressG.add(dressMesh);
    // lathe axis +Y; lay it back: top (neck) toward +Z/front-up, hem at floor behind
    dressG.position.set(0, 0.015, -0.52);
    dressG.rotation.x = 1.02; // +rot tips the lathe top FORWARD: neck ~(0, 0.36, 0.04)
    this.body.add(dressG);
    // trailing skirt sheet: the hem dragged flat on the floor behind her
    const sheet = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), dressSh);
    sheet.scale.set(0.235, 0.03, 0.42); sheet.position.set(0, 0.022, -0.62);
    sheet.receiveShadow = true;
    this.body.add(sheet);


    // ---------- neck + head ----------
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.1, 12), skin);
    neck.position.set(0, 0.42, 0.10); neck.rotation.x = 0.5;
    this.body.add(neck);

    const HC = new THREE.Vector3(0, 0.52, 0.30); // head centre
    this.headG.position.copy(HC);
    this.headG.rotation.x = 0.20;                // gaze down-forward, face still readable
    const head = new THREE.Mesh(headGeo(), skin);
    head.castShadow = true;
    this.headG.add(head);

    // eyes: a real EYEBALL (near-spherical, sunk in the face) carrying
    // cap patches that hug it — very dark brown iris, distinct black
    // pupil, a TINY catchlight — under a pivoting lid shell (an offset
    // copy of the ball, so it hugs at every angle) whose rim IS the
    // eyelid edge; the lash line rides the rim. The eye tilts so the
    // outer corner sits a breath lower, and the lid's rest position
    // covers the top ~30% of the iris: sayu/sedih, slowly eerie —
    // never the big round glossy doll eye. state.lid sweeps the shell
    // down over the ball (blink, fully closable).
    for (const s of [-1, 1]) {
      const ex = s * 0.066, ey = -0.008;
      const ez = surfZ(ex, ey);
      const eyeG = new THREE.Group();
      eyeG.position.set(ex, ey, ez - 0.0178); // ball centre, sunk in the face
      eyeG.rotation.z = -s * 0.085; // outer corner drops: the sad tilt
      this.headG.add(eyeG);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.0345, 28, 20),
        new THREE.MeshStandardMaterial({ color: "#241407", roughness: 0.55 }));
      ball.scale.set(0.94, 1.0, 0.9);
      eyeG.add(ball);
      // iris + pupil: spherical caps hugging the ball (offset copies),
      // poles aimed +Z by the geometry rotation
      const capPatch = (r: number, theta: number, color: string, rough: number) => {
        const g = new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, theta);
        g.rotateX(Math.PI / 2);
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: rough }));
        m.scale.set(0.94, 1.0, 0.9);
        return m;
      };
      eyeG.add(capPatch(0.0355, 1.02, "#4a2e15", 0.5));   // iris
      eyeG.add(capPatch(0.0368, 0.45, "#070505", 0.42));  // pupil
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.0020, 8, 8),
        new THREE.MeshBasicMaterial({ color: "#c9c9c9", fog: false }));
      hl.position.set(-0.0055, 0.009, 0.0315);
      eyeG.add(hl);
      // lid shell: skin cap pivoting at the ball centre. At rest the
      // dome tucks up toward the brow and only its rim band crosses the
      // iris top; swept down, the rim lands below the eye centre and
      // the eye is fully covered.
      const lidPivot = new THREE.Group();
      lidPivot.rotation.x = LID_OPEN_X;
      eyeG.add(lidPivot);
      this.lidPivots.push(lidPivot);
      const lidShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.0378, 28, 16, 0, Math.PI * 2, 0, 2.2),
        new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.75, side: THREE.DoubleSide }));
      lidShell.scale.set(0.94, 1.0, 0.9);
      lidPivot.add(lidShell);
      // lash line ON the rim: torus arc pre-rotated into the rim plane
      const lashGeo = new THREE.TorusGeometry(0.0305, 0.0030, 8, 28, Math.PI * 0.9);
      lashGeo.rotateZ(Math.PI * 0.05);
      lashGeo.rotateX(Math.PI / 2);
      const lash = new THREE.Mesh(lashGeo, std(INK, 0.6));
      lash.scale.set(0.94, 1, 0.9);
      lash.position.y = -0.0223;
      lidPivot.add(lash);
      // worried brow: tube slanting UP toward the centre (sad, per design)
      const browPts: [number, number, number][] = [
        [s * 0.104, 0.072, surfZ(s * 0.104, 0.072) + 0.002],
        [s * 0.070, 0.088, surfZ(s * 0.070, 0.088) + 0.004],
        [s * 0.036, 0.096, surfZ(s * 0.036, 0.096) + 0.004],
        [s * 0.012, 0.090, surfZ(s * 0.012, 0.090) + 0.002],
      ];
      const brow = lock(browPts, [0.0078, 0.0086, 0.0086, 0.007], std("#43322a", 0.8), 12, 8);
      brow.castShadow = false;
      this.headG.add(brow);
    }
    // nose: a small soft volume, mostly embedded so it shades, not balls
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 10), skin);
    nose.scale.set(0.7, 0.95, 0.5);
    nose.position.set(0, -0.052, surfZ(0, -0.052) - 0.006);
    this.headG.add(nose);
    // mouth: small tube, ends drooping a breath (sad-neutral), in a
    // pale natural lip tone — not a red line
    const mouth = lock([
      [-0.020, -0.104, surfZ(-0.020, -0.104) + 0.001],
      [-0.007, -0.1085, surfZ(-0.007, -0.1085) + 0.002],
      [0.007, -0.1085, surfZ(0.007, -0.1085) + 0.002],
      [0.020, -0.104, surfZ(0.020, -0.104) + 0.001],
    ], [0.0038, 0.0046, 0.0046, 0.0038], std("#ac8574", 0.8), 12, 8);
    mouth.castShadow = false;
    this.headG.add(mouth);
    this.body.add(this.headG);

    // ---------- hair: crown cap with a centre part ----------
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.196, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.36), hair);
    crown.scale.set(1.0, 1.06, 0.96);
    crown.castShadow = true;
    { // shape the fringe edge: lift at the centre part, sweep down at the sides
      const p = crown.geometry.attributes.position as THREE.BufferAttribute;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        if (v.z > 0.05 && v.y < 0.02) {
          const part = Math.exp(-Math.pow(v.x / 0.045, 2));       // 1 at centre
          v.y += 0.028 * part;                                     // parting lift
          v.z -= 0.010 * (1 - part);
        }
        p.setXYZ(i, v.x, v.y, v.z);
      }
      crown.geometry.computeVertexNormals();
    }
    this.headG.add(crown);

    // ---------- hair locks (figure space — they outlive the head) ------
    const locks = new THREE.Group();
    // side curtains: crown -> beside the face -> floor -> pool tips
    for (const s of [-1, 1]) {
      locks.add(lock([
        [s * 0.115, 0.665, 0.315], [s * 0.180, 0.47, 0.345], [s * 0.192, 0.24, 0.315],
        [s * 0.190, 0.075, 0.22], [s * 0.192, 0.02, -0.02],
      ], [0.052, 0.058, 0.054, 0.040, 0.010], s < 0 ? hair : hairHi));
      locks.add(lock([ // back-side lock
        [s * 0.145, 0.65, 0.17], [s * 0.198, 0.44, 0.10], [s * 0.20, 0.20, -0.03],
        [s * 0.195, 0.05, -0.30], [s * 0.185, 0.018, -0.58],
      ], [0.055, 0.06, 0.055, 0.04, 0.010], hair));
    }
    // back mass: three locks over the back of the head, trailing to the floor pool
    for (const [x, r] of [[-0.075, 0.062], [0, 0.07], [0.075, 0.062]] as const) {
      locks.add(lock([
        [x, 0.675, 0.20], [x * 1.1, 0.50, 0.045], [x * 1.05, 0.28, -0.16],
        [x, 0.07, -0.42], [x * 0.9, 0.02, -0.78],
      ], [r, r + 0.006, 0.055, 0.038, 0.010], hair));
    }
    this.body.add(locks);

    // ---------- nurse cap over the crown + red cross relief -----------
    const capG = new THREE.Group();
    const capBase = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), std(CAP, 0.85));
    capBase.scale.set(0.148, 0.052, 0.118);
    capBase.castShadow = true;
    capG.add(capBase);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.130, 0.013, 8, 28), std(CAP, 0.85));
    band.scale.set(1, 0.42, 1);                       // flattened rim hugging the cap base
    band.position.set(0, -0.020, 0.006);
    band.rotation.x = -0.10;
    capG.add(band);
    const crossMat = std(CROSS, 0.7);
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.015, 0.005), crossMat);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.046, 0.005), crossMat);
    c1.position.set(0, 0.030, 0.104); c2.position.set(0, 0.030, 0.104);
    c1.rotation.x = c2.rotation.x = -0.28;
    capG.add(c1, c2);
    capG.position.set(0, 0.155, -0.018);
    capG.rotation.x = -0.16;
    this.headG.add(capG);

    // ---------- arms (sleeve + forearm + hand), aimed per-frame -------
    for (const [arm, s] of [[this.armL, -1], [this.armR, 1]] as const) {
      arm.up = seg(0.052, 0.034, dress);            // white short sleeve + upper arm
      arm.fore = seg(0.027, 0.021, skin);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.034, 0.014, 0.048);
      palm.castShadow = true;
      arm.hand.add(palm);
      for (let fi = 0; fi < 4; fi++) {              // finger hints, splayed
        const fg = seg(0.0062, 0.0042, skin);
        fg.name = `finger${fi}`;
        arm.hand.add(fg);
      }
      this.body.add(arm.up, arm.fore, arm.hand);
      void s;
    }
    this.dragRoot.add(this.body);
    this.buildStandFigure();
    this.standFigure.visible = false;
    this.group.add(this.dragRoot, this.standFigure);
    this.group.visible = false;
  }

  /** The flashback-alive standing figure: the SAME head/eye construction
   *  as the ghost (structured iris + pupil + pivoting lid shells on the
   *  shared lid parameter), recoloured warm and softened — normal face,
   *  light worry, no spiral, no corpse pallor. Dress falls straight to
   *  the floor following the body; the long hair stays the silhouette,
   *  falling behind her and at her sides the way standing hair does.
   *  Local space: origin at the floor under the feet, +Z facing. */
  private buildStandFigure() {
    const skin = std(SKIN_ALIVE, 0.75);
    const hair = std(HAIR, 0.62), hairHi = std(HAIR_HI, 0.55);
    const dress = std(DRESS, 0.95), dressSh = std(DRESS_SH, 0.95);
    const g = this.standFigure;
    const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

    // ---------- lower: shaped skirt + legs + shoes (figure space) ----
    // The pose (staging L23a): her LEFT foot has just stepped down one
    // tread (figure y 0 = that tread), her RIGHT foot is still on the
    // tread above (+0.17). The skirt is a real A-line that ENDS below
    // the knee — legs and white nurse shoes show under the hem; no more
    // floor-length cone hiding everything.
    const lower = new THREE.Group();
    this.standLower = lower;
    g.add(lower);
    const skirtMat = new THREE.MeshStandardMaterial({ color: DRESS, roughness: 0.95, side: THREE.DoubleSide });
    const skirtProf: THREE.Vector2[] = [
      [0.305, 0.395], [0.295, 0.44], [0.268, 0.52], [0.228, 0.62],
      [0.192, 0.72], [0.160, 0.80], [0.152, 0.86],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtProf, 28), skirtMat);
    skirt.castShadow = true;
    lower.add(skirt);
    // legs: the stepping leg reaches down nearly straight (toe planted
    // on the lower tread); the support leg bends at the knee, bearing
    // her weight as she lowers herself — the moment BEFORE the fall.
    const legDefs = [
      { hip: v3(-0.088, 0.80, 0.03), knee: v3(-0.175, 0.42, 0.155), ankle: v3(-0.218, 0.085, 0.190), shoe: v3(-0.218, 0.028, 0.212) },
      { hip: v3(0.088, 0.815, -0.03), knee: v3(0.195, 0.52, -0.03), ankle: v3(0.218, 0.278, -0.196), shoe: v3(0.218, 0.221, -0.174) },
    ];
    const shoeMat = std(CAP, 0.6);
    for (const L of legDefs) {
      const thigh = seg(0.056, 0.042, skin); aim(thigh, L.hip, L.knee); lower.add(thigh);
      const shin = seg(0.039, 0.028, skin); aim(shin, L.knee, L.ankle); lower.add(shin);
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), shoeMat);
      shoe.scale.set(0.056, 0.030, 0.118);
      shoe.position.copy(L.shoe);
      shoe.rotation.y = -0.51; // toes point down-flight, like her gaze
      shoe.castShadow = true;
      lower.add(shoe);
    }

    // ---------- upper: pivots at the waist, bends as she steps down ---
    const upper = new THREE.Group();
    this.standUpper = upper;
    upper.position.set(0, 0.80, -0.01);
    upper.rotation.set(0.16, 0, -0.05); // waist flexes forward; a breath of lean toward the rail she grips
    g.add(upper);

    // torso lathe: a real waist (narrow), bust, shoulder slope, collar
    const torsoProf: THREE.Vector2[] = [
      [0.152, -0.06], [0.147, 0.0], [0.150, 0.08], [0.163, 0.20],
      [0.170, 0.27], [0.156, 0.35], [0.130, 0.42], [0.088, 0.475],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProf, 28), dress);
    torso.castShadow = true;
    upper.add(torso);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.007, 8, 24), dressSh);
    seam.rotation.x = Math.PI / 2; seam.scale.set(1, 1, 0.75);
    seam.position.set(0, 0.03, 0);
    upper.add(seam);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.014, 8, 24), dressSh);
    collar.rotation.x = Math.PI / 2; collar.scale.set(1, 1, 0.7);
    collar.position.set(0, 0.478, 0.004);
    upper.add(collar);

    // ---------- neck + head: turned + pitched down the flight ---------
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.1, 12), skin);
    neck.position.set(0, 0.535, 0.01);
    upper.add(neck);
    const headG = new THREE.Group();
    headG.position.set(0, 0.64, 0.01);
    headG.rotation.set(0.30, -0.30, 0); // gaze down the stairs she is descending, face still readable
    upper.add(headG);
    const head = new THREE.Mesh(headGeo(), skin);
    head.castShadow = true;
    headG.add(head);

    // eyes: identical structure to the ghost's — eyeball, iris cap,
    // pupil cap, tiny catchlight, pivoting lid shell on the same
    // LID_OPEN_X/LID_CLOSED_X sweep (the shared blink parameter).
    for (const s of [-1, 1]) {
      const ex = s * 0.066, ey = -0.008;
      const ez = surfZ(ex, ey);
      const eyeG = new THREE.Group();
      eyeG.position.set(ex, ey, ez - 0.0178);
      eyeG.rotation.z = -s * 0.085;
      headG.add(eyeG);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.0345, 28, 20),
        new THREE.MeshStandardMaterial({ color: "#241407", roughness: 0.55 }));
      ball.scale.set(0.94, 1.0, 0.9);
      eyeG.add(ball);
      const capPatch = (r: number, theta: number, color: string, rough: number) => {
        const cg = new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, theta);
        cg.rotateX(Math.PI / 2);
        const m = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color, roughness: rough }));
        m.scale.set(0.94, 1.0, 0.9);
        return m;
      };
      eyeG.add(capPatch(0.0355, 1.02, "#4a2e15", 0.5));   // iris
      eyeG.add(capPatch(0.0368, 0.45, "#070505", 0.42));  // pupil
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.0020, 8, 8),
        new THREE.MeshBasicMaterial({ color: "#c9c9c9", fog: false }));
      hl.position.set(-0.0055, 0.009, 0.0315);
      eyeG.add(hl);
      const lidPivot = new THREE.Group();
      lidPivot.rotation.x = LID_OPEN_X;
      eyeG.add(lidPivot);
      this.standLidPivots.push(lidPivot);
      const lidShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.0378, 28, 16, 0, Math.PI * 2, 0, 2.2),
        new THREE.MeshStandardMaterial({ color: SKIN_ALIVE, roughness: 0.75, side: THREE.DoubleSide }));
      lidShell.scale.set(0.94, 1.0, 0.9);
      lidPivot.add(lidShell);
      const lashGeo = new THREE.TorusGeometry(0.0305, 0.0030, 8, 28, Math.PI * 0.9);
      lashGeo.rotateZ(Math.PI * 0.05);
      lashGeo.rotateX(Math.PI / 2);
      const lash = new THREE.Mesh(lashGeo, std(INK, 0.6));
      lash.scale.set(0.94, 1, 0.9);
      lash.position.y = -0.0223;
      lidPivot.add(lash);
      // brow: GENTLE worry only — near level, the inner end a breath up
      // (the ghost's hard sad slant belongs to the dead Mirah)
      const browPts: [number, number, number][] = [
        [s * 0.104, 0.066, surfZ(s * 0.104, 0.066) + 0.002],
        [s * 0.070, 0.076, surfZ(s * 0.070, 0.076) + 0.004],
        [s * 0.036, 0.080, surfZ(s * 0.036, 0.080) + 0.004],
        [s * 0.012, 0.075, surfZ(s * 0.012, 0.075) + 0.002],
      ];
      const brow = lock(browPts, [0.0072, 0.008, 0.008, 0.0066], std("#4a3628", 0.8), 12, 8);
      brow.castShadow = false;
      headG.add(brow);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 10), skin);
    nose.scale.set(0.7, 0.95, 0.5);
    nose.position.set(0, -0.052, surfZ(0, -0.052) - 0.006);
    headG.add(nose);
    // mouth: near-straight, a warmer natural lip tone than the ghost's
    const mouth = lock([
      [-0.020, -0.1035, surfZ(-0.020, -0.1035) + 0.001],
      [-0.007, -0.107, surfZ(-0.007, -0.107) + 0.002],
      [0.007, -0.107, surfZ(0.007, -0.107) + 0.002],
      [0.020, -0.1035, surfZ(0.020, -0.1035) + 0.001],
    ], [0.0038, 0.0046, 0.0046, 0.0038], std("#b0826e", 0.8), 12, 8);
    mouth.castShadow = false;
    headG.add(mouth);

    // ---------- hair: crown cap with a centre part (as the ghost) -----
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.196, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.36), hair);
    crown.scale.set(1.0, 1.06, 0.96);
    crown.castShadow = true;
    {
      const p = crown.geometry.attributes.position as THREE.BufferAttribute;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        if (v.z > 0.05 && v.y < 0.02) {
          const part = Math.exp(-Math.pow(v.x / 0.045, 2));
          v.y += 0.028 * part;
          v.z -= 0.010 * (1 - part);
        }
        p.setXYZ(i, v.x, v.y, v.z);
      }
      crown.geometry.computeVertexNormals();
    }
    headG.add(crown);

    // ---------- hair locks: long — down her back + framing her sides --
    // (upper-body space: figure y - 0.80, z + 0.01)
    const locks = new THREE.Group();
    for (const s of [-1, 1]) {
      locks.add(lock([ // side lock: crown -> beside the face -> chest
        [s * 0.125, 0.80, 0.07], [s * 0.185, 0.58, 0.085], [s * 0.195, 0.32, 0.06],
        [s * 0.19, 0.14, 0.02],
      ], [0.050, 0.056, 0.050, 0.012], s < 0 ? hair : hairHi));
      locks.add(lock([ // back-side lock: crown -> shoulder blade -> below the waist
        [s * 0.15, 0.80, -0.04], [s * 0.20, 0.52, -0.09], [s * 0.20, 0.18, -0.14],
        [s * 0.185, -0.10, -0.16],
      ], [0.054, 0.058, 0.050, 0.012], hair));
    }
    for (const [x, r] of [[-0.07, 0.058], [0, 0.066], [0.07, 0.058]] as const) {
      locks.add(lock([ // back mass: straight down the back, past the waist
        [x, 0.82, -0.09], [x * 1.1, 0.54, -0.16], [x * 1.05, 0.18, -0.19],
        [x, -0.14, -0.20],
      ], [r, r + 0.006, 0.052, 0.012], hair));
    }
    upper.add(locks);

    // ---------- nurse cap over the crown + red cross relief -----------
    const capG = new THREE.Group();
    const capBase = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), std(CAP, 0.85));
    capBase.scale.set(0.148, 0.052, 0.118);
    capBase.castShadow = true;
    capG.add(capBase);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.130, 0.013, 8, 28), std(CAP, 0.85));
    band.scale.set(1, 0.42, 1);
    band.position.set(0, -0.020, 0.006);
    band.rotation.x = -0.10;
    capG.add(band);
    const crossMat = std(CROSS, 0.7);
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.015, 0.005), crossMat);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.046, 0.005), crossMat);
    c1.position.set(0, 0.030, 0.104); c2.position.set(0, 0.030, 0.104);
    c1.rotation.x = c2.rotation.x = -0.28;
    capG.add(c1, c2);
    capG.position.set(0, 0.155, -0.018);
    capG.rotation.x = -0.16;
    headG.add(capG);

    // ---------- arms (sleeve + forearm + palm), posed per-frame -------
    for (const [arm, s] of [[this.standArmL, -1], [this.standArmR, 1]] as const) {
      arm.up = seg(0.052, 0.034, dress);
      arm.fore = seg(0.027, 0.021, skin);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.036, 0.015, 0.052);
      palm.castShadow = true;
      arm.hand.add(palm);
      upper.add(arm.up, arm.fore, arm.hand);
      void s;
    }
    // balance-hand fingers: short soft curls off the left palm (static —
    // the balance hand holds one fixed pose point, STAND_BALANCE_HAND)
    const H = STAND_BALANCE_HAND;
    for (let fi = 0; fi < 4; fi++) {
      const bx = (fi - 1.5) * 0.016;
      const fg = lock([
        [H.x + bx * 0.7, H.y + 0.002, H.z + 0.030],
        [H.x + bx, H.y - 0.016, H.z + 0.046],
        [H.x + bx * 1.15, H.y - 0.032, H.z + 0.040],
      ], [0.0085, 0.0078, 0.006], skin, 10, 8);
      fg.castShadow = false;
      upper.add(fg);
    }
  }

  /** Grip fingers for the stand pose, built once from the first frame's
   *  computed grip: four fingers curl OVER the stair rail (over the top,
   *  down the far side, tips under) + a thumb on her side. Points are in
   *  standUpper space, derived from the rail's real world axis so the
   *  hand genuinely wraps the rail cylinder. */
  private buildGripFingers(grip: THREE.Vector3, railDWorld: THREE.Vector3) {
    const skin = std(SKIN_ALIVE, 0.75);
    const inv = this.standUpper.matrixWorld.clone().invert();
    const A = railDWorld.clone().transformDirection(inv);         // along the rail
    const U = new THREE.Vector3(0, 1, 0).transformDirection(inv); // up
    const F = new THREE.Vector3(1, 0, 0).transformDirection(inv); // across the rail, away from her body
    const P = (a: number, u: number, f: number): [number, number, number] =>
      grip.clone().addScaledVector(A, a).addScaledVector(U, u).addScaledVector(F, f).toArray() as [number, number, number];
    for (let fi = 0; fi < 4; fi++) {
      const sp = (fi - 1.5) * 0.019;
      const fg = lock([
        P(sp, 0.028, -0.034), P(sp, 0.044, 0.010), P(sp, 0.006, 0.041), P(sp, -0.034, 0.033),
      ], [0.0082, 0.0078, 0.0068, 0.0045], skin, 14, 8);
      fg.castShadow = false;
      this.standUpper.add(fg);
    }
    const thumb = lock([P(-0.040, 0.012, -0.030), P(-0.044, -0.018, -0.026)], [0.008, 0.005], skin, 8, 8);
    thumb.castShadow = false;
    this.standUpper.add(thumb);
  }

  private poseArm(arm: typeof this.armL, shoulder: THREE.Vector3, handPos: THREE.Vector3, planted: boolean) {
    const elbow = new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52);
    elbow.x += Math.sign(shoulder.x) * 0.055;       // elbows bow outward
    elbow.y = Math.max(0.10, elbow.y - 0.015);
    elbow.z -= 0.045;                                // and a touch back
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    arm.hand.position.copy(handPos);
    arm.hand.position.y = Math.max(0.016, handPos.y);
    // fingers: children of the hand group -> HAND-LOCAL targets (figure-
    // space targets here put them under her chin — the "fangs" bug)
    const hy = arm.hand.position.y;
    arm.hand.children.forEach((ch, i) => {
      if (i === 0) return; // palm
      const fx = (i - 1.5) * 0.016;
      const from = new THREE.Vector3(fx * 0.7, 0.004, 0.030);
      const to = planted
        ? new THREE.Vector3(fx, 0.006 - hy, 0.062)
        : new THREE.Vector3(fx, -0.020, 0.045);
      aim(ch as THREE.Mesh, from, to);
    });
  }

  /** place + pose for this frame. ph = drag phase 0..1 (two plants/cycle).
   *  mode "stand" poses the flashback-alive figure instead: origin at her
   *  feet (s.y = the step she stands on), lean = s.tilt, arms at her sides
   *  with the rail-side hand reaching out — the fall itself is staging's. */
  update(s: MirahState3D) {
    this.group.visible = true;
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    const sc = s.scale ?? 1.1;
    this.group.scale.setScalar(sc);
    const lidV = Math.min(1, Math.max(0, s.lid ?? 0));
    if (s.mode === "stand") {
      this.dragRoot.visible = false;
      this.standFigure.visible = true;
      this.standFigure.rotation.z = 0; // NO one-piece lean: the pose lives in the body (waist bend, split feet, gripping hand)
      for (const p of this.standLidPivots) p.rotation.x = LID_OPEN_X + (LID_CLOSED_X - LID_OPEN_X) * lidV;
      const up = this.standUpper;
      this.group.updateMatrixWorld(true);
      const sR = new THREE.Vector3(0.165, 0.42, 0.01);
      const sL = new THREE.Vector3(-0.165, 0.42, 0.01);
      // RIGHT hand grips the open-side stair rail: the closest point on
      // the rail's real axis (pworld: through (-0.5, 1.32, -2.2), dir
      // (0, 0.309, -0.951)) to her shoulder — so the hand lands ON the
      // rail, not near it, and the fingers built from it wrap the bar.
      const railP = new THREE.Vector3(-0.5, 1.32, -2.2);
      const railD = new THREE.Vector3(0, 0.309, -0.951);
      const sRw = up.localToWorld(sR.clone());
      const tt = Math.max(0.05, Math.min(1.15, sRw.clone().sub(railP).dot(railD)));
      const gripW = railP.clone().addScaledVector(railD, tt);
      const grip = up.worldToLocal(gripW.clone());
      const elR = sR.clone().lerp(grip, 0.5).add(new THREE.Vector3(0.04, -0.105, -0.02));
      if (this.standArmR.up) aim(this.standArmR.up, sR, elR);
      if (this.standArmR.fore) aim(this.standArmR.fore, elR, grip);
      // palm rests ON TOP of the rail, its length along the bar
      const palmW = gripW.clone(); palmW.y += 0.05;
      this.standArmR.hand.position.copy(up.worldToLocal(palmW));
      {
        const inv = up.matrixWorld.clone().invert();
        const zA = railD.clone().transformDirection(inv);
        const yA = new THREE.Vector3(0, 1, 0).transformDirection(inv);
        yA.addScaledVector(zA, -yA.dot(zA)).normalize();
        const xA = new THREE.Vector3().crossVectors(yA, zA);
        this.standArmR.hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA));
      }
      if (!this.standGripBuilt) { this.buildGripFingers(grip, railD); this.standGripBuilt = true; }
      // LEFT arm out for balance: upper arm down-out, forearm up-forward
      const hL = STAND_BALANCE_HAND;
      const elL = sL.clone().lerp(hL, 0.5).add(new THREE.Vector3(-0.04, -0.085, -0.02));
      if (this.standArmL.up) aim(this.standArmL.up, sL, elL);
      if (this.standArmL.fore) aim(this.standArmL.fore, elL, hL);
      this.standArmL.hand.position.copy(hL);
      this.standArmL.hand.rotation.set(0.3, -0.4, 0);
      this.group.updateMatrixWorld(true);
      return;
    }
    this.dragRoot.visible = true;
    this.standFigure.visible = false;
    const ph = ((s.ph % 1) + 1) % 1;
    const surge = Math.abs(Math.sin(ph * Math.PI * 2));
    const reach = Math.sin(ph * Math.PI * 2);
    this.body.position.y = surge * 0.016;
    this.body.rotation.x = -surge * 0.02;
    this.headG.rotation.z = Math.sin(ph * Math.PI * 2) * 0.028;
    this.headG.rotation.x = 0.20 + surge * 0.03;
    // blink: sweep both lid shells (0 = drooped-open rest, 1 = closed)
    for (const p of this.lidPivots) p.rotation.x = LID_OPEN_X + (LID_CLOSED_X - LID_OPEN_X) * lidV;
    // hands alternate: reach >= 0 -> right planted far, left reaching (card parity)
    const plantR = new THREE.Vector3(0.175, 0.018, 0.56);
    const reachR = new THREE.Vector3(0.165, 0.105, 0.435);
    const plantL = new THREE.Vector3(-0.175, 0.018, 0.56);
    const reachL = new THREE.Vector3(-0.165, 0.105, 0.435);
    const k = (reach + 1) / 2; // 1 = right fully planted
    const handR = new THREE.Vector3().lerpVectors(reachR, plantR, k);
    const handL = new THREE.Vector3().lerpVectors(plantL, reachL, k);
    this.poseArm(this.armR, new THREE.Vector3(0.150, 0.435, 0.045), handR, reach >= 0);
    this.poseArm(this.armL, new THREE.Vector3(-0.150, 0.435, 0.045), handL, reach < 0);
    this.group.updateMatrixWorld(true);
  }
}
