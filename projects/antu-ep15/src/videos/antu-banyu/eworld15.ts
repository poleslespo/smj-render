// Ep.15 stills world — the Ep.14 eworld pattern: RiverWorld (five
// light rigs) + the REAL procedural 3D cast (rizal3d / warga3d ×3
// variants / antu3d) staged per still by story15, plus the fishing
// LINE as a world prop (a thin cylinder rod-tip → water, with the
// RED THREAD marker riding it). Per frame: cast staging first, then
// the set rig/camera from the spec, then the subject fill (the
// standing rule: a face NEVER drowns in the grade) and the cold rim
// behind the Antu Banyu on the jumpscare still, so its wet hair mass
// separates from the dark magrib water.
import * as THREE from "three";
import { RiverWorld } from "./rworld";
import { stillAt15 } from "./story15";
import { RizalActor3D } from "./rizal3d";
import { WargaActor3D } from "./warga3d";
import { AntuActor3D } from "./antu3d";

/** fixed ambient time for the stills: chosen so the blink clocks sit
 *  open for the living actors at every still (the Ep.12 pattern).
 *  The Antu Banyu ignores it — fixed open eyes by design. */
const T_STILL = 0.9;

const DOWN = new THREE.Vector3(0, -1, 0);
const aimCyl = (m: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3) => {
  const d = new THREE.Vector3().subVectors(to, from);
  const len = Math.max(0.001, d.length());
  m.position.copy(from);
  m.quaternion.setFromUnitVectors(DOWN, d.normalize());
  m.scale.set(1, len, 1);
};

export class AntuStillsWorld {
  root = new THREE.Group();
  set = new RiverWorld();
  private rizal = new RizalActor3D();
  private leman = new WargaActor3D("leman");
  private sari = new WargaActor3D("sari");
  private roni = new WargaActor3D("roni");
  private antu = new AntuActor3D();
  /** the fishing line + its red thread marker (world prop) */
  private lineMesh: THREE.Mesh;
  private beadMesh: THREE.Mesh;
  /** subject fill — a soft neutral fill parked camera-side of the
   *  subject; bright stills run it low, the magrib still higher. */
  private fill = new THREE.PointLight("#cfd8e6", 0, 8, 1.7);
  /** ghost rim — a cold edge parked BEHIND the Antu Banyu (opposite
   *  the camera, high): it traces the hair mass and shoulders so
   *  the wet figure separates from the dark water (the Ep.12–14
   *  lesson). Jumpscare still only. */
  private rim = new THREE.PointLight("#a9c2ff", 0, 11, 1.5);
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor() {
    this.root.add(this.set.root);
    for (const a of [this.rizal, this.leman, this.sari, this.roni, this.antu]) {
      this.root.add(a.group);
    }
    const lineGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 5);
    lineGeo.translate(0, -0.5, 0);
    this.lineMesh = new THREE.Mesh(lineGeo,
      new THREE.MeshBasicMaterial({ color: "#e8e2d2", fog: false }));
    this.lineMesh.visible = false;
    this.beadMesh = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#c22e2e", fog: false }));
    this.beadMesh.scale.set(1, 1.5, 1);
    this.beadMesh.visible = false;
    this.root.add(this.lineMesh, this.beadMesh);
    this.root.add(this.fill);
    this.root.add(this.rim);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const spec = stillAt15(f);
    const t = T_STILL;
    this.focus = spec.focus; this.cInf = spec.cInf;
    // ---- cast staging ----
    for (const a of [this.rizal, this.leman, this.sari, this.roni, this.antu]) {
      a.group.visible = false;
    }
    if (spec.rizal) this.rizal.update(spec.rizal, t);
    if (spec.leman) this.leman.update(spec.leman, t);
    if (spec.sari) this.sari.update(spec.sari, t);
    if (spec.roni) this.roni.update(spec.roni, t);
    if (spec.antu) this.antu.update(spec.antu);
    // ---- the line prop ----
    if (spec.line) {
      const from = new THREE.Vector3(...spec.line.from);
      const to = new THREE.Vector3(...spec.line.to);
      aimCyl(this.lineMesh, from, to);
      this.lineMesh.visible = true;
      this.beadMesh.position.lerpVectors(from, to, spec.line.bead);
      this.beadMesh.visible = true;
    } else {
      this.lineMesh.visible = false;
      this.beadMesh.visible = false;
    }
    // ---- set state from the spec ----
    this.set.rig = spec.rig;
    this.set.epCam = { pos: spec.cam.pos, look: spec.cam.look, fov: spec.cam.fov };
    this.set.focus = spec.focus; this.set.cInf = spec.cInf;
    this.set.update(f, cam, scene);
    // ---- subject fill: parked between camera and subject ----
    {
      const fp = new THREE.Vector3(...spec.focus);
      const dir = fp.clone().sub(cam.position).normalize();
      this.fill.position.copy(fp).addScaledVector(dir, -1.7).add(new THREE.Vector3(0, 0.35, 0));
      this.fill.intensity = spec.fillI ?? 2.6;
    }
    // ---- ghost rim: behind the Antu Banyu, opposite the camera ----
    if (spec.antu && spec.antu.pose === "surface") {
      const bp = new THREE.Vector3(spec.antu.x, 0, spec.antu.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        spec.antu.x + away.x * 2.1, 2.6, spec.antu.z + away.z * 2.1);
      this.rim.intensity = 11;
    } else {
      this.rim.intensity = 0;
    }
    return new THREE.Vector3(...spec.focus);
  }
}

// ================= EPISODE WORLD (33 lines, story15 planner) =========
// The Ep.14 BusEpisodeWorld pattern scoped to Ep.15: RiverWorld
// (rworld, five light rigs PAGI/SIANG/SORE/MAGRIB/MALAM) + the five
// REAL procedural 3D actors, staged per frame by stageAt15. Per frame:
// planner -> set states (rig per line, epCam, focus) -> cast staging
// (ambient-gated time, so the L24 hening freezes idle life too) ->
// subject fill + ghost rim on the jumpscare line. The camera roll
// (L25 jolt) is applied by the caller after update, Ep.14 pattern.
// The SWIRL DISC under the hero boat turns with ambient time (its
// rotation freezes in the hening, like everything else); the disc
// itself is a uniform dark circle, so two thin arc rings ride above
// it — the visible turning of the water beneath the calm surface —
// counter-rotating, frozen by the same ambient gate.
import { stageAt15, camAt15, ambT15, rigAt15 } from "./story15";
import { LB, LE } from "./timing15";

export class AntuEpisodeWorld {
  root = new THREE.Group();
  set = new RiverWorld();
  private rizal = new RizalActor3D();
  private leman = new WargaActor3D("leman");
  private sari = new WargaActor3D("sari");
  private roni = new WargaActor3D("roni");
  private antu = new AntuActor3D();
  /** the fishing line + its red thread marker (world prop) */
  private lineMesh: THREE.Mesh;
  private beadMesh: THREE.Mesh;
  /** subject fill (Ep.10 rule: a face NEVER drowns in the grade) */
  private fill = new THREE.PointLight("#cfd8e6", 0, 8, 1.7);
  /** ghost rim — a cold edge parked BEHIND the Antu Banyu (opposite
   *  the camera, high): it traces the hair mass and shoulders so the
   *  wet figure separates from the dark magrib water (the Ep.12–14
   *  lesson). Jumpscare line only. */
  private rim = new THREE.PointLight("#a9c2ff", 0, 11, 1.5);
  /** ghost face fill — warm magrib light parked IN FRONT of the Antu
   *  Banyu's face (toward Rizal, slightly camera-side and above) on
   *  the jumpscare line only. v3 (parent eye-check of master v2):
   *  the S3 face drowned in the grade — the Rizal-parked subject
   *  fill + cold rim leave the muzzle/fangs/amber eyes unreadable
   *  at a glance. This light exists ONLY while pose === "surface"
   *  (L25), so no other shot changes. */
  private ghostFill = new THREE.PointLight("#ffc890", 0, 8, 1.7);
  /** visible swirl arcs riding the disc (see header note) */
  private swirlA = new THREE.Group();
  private swirlB = new THREE.Group();
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor() {
    this.root.add(this.set.root);
    for (const a of [this.rizal, this.leman, this.sari, this.roni, this.antu]) {
      this.root.add(a.group);
    }
    const lineGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 5);
    lineGeo.translate(0, -0.5, 0);
    this.lineMesh = new THREE.Mesh(lineGeo,
      new THREE.MeshBasicMaterial({ color: "#e8e2d2", fog: false }));
    this.lineMesh.visible = false;
    this.beadMesh = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#c22e2e", fog: false }));
    this.beadMesh.scale.set(1, 1.5, 1);
    this.beadMesh.visible = false;
    this.root.add(this.lineMesh, this.beadMesh);
    this.root.add(this.fill);
    this.root.add(this.rim);
    this.root.add(this.ghostFill);
    // swirl arcs: thin open rings over the disc at (2.7, 31.2)
    const arcMat = new THREE.MeshStandardMaterial({ color: "#46532f", roughness: 0.25, transparent: true, opacity: 0.32 });
    const arcA = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.035, 6, 40, 4.2), arcMat);
    arcA.rotation.x = Math.PI / 2;
    const arcB = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.03, 6, 40, 3.6), arcMat);
    arcB.rotation.x = Math.PI / 2;
    arcB.rotation.z = 2.1;
    this.swirlA.position.set(2.7, 0.03, 31.2);
    this.swirlB.position.set(2.7, 0.03, 31.2);
    this.swirlA.add(arcA);
    this.swirlB.add(arcB);
    this.root.add(this.swirlA, this.swirlB);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    // v3 (Ep.14 lesson): R3F commits <primitive object={world.root}>
    // only AFTER this render pass returns, so on a cold frame the
    // scene would still be empty when set.update samples it —
    // pre-attach the root so the frame sees the fully staged cast.
    if (this.root.parent !== scene) scene.add(this.root);
    const st = stageAt15(f);
    const c = camAt15(f);
    const t = ambT15(f);
    // ---- cast staging first ----
    for (const a of [this.rizal, this.leman, this.sari, this.roni, this.antu]) {
      a.group.visible = false;
    }
    if (st.rizal) this.rizal.update(st.rizal, t);
    if (st.leman) this.leman.update(st.leman, t);
    if (st.sari) this.sari.update(st.sari, t);
    if (st.roni) this.roni.update(st.roni, t);
    if (st.antu) this.antu.update(st.antu);
    // ---- the line prop ----
    if (st.line) {
      const from = new THREE.Vector3(...st.line.from);
      const to = new THREE.Vector3(...st.line.to);
      aimCyl(this.lineMesh, from, to);
      this.lineMesh.visible = true;
      this.beadMesh.position.lerpVectors(from, to, st.line.bead);
      this.beadMesh.visible = true;
    } else {
      this.lineMesh.visible = false;
      this.beadMesh.visible = false;
    }
    // ---- set state from the planner ----
    this.set.rig = rigAt15(f);
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- the swirl turns with ambient time (frozen in the hening) ----
    const swirl = this.set.root.getObjectByName("swirl");
    if (swirl) swirl.rotation.z = t * 0.45;
    this.swirlA.rotation.y = t * 0.45;
    this.swirlB.rotation.y = -t * 0.6;
    // ---- v4 ambient life: the river drifts and the hero boat
    // rides the water (user review, defect 6 — boat shots read as
    // stills). The bob ramps to ZERO across the hening → jumpscare
    // span (L24–L25) so the locked S3 staging stays exact, and
    // eases back in afterwards. ----
    this.set.driftT = t;
    const ramp = (a: number, b: number) => Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
    const bobK = (1 - ramp(LB[23] - 20, LB[23])) * ramp(LE[24], LE[24] + 20);
    const boat = this.set.boat;
    boat.position.y = 0.06 + Math.sin(t * 1.15) * 0.008 * bobK;
    boat.rotation.z = Math.sin(t * 0.8) * 0.005 * bobK;
    boat.rotation.x = Math.sin(t * 0.95 + 1) * 0.004 * bobK;
    // ---- subject fill: off the primary subject's shoulder, camera-side;
    // DIM on the hening/jumpscare lines (the S3 still's fillI 2.1 — the
    // default would bleach the slime-wet face flat) ----
    const subj = st.rizal ? { x: st.rizal.x, z: st.rizal.z, h: 1.35 }
      : st.leman ? { x: st.leman.x, z: st.leman.z, h: 1.35 }
      : st.sari ? { x: st.sari.x, z: st.sari.z, h: 1.35 }
      : st.roni ? { x: st.roni.x, z: st.roni.z, h: 1.35 }
      : st.antu ? { x: st.antu.x, z: st.antu.z, h: 1.3 } : null;
    if (subj) {
      const dx = c.pos[0] - subj.x, dz = c.pos[2] - subj.z;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      const back = Math.min(1.15, dl * 0.45);
      this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
      this.fill.intensity = st.fillI ?? 2.6;
    } else this.fill.intensity = 0;
    // the glimpsed hand (L19): the subject is the HAND, not Rizal —
    // park the fill camera-side of the line's water entry so the long
    // pale nails read instead of drowning in the dark water.
    if (st.antu && st.antu.pose === "hand" && st.line) {
      const hp = new THREE.Vector3(...st.line.to);
      const hdir = hp.clone().sub(cam.position).normalize();
      this.fill.position.copy(hp).addScaledVector(hdir, -1.2).add(new THREE.Vector3(0, 0.5, 0));
      this.fill.intensity = 2.4;
    }
    // ---- ghost rim: behind the Antu Banyu, opposite the camera ----
    if (st.antu && st.antu.pose === "surface") {
      const bp = new THREE.Vector3(st.antu.x, 0, st.antu.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        st.antu.x + away.x * 2.1, 2.6, st.antu.z + away.z * 2.1);
      this.rim.intensity = 11;
    } else {
      this.rim.intensity = 0;
    }
    // ---- ghost face fill: L25 only (pose "surface"). Parked in
    // front of the ghost's face — toward Rizal (-z), slightly
    // camera-side (+x) and above — so the muzzle/cheek/amber-eye
    // plane catches warm magrib light instead of drowning. The two
    // faces sit a hand's breadth apart, so Rizal catches some spill;
    // the toon ramp caps his already-lit face, and the smoke test
    // (f3260) is the judge. Intensity tuned by smoke test (v3: 3.0).
    if (st.antu && st.antu.pose === "surface") {
      this.ghostFill.position.set(st.antu.x + 0.5, 1.3, st.antu.z - 0.95);
      this.ghostFill.intensity = 3.0;
    } else {
      this.ghostFill.intensity = 0;
    }
    return new THREE.Vector3(...this.focus);
  }
}
