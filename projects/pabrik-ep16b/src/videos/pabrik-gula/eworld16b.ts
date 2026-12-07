// Ep.16 EPISODE WORLD — NEW CAST edition: FactoryWorld (fworld, five
// light rigs) + the Track B GLB cast (glbactor.ts) staged per frame
// by the SAME story16 planner as the old edition (stageAt16 /
// camAt16 / spinAt16 / sealAt16 / ambT16). Everything else carries
// over from PabrikEpisodeWorld: the subject fill, the ghost rim +
// cold shaft (the overseer reads only with BOTH), Joko's torch
// SpotLight at his right hand, and the L29 logbook page prop.
// Two scene props join the cast: Joko's FLASHLIGHT (a real mesh at
// his posed right hand, aimed along his facing — visible on the
// torch/frozen/walk/run poses, exactly the old prop rule) and
// Dewi's LOGBOOK (front carry, visible only on her "hold" pose).
import * as THREE from "three";
import { FactoryWorld } from "./fworld";
import { GlbActor, type GlbState } from "./glbactor";
import type { Rig } from "../../track-b-test/Character";
import { stageAt16, camAt16, ambT16, rigAt16, spinAt16, beltAt16, sealAt16, lineAt16, doorAt16 } from "./story16";
import { ctex } from "../layang/paint";
import { NOINK } from "../layang/ink";

const pageTex = () => ctex("pgPage", 512, 640, (g, r) => {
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
  g.strokeStyle = "#2e2118"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(300, 540);
  g.bezierCurveTo(330, 508, 352, 566, 380, 530);
  g.bezierCurveTo(398, 508, 420, 552, 448, 534); g.stroke();
  g.beginPath(); g.moveTo(296, 560); g.lineTo(452, 552); g.stroke();
  g.font = "italic 22px serif"; g.textAlign = "center";
  g.fillText("Mandor shift malam", 374, 596);
});

const std = (color: string, rough = 0.9, metal = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

/** Joko's flashlight: body along +Z, head + lens at the front —
 *  the joko3d torch prop rebuilt as a scene object. */
const makeFlashlight = () => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.024, 0.17, 12), std("#2c2f34", 0.4, 0.3));
  body.rotation.x = Math.PI / 2; body.position.set(0, 0, 0.09); body.castShadow = true;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.05, 12), std("#43484f", 0.35, 0.5));
  head.rotation.x = Math.PI / 2; head.position.set(0, 0, 0.185);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.4, 1.1), fog: false }));
  lens.position.set(0, 0, 0.211);
  g.add(body, head, lens);
  g.visible = false;
  return g;
};

/** Dewi's logbook, front carry: pages + dark-red covers, sized to
 *  sit between her posed hands (local space of her rig group). */
const makeLogbook = () => {
  const g = new THREE.Group();
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.40, 0.042), std("#ece2c8", 0.9));
  pages.castShadow = true;
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.316, 0.416, 0.010), std("#4a2019", 0.6));
  cover.position.z = -0.024;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.416, 0.052), std("#3a1811", 0.6));
  spine.position.x = -0.158;
  g.add(pages, cover, spine);
  g.position.set(0, 1.04, 0.315);
  g.rotation.x = -0.10;
  g.visible = false;
  return g;
};

const _hw = new THREE.Vector3();
const _e = new THREE.Euler();

export type Ep16BRigs = { joko: Rig; karso: Rig; dewi: Rig; sopir: Rig; pengawas: Rig };

export class PabrikEpisodeWorldB {
  root = new THREE.Group();
  set = new FactoryWorld();
  private joko: GlbActor;
  private karso: GlbActor;
  private dewi: GlbActor;
  private sopir: GlbActor;
  private pengawas: GlbActor;
  private fill = new THREE.PointLight("#cfd8e6", 0, 9, 1.7);
  private rim = new THREE.PointLight("#a9c2ff", 0, 13, 1.5);
  private torch = new THREE.SpotLight("#ffd9a0", 0, 16, 0.52, 0.65, 1.4);
  private gSpot = new THREE.SpotLight("#b9ccff", 0, 26, 0.38, 0.7, 1.2);
  private flashlight = makeFlashlight();
  private book = makeLogbook();
  private page: THREE.Mesh;
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor(rigs: Ep16BRigs) {
    this.root.add(this.set.root);
    this.joko = new GlbActor(rigs.joko, "joko");
    this.karso = new GlbActor(rigs.karso, "karso");
    this.dewi = new GlbActor(rigs.dewi, "dewi");
    this.sopir = new GlbActor(rigs.sopir, "sopir");
    this.pengawas = new GlbActor(rigs.pengawas, "pengawas");
    // the overseer is TALLER than the living cast (the old rule)
    this.pengawas.group.scale.setScalar(1.08);
    for (const a of [this.joko, this.karso, this.dewi, this.sopir, this.pengawas]) {
      this.root.add(a.group);
    }
    this.dewi.group.add(this.book);
    this.root.add(this.fill);
    this.root.add(this.rim);
    this.root.add(this.torch);
    this.root.add(this.torch.target);
    this.root.add(this.gSpot);
    this.root.add(this.gSpot.target);
    this.root.add(this.flashlight);
    this.page = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.66),
      new THREE.MeshStandardMaterial({ map: pageTex(), roughness: 0.9 }));
    this.page.rotation.x = -Math.PI / 2;
    this.page.rotateZ(0.12);
    this.page.position.set(19.7, 0.815, -11.15);
    this.page.visible = false;
    this.root.add(this.page);
    // character-held props ride the cast's NOINK layer (no ink
    // rectangle outlines on the thin page / book / flashlight)
    for (const p of [this.flashlight, this.book, this.page]) {
      p.traverse((o) => o.layers.set(NOINK));
    }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    if (this.root.parent !== scene) scene.add(this.root);
    const st = stageAt16(f);
    const c = camAt16(f);
    const t = ambT16(f);
    // ---- cast staging first ----
    for (const a of [this.joko, this.karso, this.dewi, this.sopir, this.pengawas]) {
      a.group.visible = false;
    }
    if (st.joko) this.joko.update(st.joko as GlbState, t, f / 30);
    if (st.karso) this.karso.update(st.karso as GlbState, t, f / 30);
    if (st.dewi) this.dewi.update(st.dewi as GlbState, t, f / 30);
    if (st.sopir) this.sopir.update(st.sopir as GlbState, t, f / 30);
    if (st.pengawas) this.pengawas.update(st.pengawas as GlbState, 0);
    // ---- props ----
    this.book.visible = !!st.dewi && st.dewi.pose === "hold";
    const torchOn = !!st.joko && (st.joko.pose === "torch" || st.joko.pose === "frozen" || st.joko.pose === "walk" || st.joko.pose === "run");
    this.flashlight.visible = torchOn;
    if (torchOn && st.joko) {
      this.joko.handWorld(_hw);
      this.flashlight.position.copy(_hw);
      _e.set(-0.10, st.joko.yaw, 0, "YXZ");
      this.flashlight.quaternion.setFromEuler(_e);
    }
    // ---- the logbook page: L29 only (line index 28) ----
    this.page.visible = lineAt16(f) === 28;
    // ---- set state from the planner ----
    this.set.rig = rigAt16(f);
    this.set.machineSpin = spinAt16(f);
    this.set.beltOff = beltAt16(f);
    this.set.sealKit.visible = sealAt16(f);
    this.set.hallDoorX = doorAt16(f);
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- subject fill (same rule as the old edition) ----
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
    // ---- Joko's torch beam: at his right hand, along his facing ----
    if (torchOn && st.joko) {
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
