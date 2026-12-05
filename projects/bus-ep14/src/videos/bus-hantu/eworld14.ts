// Ep.14 stills world — the Ep.13 eworld pattern: BusWorld (bworld,
// four light rigs) + the REAL procedural 3D cast (bagas3d / kenek3d /
// sopir3d / sebelah3d / penumpang3d ×5 variants) staged per still by
// story14. Per frame: cast staging first, then the set rig/camera
// from the spec, then the subject fill (the standing rule: a face
// NEVER drowns in the grade) and the cold rim behind the kafan
// neighbour on the jumpscare still, so the shroud's silhouette
// separates from the dark cabin.
import * as THREE from "three";
import { BusWorld } from "./bworld";
import { stillAt14 } from "./story14";
import { BagasActor3D } from "./bagas3d";
import { KenekActor3D } from "./kenek3d";
import { SopirActor3D } from "./sopir3d";
import { SebelahActor3D } from "./sebelah3d";
import { PenumpangActor3D } from "./penumpang3d";

/** fixed ambient time for the stills: chosen so the blink clocks sit
 *  open for the living actors at every still (the Ep.12 pattern).
 *  The ghost passengers ignore it — fixed lids by design. */
const T_STILL = 0.9;

export class BusStillsWorld {
  root = new THREE.Group();
  set = new BusWorld();
  private bagas = new BagasActor3D();
  private kenek = new KenekActor3D();
  private sopir = new SopirActor3D();
  private sebelah = new SebelahActor3D();
  private ibu = new PenumpangActor3D("ibu");
  private bapak = new PenumpangActor3D("bapak");
  private perempuan = new PenumpangActor3D("perempuan");
  private petugas = new PenumpangActor3D("petugas");
  private ibutua = new PenumpangActor3D("ibutua");
  /** subject fill — a soft neutral fill parked camera-side of the
   *  subject; bright stills run it low, the cabin stills higher. */
  private fill = new THREE.PointLight("#cfd8e6", 0, 8, 1.7);
  /** kafan rim — a cold edge parked BEHIND the neighbour (opposite
   *  the camera, high): it traces the hood and the top knot so the
   *  pale shrouded figure separates from the night cabin as a clear
   *  silhouette (the Ep.12/Ep.13 lesson). Jumpscare still only. */
  private rim = new THREE.PointLight("#a9c2ff", 0, 11, 1.5);
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor() {
    this.root.add(this.set.root);
    for (const a of [this.bagas, this.kenek, this.sopir, this.sebelah,
      this.ibu, this.bapak, this.perempuan, this.petugas, this.ibutua]) {
      this.root.add(a.group);
    }
    this.root.add(this.fill);
    this.root.add(this.rim);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const spec = stillAt14(f);
    const t = T_STILL;
    this.focus = spec.focus; this.cInf = spec.cInf;
    // ---- cast staging ----
    for (const a of [this.bagas, this.kenek, this.sopir, this.sebelah,
      this.ibu, this.bapak, this.perempuan, this.petugas, this.ibutua]) {
      a.group.visible = false;
    }
    if (spec.bagas) this.bagas.update(spec.bagas, t);
    if (spec.kenek) this.kenek.update(spec.kenek, t);
    if (spec.sopir) this.sopir.update(spec.sopir, t);
    if (spec.sebelah) this.sebelah.update(spec.sebelah, t);
    if (spec.ibu) this.ibu.update(spec.ibu, t);
    if (spec.bapak) this.bapak.update(spec.bapak, t);
    if (spec.perempuan) this.perempuan.update(spec.perempuan, t);
    if (spec.petugas) this.petugas.update(spec.petugas, t);
    if (spec.ibutua) this.ibutua.update(spec.ibutua, t);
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
    // ---- kafan rim: behind the neighbour, opposite the camera ----
    if (spec.sebelah && spec.sebelah.pose === "menatap") {
      const bp = new THREE.Vector3(spec.sebelah.x, 0, spec.sebelah.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        spec.sebelah.x + away.x * 2.1, 2.9, spec.sebelah.z + away.z * 2.1);
      this.rim.intensity = 11;
    } else {
      this.rim.intensity = 0;
    }
    return new THREE.Vector3(...spec.focus);
  }
}

// ================= EPISODE WORLD (33 lines, story14 planner) =========
// The Ep.13 PasarEpisodeWorld pattern scoped to Ep.14: BusWorld
// (bworld, four light rigs SIANG/SENJA/MALAM/PAGI) + the nine REAL
// procedural 3D actors, staged per frame by stageAt14. Per frame:
// planner -> set states (rig per line, epCam, focus) -> cast staging
// (ambient-gated time, so the L23 hening freezes idle life too) ->
// subject fill + kafan rim on the jumpscare line. The camera roll
// (L24 jolt) is applied by the caller after update, Ep.13 pattern.
import { stageAt14, camAt14, ambT14, rigAt14 } from "./story14";
import { LB, LE } from "./timing14";

export class BusEpisodeWorld {
  root = new THREE.Group();
  set = new BusWorld();
  private bagas = new BagasActor3D();
  private kenek = new KenekActor3D();
  private sopir = new SopirActor3D();
  private sebelah = new SebelahActor3D();
  private ibu = new PenumpangActor3D("ibu");
  private bapak = new PenumpangActor3D("bapak");
  private perempuan = new PenumpangActor3D("perempuan");
  private petugas = new PenumpangActor3D("petugas");
  private ibutua = new PenumpangActor3D("ibutua");
  /** subject fill (Ep.10 rule: a face NEVER drowns in the grade) */
  private fill = new THREE.PointLight("#cfd8e6", 0, 8, 1.7);
  /** kafan rim — a cold edge parked BEHIND the neighbour (opposite
   *  the camera, high): it traces the hood and the top knot so the
   *  pale shrouded figure separates from the night cabin as a clear
   *  silhouette (the Ep.12/Ep.13 lesson). Jumpscare line only. */
  private rim = new THREE.PointLight("#a9c2ff", 0, 11, 1.5);
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor() {
    this.root.add(this.set.root);
    for (const a of [this.bagas, this.kenek, this.sopir, this.sebelah,
      this.ibu, this.bapak, this.perempuan, this.petugas, this.ibutua]) {
      this.root.add(a.group);
    }
    this.root.add(this.fill);
    this.root.add(this.rim);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    // v3: R3F commits <primitive object={world.root}> only AFTER this
    // render pass returns, so on a cold frame the scene would still
    // be empty when the mirror's render-target feed (inside
    // set.update) samples it — pre-attach the root so the reflection
    // sees the fully staged cast even on frame one.
    if (this.root.parent !== scene) scene.add(this.root);
    const st = stageAt14(f);
    const c = camAt14(f);
    const t = ambT14(f);
    // ---- cast staging first ----
    for (const a of [this.bagas, this.kenek, this.sopir, this.sebelah,
      this.ibu, this.bapak, this.perempuan, this.petugas, this.ibutua]) {
      a.group.visible = false;
    }
    if (st.bagas) this.bagas.update(st.bagas, t);
    if (st.kenek) this.kenek.update(st.kenek, t);
    if (st.sopir) this.sopir.update(st.sopir, t);
    if (st.sebelah) this.sebelah.update(st.sebelah, t);
    if (st.ibu) this.ibu.update(st.ibu, t);
    if (st.bapak) this.bapak.update(st.bapak, t);
    if (st.perempuan) this.perempuan.update(st.perempuan, t);
    if (st.petugas) this.petugas.update(st.petugas, t);
    if (st.ibutua) this.ibutua.update(st.ibutua, t);
    // ---- set state from the planner ----
    this.set.rig = rigAt14(f);
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    // v3: the live mirror feed runs only across the L21 mirror beat,
    // angled at Bagas (the driver watches HIM in it — the narration)
    this.set.mirrorLive = f >= LB[20] - 2 && f <= LE[20] + 2;
    this.set.mirrorTarget = this.set.mirrorLive && st.bagas
      ? [st.bagas.x, (st.bagas.y ?? 0) + 1.45, st.bagas.z] : null;
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- subject fill: off the primary subject's shoulder, camera-side;
    // DIM on the jumpscare line (the S3 still's fillI 2.0 — the default
    // would bleach the corpse-pale face and kafan to flat white) ----
    const subj = st.bagas ? { x: st.bagas.x, z: st.bagas.z, h: 1.35 }
      : st.kenek ? { x: st.kenek.x, z: st.kenek.z, h: 1.35 }
      : st.sebelah ? { x: st.sebelah.x, z: st.sebelah.z, h: 1.3 }
      : st.petugas ? { x: st.petugas.x, z: st.petugas.z, h: 1.35 }
      : st.ibutua ? { x: st.ibutua.x, z: st.ibutua.z, h: 1.3 } : null;
    if (subj) {
      const dx = c.pos[0] - subj.x, dz = c.pos[2] - subj.z;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      const back = Math.min(1.15, dl * 0.45);
      this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
      this.fill.intensity = st.fillI ?? 2.6;
    } else this.fill.intensity = 0;
    // ---- kafan rim: behind the neighbour, opposite the camera ----
    if (st.sebelah && st.sebelah.pose === "menatap") {
      const bp = new THREE.Vector3(st.sebelah.x, 0, st.sebelah.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        st.sebelah.x + away.x * 2.1, 2.9, st.sebelah.z + away.z * 2.1);
      this.rim.intensity = 11;
    } else {
      this.rim.intensity = 0;
    }
    return new THREE.Vector3(...this.focus);
  }
}
