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
