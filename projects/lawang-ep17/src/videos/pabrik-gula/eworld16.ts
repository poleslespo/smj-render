// Ep.16 stills world — the Ep.15 eworld pattern: FactoryWorld
// (five light rigs) + the REAL procedural 3D cast (joko3d /
// warga16 ×3 variants / pengawas3d) staged per still by story16.
// Per frame: cast staging first, then the set rig/camera/spin/seal
// from the spec, then the subject fill (the standing rule: a face
// NEVER drowns in the grade), the cold rim behind the overseer on
// the jumpscare still, and JOKO'S TORCH: a real SpotLight parked
// at his right hand, aimed along his facing — in the TENGAH still
// it is the hall's only working light, raking the giant roller.
import * as THREE from "three";
import { FactoryWorld } from "./fworld";
import { stillAt16 } from "./story16";
import { JokoActor3D } from "./joko3d";
import { Warga16Actor3D } from "./warga16";
import { PengawasActor3D } from "./pengawas3d";

/** fixed ambient time for the stills: chosen so the blink clocks
 *  sit open for the living actors at every still (the Ep.12
 *  pattern). The overseer ignores it — fixed open eyes by design. */
const T_STILL = 0.9;

const _hw = new THREE.Vector3();

export class PabrikStillsWorld {
  root = new THREE.Group();
  set = new FactoryWorld();
  private joko = new JokoActor3D();
  private karso = new Warga16Actor3D("karso");
  private dewi = new Warga16Actor3D("dewi");
  private sopir = new Warga16Actor3D("sopir");
  private pengawas = new PengawasActor3D();
  /** subject fill — a soft neutral fill parked camera-side of the
   *  subject; bright stills run it low, interiors higher. */
  private fill = new THREE.PointLight("#cfd8e6", 0, 9, 1.7);
  /** ghost rim — a cold edge parked BEHIND the overseer (opposite
   *  the camera, high): it traces the pith helmet and shoulders so
   *  the pale figure separates from the dark hall (the Ep.12–15
   *  lesson). Jumpscare still only. */
  private rim = new THREE.PointLight("#a9c2ff", 0, 13, 1.5);
  /** Joko's torch beam — a spotlight at his right hand. */
  private torch = new THREE.SpotLight("#ffd9a0", 0, 16, 0.52, 0.65, 1.4);
  /** ghost shaft — a cold spot from above-front of the platform:
   *  the rim alone left the overseer's FRONT in darkness and he
   *  vanished against the hall (smoke round 2). This carves his
   *  face, helmet and tunic out of the TENGAH dark like a shaft
   *  of moonlight through the roof. Jumpscare still only. */
  private gSpot = new THREE.SpotLight("#b9ccff", 0, 26, 0.38, 0.7, 1.2);
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor() {
    this.root.add(this.set.root);
    // the overseer is TALLER than the living cast (group scale
    // about his floor origin — his feet stay planted on the deck)
    this.pengawas.group.scale.setScalar(1.08);
    for (const a of [this.joko, this.karso, this.dewi, this.sopir, this.pengawas]) {
      this.root.add(a.group);
    }
    this.root.add(this.fill);
    this.root.add(this.rim);
    this.root.add(this.torch);
    this.root.add(this.torch.target);
    this.root.add(this.gSpot);
    this.root.add(this.gSpot.target);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const spec = stillAt16(f);
    const t = T_STILL;
    this.focus = spec.focus; this.cInf = spec.cInf;
    // ---- cast staging ----
    for (const a of [this.joko, this.karso, this.dewi, this.sopir, this.pengawas]) {
      a.group.visible = false;
    }
    if (spec.joko) this.joko.update(spec.joko, t);
    if (spec.karso) this.karso.update(spec.karso, t);
    if (spec.dewi) this.dewi.update(spec.dewi, t);
    if (spec.sopir) this.sopir.update(spec.sopir, t);
    if (spec.pengawas) this.pengawas.update(spec.pengawas);
    // ---- set state from the spec ----
    this.set.rig = spec.rig;
    this.set.machineSpin = spec.spin;
    this.set.beltOff = spec.spin * 0.35;
    this.set.sealKit.visible = !!spec.seal;
    this.set.epCam = { pos: spec.cam.pos, look: spec.cam.look, fov: spec.cam.fov };
    this.set.focus = spec.focus; this.set.cInf = spec.cInf;
    this.set.update(f, cam, scene);
    // ---- subject fill: parked between camera and subject ----
    {
      const fp = new THREE.Vector3(...spec.focus);
      const dir = fp.clone().sub(cam.position).normalize();
      this.fill.position.copy(fp).addScaledVector(dir, -1.8).add(new THREE.Vector3(0, 0.4, 0));
      this.fill.intensity = spec.fillI ?? 2.4;
    }
    // ---- ghost rim: behind the overseer, opposite the camera ----
    if (spec.pengawas) {
      const bp = new THREE.Vector3(spec.pengawas.x, 0, spec.pengawas.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        spec.pengawas.x + away.x * 2.3, (spec.pengawas.y ?? 0) + 3.4, spec.pengawas.z + away.z * 2.3);
      this.rim.intensity = 13;
      this.gSpot.position.set(
        spec.pengawas.x + 2.2, (spec.pengawas.y ?? 0) + 5.4, spec.pengawas.z + 4.6);
      this.gSpot.target.position.set(
        spec.pengawas.x, (spec.pengawas.y ?? 0) + 1.35, spec.pengawas.z);
      this.gSpot.intensity = 60;
    } else {
      this.rim.intensity = 0;
      this.gSpot.intensity = 0;
    }
    // ---- Joko's torch: at his right hand, along his facing ----
    if (spec.joko && (spec.joko.pose === "torch" || spec.joko.pose === "frozen")) {
      this.joko.handWorld(_hw);
      this.torch.position.copy(_hw);
      const dir = new THREE.Vector3(Math.sin(spec.joko.yaw), 0, Math.cos(spec.joko.yaw));
      this.torch.target.position.copy(_hw).addScaledVector(dir, 4.5).add(new THREE.Vector3(0, -0.5, 0));
      this.torch.intensity = 30;
    } else {
      this.torch.intensity = 0;
    }
    return new THREE.Vector3(...spec.focus);
  }
}

// ================= EPISODE WORLD (33 lines, story16 planner) =========
// The Ep.15 AntuEpisodeWorld pattern scoped to Ep.16: FactoryWorld
// (fworld, five light rigs PAGI/SIANG/SORE/MALAM/TENGAH) + the five
// REAL procedural 3D actors, staged per frame by stageAt16. Per frame:
// planner -> set states (rig per line, epCam, focus, machine spin,
// belt offset, seal visibility) -> cast staging (ambient-gated time,
// so the L24 hening freezes idle life too) -> subject fill + ghost
// rim/shaft on the jumpscare line + Joko's torch. The camera roll
// (L25 jolt) is applied by the caller after update, Ep.14 pattern.
// The LOGBOOK PAGE (STAGING risk #4) is a canvas-texture prop on
// the office desk, visible only on L29: the new page in old spelling
// — the S4 wide alone would not sell it.
import { stageAt16, camAt16, ambT16, rigAt16, spinAt16, beltAt16, sealAt16, lineAt16 } from "./story16";
import { LB, LE } from "./timing16";
import { ctex } from "../layang/paint";

const pageTex = () => ctex("pgPage", 512, 640, (g, r) => {
  // the ghost shift's own report, in old spelling (ejaan lama):
  // oe / dj / tj, on aged paper — the residue of L29/L30.
  g.fillStyle = "#e9dfc2"; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(120,96,60,${0.04 + r() * 0.08})`;
    g.fillRect(r() * 512, r() * 640, 3 + r() * 8, 2 + r() * 5);
  }
  g.strokeStyle = "rgba(90,70,45,0.35)"; g.lineWidth = 1;
  for (let y = 150; y < 600; y += 46) {
    g.beginPath(); g.moveTo(44, y); g.lineTo(468, y); g.stroke();
  }
  g.fillStyle = "#2e2118"; g.textAlign = "center";
  g.font = "bold 34px serif";
  g.fillText("Laporan Gilingan Malam", 256, 78);
  g.font = "italic 27px serif"; g.textAlign = "left";
  const lines = [
    "Hari: Senin malam, djam 12 — 4 pagi",
    "Teboe digiling: 18 ton",
    "Goela dihasilkan: 1.800 kg",
    "Rol berdjalan sendiri,",
    "tiada operator jang hadir.",
    "Ampas berserakan di lantai.",
    "Shift mengikoeti djadwal lama.",
  ];
  lines.forEach((ln, i) => g.fillText(ln, 48, 138 + i * 46));
  // the overseer's scrawl, bottom right
  g.strokeStyle = "#2e2118"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(300, 540);
  g.bezierCurveTo(330, 508, 352, 566, 380, 530);
  g.bezierCurveTo(398, 508, 420, 552, 448, 534); g.stroke();
  g.beginPath(); g.moveTo(296, 560); g.lineTo(452, 552); g.stroke();
  g.font = "italic 22px serif"; g.textAlign = "center";
  g.fillText("Mandor shift malam", 374, 596);
});

export class PabrikEpisodeWorld {
  root = new THREE.Group();
  set = new FactoryWorld();
  private joko = new JokoActor3D();
  private karso = new Warga16Actor3D("karso");
  private dewi = new Warga16Actor3D("dewi");
  private sopir = new Warga16Actor3D("sopir");
  private pengawas = new PengawasActor3D();
  /** subject fill (Ep.10 rule: a face NEVER drowns in the grade) */
  private fill = new THREE.PointLight("#cfd8e6", 0, 9, 1.7);
  /** ghost rim — a cold edge parked BEHIND the overseer (opposite
   *  the camera, high): it traces the pith helmet and shoulders so
   *  the pale figure separates from the dark hall (the Ep.12–15
   *  lesson). Jumpscare line only. */
  private rim = new THREE.PointLight("#a9c2ff", 0, 13, 1.5);
  /** Joko's torch beam — a spotlight at his right hand. */
  private torch = new THREE.SpotLight("#ffd9a0", 0, 16, 0.52, 0.65, 1.4);
  /** ghost shaft — a cold spot from above-front of the platform:
   *  the rim alone left the overseer's FRONT in darkness and he
   *  vanished against the hall (smoke round 2). This carves his
   *  face, helmet and tunic out of the TENGAH dark like a shaft
   *  of moonlight through the roof. Jumpscare line only. */
  private gSpot = new THREE.SpotLight("#b9ccff", 0, 26, 0.38, 0.7, 1.2);
  /** the new old-spelling page, flat on the office desk (L29 only) */
  private page: THREE.Mesh;
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor() {
    this.root.add(this.set.root);
    // the overseer is TALLER than the living cast (group scale
    // about his floor origin — his feet stay planted on the deck)
    this.pengawas.group.scale.setScalar(1.08);
    for (const a of [this.joko, this.karso, this.dewi, this.sopir, this.pengawas]) {
      this.root.add(a.group);
    }
    this.root.add(this.fill);
    this.root.add(this.rim);
    this.root.add(this.torch);
    this.root.add(this.torch.target);
    this.root.add(this.gSpot);
    this.root.add(this.gSpot.target);
    // the logbook page: a plane lying flat on the office desk at
    // (19.7, 0.815, −11.15), clear of the closed ledger (19.2,
    // −11.1) and the papers (20.1, −10.9); text top toward north
    // so it reads upright from the south-side office cameras.
    this.page = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.66),
      new THREE.MeshStandardMaterial({ map: pageTex(), roughness: 0.9 }));
    this.page.rotation.x = -Math.PI / 2;
    this.page.rotateZ(0.12);
    this.page.position.set(19.7, 0.815, -11.15);
    this.page.visible = false;
    this.root.add(this.page);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    // v3 (Ep.14 lesson): R3F commits <primitive object={world.root}>
    // only AFTER this render pass returns, so on a cold frame the
    // scene would still be empty when set.update samples it —
    // pre-attach the root so the frame sees the fully staged cast.
    if (this.root.parent !== scene) scene.add(this.root);
    const st = stageAt16(f);
    const c = camAt16(f);
    const t = ambT16(f);
    // ---- cast staging first ----
    for (const a of [this.joko, this.karso, this.dewi, this.sopir, this.pengawas]) {
      a.group.visible = false;
    }
    if (st.joko) this.joko.update(st.joko, t);
    if (st.karso) this.karso.update(st.karso, t);
    if (st.dewi) this.dewi.update(st.dewi, t);
    if (st.sopir) this.sopir.update(st.sopir, t);
    if (st.pengawas) this.pengawas.update(st.pengawas);
    // ---- the logbook page: L29 only (line index 28) ----
    this.page.visible = lineAt16(f) === 28;
    // ---- set state from the planner ----
    this.set.rig = rigAt16(f);
    this.set.machineSpin = spinAt16(f);
    this.set.beltOff = beltAt16(f);
    this.set.sealKit.visible = sealAt16(f);
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- subject fill: off the primary subject's shoulder, camera-side;
    // DIM on the hening/jumpscare lines (the S3 still's fillI 2.6 — the
    // default would bleach the frozen face flat). Empty shots (L01a,
    // L01b, L18, L27b, L33a) park the fill at the focus instead, so
    // no shot ever goes black. ----
    const subj = st.joko ? { x: st.joko.x, z: st.joko.z, h: 1.35 }
      : st.dewi ? { x: st.dewi.x, z: st.dewi.z, h: 1.35 }
      : st.karso ? { x: st.karso.x, z: st.karso.z, h: 1.35 }
      : st.sopir ? { x: st.sopir.x, z: st.sopir.z, h: 1.35 }
      : st.pengawas ? { x: st.pengawas.x, z: st.pengawas.z, h: 1.3 } : null;
    if (subj) {
      const dx = c.pos[0] - subj.x, dz = c.pos[2] - subj.z;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      const back = Math.min(1.15, dl * 0.45);
      this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
      this.fill.intensity = st.fillI ?? 2.6;
    } else {
      const fp = new THREE.Vector3(...this.focus);
      const dir = fp.clone().sub(cam.position).normalize();
      this.fill.position.copy(fp).addScaledVector(dir, -1.7).add(new THREE.Vector3(0, 0.35, 0));
      this.fill.intensity = 2.2;
    }
    // ---- ghost rim + shaft: behind / above-front of the overseer ----
    if (st.pengawas) {
      const bp = new THREE.Vector3(st.pengawas.x, 0, st.pengawas.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        st.pengawas.x + away.x * 2.3, (st.pengawas.y ?? 0) + 3.4, st.pengawas.z + away.z * 2.3);
      this.rim.intensity = 13;
      this.gSpot.position.set(
        st.pengawas.x + 2.2, (st.pengawas.y ?? 0) + 5.4, st.pengawas.z + 4.6);
      this.gSpot.target.position.set(
        st.pengawas.x, (st.pengawas.y ?? 0) + 1.35, st.pengawas.z);
      this.gSpot.intensity = 60;
    } else {
      this.rim.intensity = 0;
      this.gSpot.intensity = 0;
    }
    // ---- Joko's torch: at his right hand, along his facing. The
    // torch prop shows on torch/frozen/walk/run poses — the beam
    // follows the same set, so it never shines from an empty hand.
    if (st.joko && (st.joko.pose === "torch" || st.joko.pose === "frozen" || st.joko.pose === "walk" || st.joko.pose === "run")) {
      this.joko.handWorld(_hw);
      this.torch.position.copy(_hw);
      const dir = new THREE.Vector3(Math.sin(st.joko.yaw), 0, Math.cos(st.joko.yaw));
      this.torch.target.position.copy(_hw).addScaledVector(dir, 4.5).add(new THREE.Vector3(0, -0.5, 0));
      this.torch.intensity = 30;
    } else {
      this.torch.intensity = 0;
    }
    return new THREE.Vector3(...this.focus);
  }
}
