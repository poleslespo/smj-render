// organic3d.ts — ORGANIC character construction kit (Track A upgrade,
// user-approved 6 Dec 2026). Replaces the assembled-primitive way of
// building SMJ actors (raw Box/Cylinder/Cone meshes tucked together —
// the root cause of seam rings at joints, the "cincin" arm artifact of
// Ep.15, and the stiff blocky read) with ONE-SURFACE-FORMED bodies:
//
//   - torso + neck: ONE continuous LatheGeometry spline profile
//     (never a cylinder neck tucked into a separate torso).
//   - limbs: lofted segments — a radius profile (shoulder → muscle
//     bulge → joint) swept along the bone with hemispheric caps, so a
//     segment is a single closed surface, not a cylinder.
//   - joints: a ball slightly LARGER than both segment ends it joins,
//     parented at the pivot, so a rotating joint never opens a gap or
//     leaves a bright seam ring.
//   - head: a displaced-sphere SCULPT (jaw taper, cheeks, brow ridge
//     and the NOSE as a gaussian bump pushed out of the same surface —
//     a nose IS the face pushed forward, never a glued-on sphere).
//   - hair / fringe / cloth folds: swept tapered tubes MERGED into the
//     base geometry (mergeGeometries) so they shade as one surface.
//   - rigid add-ons (sandal soles, buckles): ExtrudeGeometry WITH
//     bevel — no raw sharp boxes.
//
// Techniques distilled from: threejs-game-studio procedural-modeling
// reference (hero character recipe; lathe/tube/extrude constructor
// table; toCreasedNormals for selective smoothing) and the
// img2threejs/video2threejs rule "one mesh, sculpted — never
// assembled" (anything that shares skin shares a mesh; joint balls
// larger than the tube ends they cap; one continuous profile for
// neck + torso).
//
// Proportions law (standing, from the 3D character redesign):
// head width = 1.30–1.45 × torso width; limbs crescent-taper
// (radius peaks ~30 % along the segment, ±0.20 taper class) and are
// NEVER skinny. buildBody() enforces the head/torso ratio by
// construction and warns when a spec breaks it.
//
// Rig contract (same shape the episode actors use): a floor-origin
// `group` (+Z facing), named joint groups — torso (waist origin),
// head (neck pivot), shoulder/elbow/hand, hip/knee/ankle — posed by
// FK group rotations in the actor's update().
import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

export const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };

/** Smooth a (x, y) profile through Catmull-Rom (THREE.SplineCurve) and
 *  return `samples` Vector2 points. Use for lathe profiles so authored
 *  control points become a continuous spline, never a polygon. */
export const smoothProfile = (pts: [number, number][], samples = 48): THREE.Vector2[] => {
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return curve.getPoints(samples);
};

/** Lathe form from a (radius, y) profile. `ellipse` scales x/z so a
 *  torso can be wider than deep. `crease` (radians) applies
 *  toCreasedNormals: normals stay smooth below the angle and split at
 *  authored hard boundaries (hems, collar lines). */
export const latheForm = (
  profile: [number, number][],
  mat: THREE.Material,
  opts: { segments?: number; ellipse?: [number, number]; crease?: number; samples?: number } = {},
) => {
  let g: THREE.BufferGeometry = new THREE.LatheGeometry(
    smoothProfile(profile, opts.samples ?? 48), opts.segments ?? 36);
  if (opts.ellipse) g.scale(opts.ellipse[0], 1, opts.ellipse[1]);
  if (opts.crease !== undefined) g = toCreasedNormals(g, opts.crease);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};

/** Tapered swept tube along a Catmull-Rom curve (hair locks, brows,
 *  mouth, straps, sarong folds). `radii` are interpolated along the
 *  length. Open ends are fine for surface jewellery; for limb-like
 *  runs use limbSegment() which is closed. */
export const sweepForm = (
  pts: [number, number, number][],
  radii: number[],
  mat: THREE.Material,
  seg = 24,
  radial = 10,
) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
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
      uv.push(u, j / radial);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};

/** Crescent radius profile: r0 at the top joint, a muscle bulge
 *  peaking ~30 % down, r1 at the far joint. `bulge` is the extra
 *  radius at the peak (the ±0.20 taper class of the proportions law:
 *  bulge ≈ 0.15–0.25 × mean radius). */
export const crescentRadius = (r0: number, r1: number, bulge: number) => (t: number) => {
  const base = lerp(r0, r1, smooth(t));
  const bump = Math.exp(-Math.pow((t - 0.3) / 0.24, 2));
  return base + bulge * bump * (1 - smooth((t - 0.75) / 0.25) * 0.6);
};

/** A limb segment as ONE closed lofted surface: hemispheric cap at
 *  the pivot (origin, top), crescent-taper shaft pointing down -Y,
 *  hemispheric cap at the far end. Because the caps are part of the
 *  same surface, the segment end is a smooth dome that nests inside
 *  the joint ball — no open tube end, no seam ring. */
export const limbSegment = (
  len: number,
  r0: number,
  r1: number,
  bulge: number,
  mat: THREE.Material,
  radial = 20,
) => {
  const radiusAt = crescentRadius(r0, r1, bulge);
  const rings: { y: number; r: number }[] = [];
  const capSegs = 5, shaftSegs = 14;
  for (let i = 0; i <= capSegs; i++) {           // top dome (pole at +r0)
    const a = (i / capSegs) * (Math.PI / 2);
    rings.push({ y: r0 * Math.cos(a) * 0.92, r: Math.max(0.0001, r0 * Math.sin(a)) });
  }
  for (let i = 1; i <= shaftSegs; i++) {          // shaft
    const t = i / shaftSegs;
    rings.push({ y: -len * t, r: radiusAt(t) });
  }
  for (let i = 1; i <= capSegs; i++) {            // bottom dome (pole at -len - r1)
    const a = (i / capSegs) * (Math.PI / 2);
    rings.push({ y: -len - r1 * Math.sin(a) * 0.92, r: Math.max(0.0001, r1 * Math.cos(a)) });
  }
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  rings.forEach((ring, i) => {
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      pos.push(Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r);
      uv.push(j / radial, i / (rings.length - 1));
    }
  });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};

/** Joint ball: MUST be larger than both segment ends it joins
 *  (video2threejs rule 11) so rotation never exposes a gap. */
export const jointBall = (r: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat);
  m.castShadow = true;
  return m;
};

/** Merge several geometries into ONE mesh (hair mass, hand, foot).
 *  UVs are stripped: SMJ materials are untextured, and mergeGeometries
 *  needs a consistent attribute set. Inputs are transformed BEFORE
 *  the call (apply matrix to the geometry, not via a parent mesh).
 *  When every input is indexed, the merge stays indexed and each part
 *  keeps its authored smooth normals (no faceted recompute). */
export const mergeSkin = (geoms: THREE.BufferGeometry[], mat: THREE.Material) => {
  const allIndexed = geoms.every((g) => g.index !== null);
  const parts = geoms.map((g) => {
    const c = allIndexed ? g.clone() : g.toNonIndexed();
    c.deleteAttribute("uv");
    return c;
  });
  const merged = mergeGeometries(parts, false);
  if (!merged) throw new Error("mergeSkin: mergeGeometries returned null");
  if (!allIndexed) merged.computeVertexNormals();
  const m = new THREE.Mesh(merged, mat);
  m.castShadow = true;
  return m;
};

/** Rigid add-on with a real bevel (sandal sole, buckle, badge):
 *  ExtrudeGeometry with bevelEnabled — never a raw sharp box. */
export const beveledPlate = (
  shape: THREE.Shape,
  depth: number,
  bevel: number,
  mat: THREE.Material,
) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, bevelEnabled: true,
    bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20,
  });
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};

// ---------------------------------------------------------------------
// Head sculpt
// ---------------------------------------------------------------------
export type HeadSpec = {
  r: number;            // base radius (head width = 2r × xScale)
  jawTaper?: number;    // 0..1 how strongly the jaw narrows (default .16)
  cheek?: number;       // cheek hint strength
  brow?: number;        // brow ridge strength
  noseAmp?: number;     // nose bump height as a fraction of r (default .17)
  noseY?: number;       // nose centre, normalised y (default -.16)
  chin?: number;        // slight chin push
};

/** One-mesh head: a subdivided sphere displaced by smooth fields —
 *  jaw taper, cheek planes, brow ridge, chin, and the nose as a
 *  gaussian bump of the SAME surface. Returns the geometry plus
 *  `surfZ(x, y)` (ellipsoid front-surface depth) for seating the
 *  face features (eyes/brows/mouth are surface jewellery on it). */
export const sculptHead = (spec: HeadSpec) => {
  const R = spec.r;
  const jaw = spec.jawTaper ?? 0.16, cheek = spec.cheek ?? 0.5;
  const brow = spec.brow ?? 0.5, noseAmp = (spec.noseAmp ?? 0.135) * R;
  const noseY = spec.noseY ?? -0.16, chin = spec.chin ?? 0.3;
  const g = new THREE.SphereGeometry(R, 56, 40);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const nx = v.x / R, ny = v.y / R, nz = v.z / R;
    v.y *= 1.05; v.z *= 0.94;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.35);
      v.x *= 1 - jaw * k;                                   // jaw taper
      v.z *= 1 - 0.05 * k;
      if (ny > -0.62 && ny < -0.18) v.x *= 1 + 0.022 * cheek; // cheek hint
      if (ny < -0.78) v.z += chin * 0.012 * R * (-ny - 0.78) / 0.22 * 4; // chin push
    } else if (ny > 0.22 && nz > 0) {
      v.z *= 1 + 0.035 * brow * (ny - 0.22);                // brow ridge
    }
    // nose: gaussian bump pushed along +Z out of the face surface
    // (tight falloff so the mouth below stays on the base surface)
    const d2 = (nx * nx) / 0.034 + Math.pow((ny - noseY) / 0.22, 2);
    if (nz > 0) v.z += noseAmp * Math.exp(-d2) * nz;
    // slight temple narrowing high on the skull
    if (ny > 0.45) v.x *= 1 - 0.03 * (ny - 0.45);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const surfZ = (x: number, y: number) => {
    const a = R, b = R * 1.05, c = R * 0.94;
    const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
    return q > 0 ? c * Math.sqrt(q) : 0;
  };
  return { geometry: g, surfZ };
};

// ---------------------------------------------------------------------
// Eyes (structured, with blink shells — the proven SMJ pattern)
// ---------------------------------------------------------------------
export type EyeRig = { group: THREE.Group; lid: THREE.Group; setBlink: (k: number) => void };

export const makeEye = (
  side: -1 | 1,
  opts: { x: number; y: number; surfZ: (x: number, y: number) => number; skin: THREE.Material; iris: string },
): EyeRig => {
  const group = new THREE.Group();
  const { x, y, surfZ } = opts;
  const ex = side * x, ez = surfZ(ex, y);
  const white = new THREE.Mesh(
    new THREE.SphereGeometry(0.0335, 24, 18),
    new THREE.MeshStandardMaterial({ color: "#f7f2e9", roughness: 0.35 }));
  white.scale.set(0.95, 1.0, 0.55);
  white.position.set(ex, y, ez - 0.005);
  const iris = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 14), std(opts.iris, 0.4));
  iris.scale.set(1, 1.06, 0.38);
  iris.position.set(ex, y + 0.001, ez + 0.0115);
  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(0.0115, 14, 10),
    new THREE.MeshStandardMaterial({ color: "#120a06", roughness: 0.3 }));
  pupil.scale.set(1, 1.06, 0.35);
  pupil.position.set(ex, y + 0.001, ez + 0.018);
  const hl = new THREE.Mesh(
    new THREE.CircleGeometry(0.0038, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.2, 1.2), fog: false }));
  hl.position.set(ex - side * 0.007, y + 0.010, ez + 0.0232);
  const lash = new THREE.Mesh(
    new THREE.TorusGeometry(0.0355, 0.0022, 8, 24, Math.PI * 0.6), std("#1d130c", 0.6));
  lash.scale.set(0.97, 1.03, 1);
  lash.position.set(ex, y + 0.004, ez + 0.009);
  lash.rotation.z = Math.PI * 0.2;
  // blink shell: a skin cap slightly larger than the eye, pivoted at
  // the eye centre; setBlink rotates it down over the eye.
  const lidG = new THREE.Group();
  lidG.position.set(ex, y, ez - 0.004);
  const shellGeo = new THREE.SphereGeometry(0.0398, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62);
  shellGeo.rotateX(Math.PI / 2);
  const shell = new THREE.Mesh(shellGeo, opts.skin);
  shell.scale.set(0.99, 1.05, 0.68);
  lidG.add(shell);
  // Parked-open angle VERIFIED by screenshot on this head sculpt:
  // -2.05 leaves a heavy hood over the eye (sleepy read), -2.6 parks
  // the shell fully clear, -3.1 swings its rim under the eye.
  // Always re-verify the park angle per head sculpt with a close-up.
  lidG.rotation.x = -2.6;
  group.add(white, iris, pupil, hl, lash, lidG);
  return { group, lid: lidG, setBlink: (k: number) => { lidG.rotation.x = -2.6 + clamp01(k) * 2.05; } };
};

// ---------------------------------------------------------------------
// Full body
// ---------------------------------------------------------------------
export type BodySpec = {
  skin: string; skinShade?: string; hair: string;
  shirt: string; shirtShade?: string; lower: string; lowerShade?: string;
  headR?: number;          // default 0.215
  torsoR?: number;         // torso max radius, default 0.16 (head/torso ≈ 1.34)
  sleeve?: "long" | "short" | "none";
  skirt?: boolean;         // sarong/kain lathe instead of trouser legs cover
};

export type BodyRig = {
  group: THREE.Group;
  torso: THREE.Group; head: THREE.Group;
  shoulderL: THREE.Group; shoulderR: THREE.Group;
  elbowL: THREE.Group; elbowR: THREE.Group;
  handL: THREE.Group; handR: THREE.Group;
  hipL: THREE.Group; hipR: THREE.Group;
  kneeL: THREE.Group; kneeR: THREE.Group;
  ankleL: THREE.Group; ankleR: THREE.Group;
  headSurfZ: (x: number, y: number) => number;
  dims: { height: number; headW: number; torsoW: number };
};

const WAIST_Y = 0.92, HIP_Y = 0.88;
const THIGH = 0.42, SHIN = 0.40, UARM = 0.30, FARM = 0.26;

/** Build a complete organic body on the joint-group hierarchy.
 *  Torso + neck are ONE lathe; every limb is a lofted segment with
 *  joint balls; the head is the displaced-sphere sculpt. Clothing:
 *  shirt lathe (shared profile with the torso), sleeve segments,
 *  optional sarong lathe. Face features and hair are added by the
 *  identity kit (see the test actor) so episodes keep full control
 *  of identity; buildBody seats the head group and returns surfZ. */
export const buildBody = (spec: BodySpec): BodyRig => {
  const headR = spec.headR ?? 0.215;
  const torsoR = spec.torsoR ?? 0.16;
  const ratio = (headR * 2) / (torsoR * 2);
  if (ratio < 1.3 || ratio > 1.45) {
    // eslint-disable-next-line no-console
    console.warn(`[organic3d] head/torso ratio ${ratio.toFixed(2)} outside the 1.30–1.45 law`);
  }
  const skin = std(spec.skin, 0.8);
  const hairM = std(spec.hair, 0.6);
  const shirtM = std(spec.shirt, 0.95);
  const shirtSh = std(spec.shirtShade ?? spec.shirt, 0.95);
  const lowerM = std(spec.lower, 0.95);
  void hairM;

  const group = new THREE.Group();
  const torso = new THREE.Group();
  torso.position.set(0, WAIST_Y, 0);
  group.add(torso);

  // ---- torso + neck: ONE continuous lathe profile ------------------
  // y is relative to the waist. The profile runs hem → waist → chest
  // → shoulder slope → neck → a slight flare under the jaw, so the
  // head sits IN the profile's collar, never on a tucked cylinder.
  const R = torsoR;
  const torsoProfile: [number, number][] = [
    [0.02, -0.16], [R * 1.00, -0.15], [R * 1.04, -0.05], [R * 0.90, 0.05],
    [R * 0.97, 0.18], [R * 1.05, 0.30], [R * 1.06, 0.40], [R * 0.92, 0.455],
    [R * 0.55, 0.50], [0.062, 0.515],
  ];
  const torsoMesh = latheForm(torsoProfile, shirtM, { ellipse: [1, 0.82], samples: 64 });
  torso.add(torsoMesh);
  // neck: the SAME continuous profile continued in skin — the split
  // sits exactly on the collar line and is covered by the collar
  // ring, so the surface never breaks (no tucked cylinder).
  const neckProfile: [number, number][] = [
    [0.075, 0.498], [0.058, 0.515], [0.055, 0.56], [0.062, 0.585],
  ];
  const neckMesh = latheForm(neckProfile, skin, { ellipse: [1, 0.9], samples: 24 });
  torso.add(neckMesh);
  // collar ring (authored crease at the neck line)
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.014, 10, 28), shirtSh);
  collar.rotation.x = Math.PI / 2;
  collar.scale.set(1, 0.82, 0.8);
  collar.position.set(0, 0.512, 0);
  collar.castShadow = true;
  torso.add(collar);
  // chest radius helper for seating placket / buttons / pocket
  const chestR = (y: number) => {
    const t = smoothProfile(torsoProfile, 64);
    let best = t[0], bd = 1e9;
    for (const p of t) { const d = Math.abs(p.y - y); if (d < bd) { bd = d; best = p; } }
    return best.x * 0.82; // front depth (z ellipse)
  };
  const placket = sweepForm([
    [0, 0.33, chestR(0.33) + 0.002], [0, 0.16, chestR(0.16) + 0.002], [0, 0.0, chestR(0.0) + 0.002],
  ], [0.012, 0.013, 0.012], shirtSh, 16, 8);
  placket.scale.set(1.5, 1, 0.35);
  placket.castShadow = false;
  torso.add(placket);
  for (const by of [0.30, 0.19, 0.08]) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 8), std("#17130e", 0.6));
    btn.scale.set(1, 1, 0.5);
    btn.position.set(0, by, chestR(by) + 0.004);
    torso.add(btn);
  }

  // ---- head ---------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 0.545, 0);
  torso.add(head);
  const { geometry: headGeo, surfZ } = sculptHead({ r: headR });
  const headMesh = new THREE.Mesh(headGeo, skin);
  headMesh.position.set(0, 0.125, 0);
  headMesh.castShadow = true;
  head.add(headMesh);
  const faceG = new THREE.Group();
  faceG.position.set(0, 0.125, 0);
  head.add(faceG);
  // ears: skin bumps seated on the skull sides (share the head group)
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), skin);
    ear.scale.set(0.34, 0.70, 0.52);
    ear.position.set(s * (headR * 0.985), 0.115, -0.004);
    ear.castShadow = true;
    head.add(ear);
  }
  (head as THREE.Group & { face?: THREE.Group }).face = faceG;

  // ---- arms -----------------------------------------------------------
  const sleeve = spec.sleeve ?? "short";
  const mkArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (R * 1.10), 0.445, 0);
    torso.add(shoulder);
    // shoulder ball: deltoid cap, mostly buried in the torso's
    // shoulder slope (the lathe bulges to meet it at y 0.40)
    shoulder.add(jointBall(sleeve === "none" ? 0.056 : 0.062, sleeve === "none" ? skin : shirtM));
    if (sleeve === "short") {
      // short sleeve: a shirt segment over the top ~55 % of the upper
      // arm, then a SKIN segment to the elbow — so the elbow ball
      // blends skin-to-skin instead of reading as a bead between
      // shirt and forearm. The hem ring sits on their junction.
      const sleeveSeg = limbSegment(0.17, 0.058, 0.049, 0.006, shirtM);
      shoulder.add(sleeveSeg);
      const skinSeg = limbSegment(UARM - 0.17, 0.047, 0.040, 0.005, skin);
      skinSeg.position.y = -0.155;
      shoulder.add(skinSeg);
      const hem = new THREE.Mesh(new THREE.TorusGeometry(0.0505, 0.0075, 8, 20), shirtSh);
      hem.rotation.x = Math.PI / 2;
      hem.position.set(0, -0.163, 0);
      hem.castShadow = true;
      shoulder.add(hem);
    } else {
      const upperMat = sleeve === "none" ? skin : shirtM;
      const upper = limbSegment(UARM, sleeve === "none" ? 0.050 : 0.058, 0.040, 0.008, upperMat);
      shoulder.add(upper);
    }
    const elbow = new THREE.Group();
    elbow.position.set(0, -UARM, 0);
    shoulder.add(elbow);
    elbow.add(jointBall(0.048, skin));
    const fore = limbSegment(FARM, 0.040, 0.027, 0.006, skin);
    elbow.add(fore);
    const hand = new THREE.Group();
    hand.position.set(0, -FARM + 0.004, 0);
    elbow.add(hand);
    hand.add(jointBall(0.031, skin));
    // hand: palm capsule + curled finger sweep + thumb, merged to one mesh
    const palm = new THREE.CapsuleGeometry(0.030, 0.035, 6, 12);
    palm.scale(0.95, 1, 0.55); palm.translate(0, -0.045, 0.004);
    const fingerSweep = (() => {
      const m = sweepForm(
        [[-0.020, -0.078, 0.010], [-0.007, -0.092, 0.020], [0.007, -0.092, 0.020], [0.020, -0.078, 0.010]],
        [0.013, 0.015, 0.015, 0.013], skin, 16, 8);
      return m.geometry;
    })();
    const thumb = new THREE.CapsuleGeometry(0.011, 0.028, 4, 8);
    thumb.rotateZ(side * 0.45); thumb.rotateX(0.3);
    thumb.translate(side * 0.028, -0.044, 0.014);
    const handMesh = mergeSkin([palm, fingerSweep, thumb], skin);
    hand.add(handMesh);
    return { shoulder, elbow, hand };
  };
  const armL = mkArm(-1), armR = mkArm(1);

  // ---- legs -----------------------------------------------------------
  const mkLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.088, HIP_Y, 0);
    group.add(hip);
    hip.add(jointBall(0.080, lowerM));
    const thigh = limbSegment(THIGH, 0.074, 0.050, 0.009, spec.skirt ? skin : lowerM);
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.set(0, -THIGH, 0);
    hip.add(knee);
    knee.add(jointBall(0.052, skin));
    const shin = limbSegment(SHIN, 0.050, 0.032, 0.007, skin);
    knee.add(shin);
    const ankle = new THREE.Group();
    ankle.position.set(0, -SHIN, 0);
    knee.add(ankle);
    ankle.add(jointBall(0.036, skin));
    // foot: lofted heel→toe form (displaced sphere) — never a box
    const footGeo = new THREE.SphereGeometry(0.052, 20, 14);
    footGeo.scale(0.72, 0.52, 2.05);
    const foot = new THREE.Mesh(footGeo, skin);
    foot.position.set(0, -0.028, 0.038);
    foot.castShadow = true;
    ankle.add(foot);
    return { hip, knee, ankle };
  };
  const legL = mkLeg(-1), legR = mkLeg(1);

  // ---- sarong (lofted cloth lathe) ------------------------------------
  if (spec.skirt) {
    // A-line flare: the hem band is wide enough that a swinging knee
    // (joint ball included) stays inside the cloth at full stride.
    // ORDER MATTERS: lathe profiles run bottom → top, or the winding
    // inverts and the front faces cull (the v1 sarong bug).
    const sarongProfile: [number, number][] = [
      [R * 1.34, -0.545], [R * 1.36, -0.50], [R * 1.30, -0.38], [R * 1.18, -0.22],
      [R * 1.13, -0.06], [R * 1.10, 0.028], [0.02, 0.03],
    ];
    const sarong = latheForm(sarongProfile, lowerM, { ellipse: [1, 0.90], samples: 48 });
    sarong.position.set(0, 0.015, 0);
    torso.add(sarong);
    const band = new THREE.Mesh(new THREE.TorusGeometry(R * 1.115, 0.016, 10, 32),
      std(spec.lowerShade ?? spec.lower, 0.95));
    band.rotation.x = Math.PI / 2;
    band.scale.set(1, 0.86, 0.9);
    band.position.set(0, 0.032, 0);
    band.castShadow = true;
    torso.add(band);
  }

  const height = WAIST_Y + 0.545 + 0.125 + headR * 1.05;
  return {
    group, torso, head,
    shoulderL: armL.shoulder, shoulderR: armR.shoulder,
    elbowL: armL.elbow, elbowR: armR.elbow,
    handL: armL.hand, handR: armR.hand,
    hipL: legL.hip, hipR: legR.hip,
    kneeL: legL.knee, kneeR: legR.knee,
    ankleL: legL.ankle, ankleR: legR.ankle,
    headSurfZ: surfZ,
    dims: { height, headW: headR * 2, torsoW: torsoR * 2 },
  };
};
