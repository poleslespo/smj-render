// Ep.10 episode world — the approved Puskesmas set (pworld, episode mode)
// + the mixed cast: Jaka as the Tripo GLB (jaka.ts), Mirah + Bu Warti +
// Petugas Lama as template-system cards (cast10 painters on the layang
// Pool/Actor machinery, exactly as rworld2 stages Ep.9's cast). Per-frame:
// planner (story10) -> set states (rig/flour/door/lamp/chair/cone aim) ->
// cast staging -> pool flush. Card painters get the ambient-gated time
// (ambT10) so the L12 lull and the L16a hening freeze idle life too.
import * as THREE from "three";
import { Pen, bodyBack } from "../layang/toon";
import { Pool, Actor, Fx, SU } from "../layang/cards";
import { fxContact } from "../layang/toon";
import { PuskesmasWorld } from "./pworld";
import { stageAt10, camAt10, ambT10 } from "./story10";
import { mirahStand, mirahBust, mirahDrag, buWartiFront, washFor, lidAt10, PETUGAS, SEED_PETUGAS } from "./cast10";
import { JakaActor } from "./jaka";

const bodyGeo = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();

export class SusterEpisodeWorld {
  root = new THREE.Group();
  set = new PuskesmasWorld();
  jaka: JakaActor;
  private pool = new Pool();
  private mirah: Actor; private buWarti: Actor; private petugas: Actor; private petugas2: Actor;
  private fxBlob: Fx;
  focus: [number, number, number] = [-1.5, 1.3, 17.5];
  cInf = 4.5;

  constructor(jaka?: JakaActor) {
    // the GLB loads async — the Episode component loads ONE actor in the
    // outer Remotion tree (delayRender there) and hands it in, populated.
    this.jaka = jaka ?? new JakaActor();
    this.set.epMode = true;
    this.root.add(this.set.root);
    this.root.add(this.jaka.group);
    this.jaka.group.visible = false;
    this.mirah = new Actor(this.root, bodyGeo);
    this.buWarti = new Actor(this.root, bodyGeo);
    this.petugas = new Actor(this.root, bodyGeo);
    this.petugas2 = new Actor(this.root, bodyGeo);
    this.fxBlob = new Fx(this.root);
  }

  private stageCard(a: Actor, key: string, draw: (p: Pen) => void, x: number, y: number, z: number, camX: number, camZ: number, s = 1, tilt = 0) {
    a.r = this.pool.req(key, 1080, 1800, 1.8, draw);
    a.mesh.visible = true;
    a.mesh.position.set(x, y, z);
    a.mesh.rotation.set(0, Math.atan2(camX - x, camZ - z), tilt);
    a.mesh.scale.set(s, s, s);
  }
  private blob(x: number, z: number, w: number, y = 0.03) {
    this.fxBlob.r = this.pool.req("blob|contact|#10130f", 128, 128, 1, (p) => fxContact(p, "#10130f"));
    this.fxBlob.use(false);
    this.fxBlob.mesh.visible = true;
    this.fxBlob.mesh.position.set(x, y, z);
    this.fxBlob.mesh.rotation.set(-Math.PI / 2, 0, 0);
    this.fxBlob.mesh.scale.set(w, w * 0.85, 1);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const st = stageAt10(f);
    const c = camAt10(f);
    const t = ambT10(f);
    // ---- set state from the planner ----
    this.set.rig = st.rig;
    this.set.flourState = st.flour;
    this.set.doorOpenDeg = st.door;
    this.set.lampOn = st.lamp;
    this.set.chairAt = st.chair;
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    // flashlight cone: origin at Jaka's right hand (previous frame's pose is
    // close enough at 30 fps), aim at the planner's target
    if (st.coneTo && st.jaka) {
      const hv = new THREE.Vector3();
      this.jaka.handWorld(hv);
      this.set.coneFrom = [hv.x, hv.y, hv.z];
      this.set.coneTo = st.coneTo;
      this.set.coneOn = true;
    } else this.set.coneOn = false;
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- cast ----
    for (const a of [this.mirah, this.buWarti, this.petugas, this.petugas2]) a.mesh.visible = false;
    this.fxBlob.mesh.visible = false;
    const camX = c.pos[0], camZ = c.pos[2];
    const wash = washFor(st.rig);
    if (st.jaka) {
      this.jaka.group.visible = true;
      this.jaka.update({ x: st.jaka.x, z: st.jaka.z, yaw: st.jaka.yaw, pose: st.jaka.pose, phase: st.jaka.phase, tremble: st.jaka.tremble, senter: st.jaka.senter }, t);
    } else this.jaka.group.visible = false;
    if (st.mirah) {
      const m = st.mirah, lid = lidAt10(t, 7);
      const lidQ = Math.round(lid * 4);
      if (m.mode === "bust") {
        this.stageCard(this.mirah, `mirah-bust-${lidQ}`, (p) => { mirahBust(p, lid); wash(p); }, m.x, m.y, m.z, camX, camZ, m.scale);
      } else if (m.mode === "stand") {
        this.stageCard(this.mirah, `mirah-stand-${lidQ}`, (p) => { mirahStand(p, "dazed", lid); wash(p); }, m.x, m.y, m.z, camX, camZ, m.scale, m.tilt);
        this.blob(m.x, m.z, 0.7 * m.scale, m.y + 0.03);
      } else {
        const q = Math.round(((m.ph % 1) + 1) % 1 * 24);
        this.stageCard(this.mirah, `mirah-drag-${q}-${lidQ}`, (p) => { mirahDrag(p, (q / 24), lid); wash(p); }, m.x, m.y, m.z, camX, camZ, m.scale);
        this.blob(m.x, m.z, 1.15 * m.scale, 0.028);
      }
    }
    if (st.buWarti) {
      const b = st.buWarti, lid = lidAt10(t, 3), lidQ = Math.round(lid * 4);
      this.stageCard(this.buWarti, `warty-${b.expr}-${b.sit ? "sit" : "stand"}-${lidQ}`,
        (p) => { buWartiFront(p, b.expr as never, lid, b.sit); wash(p); }, b.x, 0, b.z, camX, camZ, b.scale);
      this.blob(b.x, b.z, 0.72 * b.scale);
    }
    for (const [actor, cs] of [[this.petugas, st.petugas], [this.petugas2, st.petugas2]] as const) {
      if (!cs) continue;
      // the old attendant is mostly seen from behind (STAGING L22/L24/L25:
      // 3/4-back framing saves cast and keeps the mystery on Mirah)
      this.stageCard(actor, `petugas-back`, (p) => { bodyBack(p, PETUGAS, SEED_PETUGAS); wash(p); }, cs.x, 0, cs.z, camX, camZ, cs.scale);
      this.blob(cs.x, cs.z, 0.72 * cs.scale);
    }
    this.pool.flush();
    for (const a of [this.mirah, this.buWarti, this.petugas, this.petugas2]) a.bind();
    this.fxBlob.bind();
    return new THREE.Vector3(...this.focus);
  }
}
