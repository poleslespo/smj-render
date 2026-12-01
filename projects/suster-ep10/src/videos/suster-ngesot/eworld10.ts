// Ep.10 episode world — the approved Puskesmas set (pworld, episode mode)
// + the cast: Jaka, Mirah and Bu Warti all as REAL procedural 3D actors
// in the set's own system (jaka3d.ts / mirah3d.ts / buwarti3d.ts — the
// Tripo GLB Jaka was retired 1 Dec 21:17: it could not move fluidly;
// the flat
// cards read as pasted stickers next to the mesh cast and were rejected),
// Petugas Lama still a template-system card (cast10 painter on the layang
// Pool/Actor machinery, seen from behind). Per-frame: planner (story10)
// -> set states (rig/flour/door/lamp/chair/cone aim) -> cast staging ->
// pool flush. Painters/actors get the ambient-gated time (ambT10) so the
// L12 lull and the L16a hening freeze idle life too.
import * as THREE from "three";
import { Pen } from "../layang/toon";
import { bodyBack } from "../banaspati/cast9";
import { Pool, Actor, Fx, SU } from "../layang/cards";
import { fxContact } from "../layang/toon";
import { PuskesmasWorld } from "./pworld";
import { stageAt10, camAt10, ambT10, lineAt } from "./story10";
import { washFor, lidAt10, PETUGAS, SEED_PETUGAS } from "./cast10";
import { JakaActor3D } from "./jaka3d";
import { MirahActor3D } from "./mirah3d";
import { BuWartiActor3D } from "./buwarti3d";

/** stills-only override for Bu Warti (proof renders); never set by the
 *  episode itself, so staging is untouched in normal renders. */
export type BwOverride = { x?: number; z?: number; sit?: boolean; headYaw?: number; lid?: number };

const bodyGeo = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();

export class SusterEpisodeWorld {
  root = new THREE.Group();
  set = new PuskesmasWorld();
  jaka: JakaActor3D;
  private pool = new Pool();
  private mirah: Actor; private petugas: Actor; private petugas2: Actor;
  private mirah3d = new MirahActor3D();
  private buWarti3d = new BuWartiActor3D();
  /** warm local key for the L23a flashback stand shot ONLY: the FLASHBACK
   *  rig's cold blue key sinks the living Mirah into the dark (she read as
   *  a ghost, not a living nurse). This spot fires only while she is in
   *  stand mode — frontal, warm, tight on her — so her warm skin and face
   *  read clearly against the still-dim stairs. */
  private standKey = new THREE.SpotLight("#ffc182", 0, 11, 0.55, 0.9, 1.7);
  /** subject fill (user verdict 1 Dec 21:17 — "nge-shoot hitam, enggak
   *  jelas"): a soft cool fill that follows the shot's primary subject,
   *  parked between the camera and the subject, so a face/body NEVER
   *  drowns in the night grade. Mood stays in the set around them. */
  private fill = new THREE.PointLight("#b9c8de", 0, 8, 1.7);
  bwOverride?: BwOverride;
  private fxBlob: Fx;
  focus: [number, number, number] = [-1.5, 1.3, 17.5];
  cInf = 4.5;

  constructor(jaka?: JakaActor3D) {
    // the GLB loads async — the Episode component loads ONE actor in the
    // outer Remotion tree (delayRender there) and hands it in, populated.
    this.jaka = jaka ?? new JakaActor3D();
    this.set.epMode = true;
    this.root.add(this.set.root);
    this.root.add(this.jaka.group);
    this.root.add(this.mirah3d.group);
    this.root.add(this.buWarti3d.group);
    this.root.add(this.standKey);
    this.root.add(this.standKey.target);
    this.root.add(this.fill);
    this.jaka.group.visible = false;
    this.mirah = new Actor(this.root, bodyGeo);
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
    this.set.chairPos = st.chairPos ?? null;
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
    for (const a of [this.mirah, this.petugas, this.petugas2]) a.mesh.visible = false;
    this.mirah3d.group.visible = false;
    this.buWarti3d.group.visible = false;
    this.fxBlob.mesh.visible = false;
    const camX = c.pos[0], camZ = c.pos[2];
    const wash = washFor(st.rig);
    if (st.jaka) {
      this.jaka.group.visible = true;
      this.jaka.update({ x: st.jaka.x, z: st.jaka.z, yaw: st.jaka.yaw, pose: st.jaka.pose, phase: st.jaka.phase, tremble: st.jaka.tremble, senter: st.jaka.senter }, t);
    } else this.jaka.group.visible = false;
    this.standKey.intensity = 0;
    if (st.mirah) {
      const m = st.mirah, lid = lidAt10(t, 7);
      if (m.mode === "stand") {
        // warm key on the living nurse (see standKey note): camera-side,
        // above her head height, aimed at her torso/face
        this.standKey.position.set(m.x + 1.15, m.y + 1.85, m.z + 1.3);
        this.standKey.target.position.set(m.x, m.y + 0.9, m.z);
        this.standKey.intensity = 10; // warm key, but low enough that shading still models her body (16 blew her out to a flat cream tube)
        // flashback-alive: the REAL 3D Mirah standing (mirah3d stand
        // figure — warm skin, normal face; the spiral-eyed "dazed" card
        // was the last sticker left in the episode). m.y = her front
        // foot's tread at the stair top; the stepping-down pose (waist
        // bend, split feet, rail grip) is authored in the figure; blink
        // runs the same lid envelope the card used.
        this.mirah3d.update({
          x: m.x, y: m.y, z: m.z,
          yaw: Math.atan2(camX - m.x, camZ - m.z),
          ph: 0, scale: m.scale, mode: "stand", tilt: m.tilt, lid,
        });
        this.blob(m.x, m.z, 0.7 * m.scale, m.y + 0.012); // contact shadow on the tread her front foot stands on
      } else {
        // drag + bust: the real 3D Mirah (the card face was user-rejected
        // as a "sticker"). Bust keeps drag scale — the L17a camera does
        // the close-up; the card's 1.5 bust scale would inflate the model.
        this.mirah3d.update({
          x: m.x, y: m.y, z: m.z,
          yaw: Math.atan2(camX - m.x, camZ - m.z),
          ph: m.ph, scale: m.mode === "bust" ? 1.1 : m.scale, lid,
        });
        this.blob(m.x, m.z, 1.15 * m.scale, 0.028);
      }
    }
    if (st.buWarti || this.bwOverride) {
      // Bu Warti as the real 3D actor (buwarti3d.ts): she faces the
      // camera like the card did; the neck turns on its own parameter
      // (idle sway; at L05 she gazes down the empty corridor) and her
      // eyelids run the same blink clock the card used. bwOverride is a
      // stills-only proof hook — unset in episode renders.
      const b = st.buWarti, o = this.bwOverride;
      const x = o?.x ?? b!.x, z = o?.z ?? b!.z;
      const sit = o?.sit ?? b?.sit ?? false;
      let headYaw = o?.headYaw ?? b?.headYaw ?? 0.20 * Math.sin(t * 0.45 + 1.7);
      if (!o && b?.headYaw === undefined && lineAt(f) === 4) headYaw = -0.55 + 0.05 * Math.sin(t * 0.8);
      this.buWarti3d.update({
        x, z, yaw: Math.atan2(camX - x, camZ - z),
        sit, lid: o?.lid ?? lidAt10(t, 3), headYaw, headPitch: 0.06,
        gesture: b?.gesture ?? (sit ? "lap" : "chest"), t, scale: b?.scale ?? 0.88, seatY: 0.49,
      });
      this.blob(x, z, 0.78 * (b?.scale ?? 0.88));
    }
    for (const [actor, cs] of [[this.petugas, st.petugas], [this.petugas2, st.petugas2]] as const) {
      if (!cs) continue;
      // the old attendant is mostly seen from behind (STAGING L22/L24/L25:
      // 3/4-back framing saves cast and keeps the mystery on Mirah)
      this.stageCard(actor, `petugas-back`, (p) => { bodyBack(p, PETUGAS, SEED_PETUGAS); wash(p); }, cs.x, 0, cs.z, camX, camZ, cs.scale);
      this.blob(cs.x, cs.z, 0.72 * cs.scale);
    }
    // ---- subject fill: park it off the primary subject's shoulder,
    // camera-side, head height; off entirely on SIANG (daylight reads) --
    {
      const subj = st.jaka ? { x: st.jaka.x, z: st.jaka.z, h: 1.35 }
        : st.mirah ? { x: st.mirah.x, z: st.mirah.z, h: st.mirah.mode === "stand" ? 1.3 : 0.55 }
        : st.buWarti ? { x: st.buWarti.x, z: st.buWarti.z, h: 1.25 }
        : st.petugas ? { x: st.petugas.x, z: st.petugas.z, h: 1.3 } : null;
      if (subj && st.rig !== "SIANG") {
        const dx = camX - subj.x, dz = camZ - subj.z;
        const dl = Math.max(0.001, Math.hypot(dx, dz));
        const back = Math.min(1.15, dl * 0.45);
        this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
        this.fill.intensity = st.rig === "FLASHBACK" ? 2.6 : 3.2;
      } else this.fill.intensity = 0;
    }
    this.pool.flush();
    for (const a of [this.mirah, this.petugas, this.petugas2]) a.bind();
    this.fxBlob.bind();
    return new THREE.Vector3(...this.focus);
  }
}
