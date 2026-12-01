// Jaka — the Tripo hero mesh (character-full2.glb, 52-bone rig, no baked
// animations) loaded as a real GLB in the scene, per the user's decision.
// Poses are PROCEDURAL: every frame resets the posed bones to their bind
// quaternion and multiplies a per-pose delta (the Ep.9 pattern of
// code-driven acting, applied to bones instead of painters). The shirt is
// recolored to navy by swapping the base-color texture for a hue-shifted
// copy (public/jaka-tex.jpg: teal batik band -> navy, skin/hair untouched).
// The flashlight is a prop parented to hand.R; its visible cone + pool are
// the set's own (pworld), aimed by the episode world from Jaka's position.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";

export type JakaPose =
  | "stand" | "laugh" | "walk" | "push" | "crouch" | "scatter"
  | "senter" | "phone" | "frozen" | "open" | "carry"
  | "write" | "pour" | "peek" | "press" | "phone2";
export type JakaState = {
  x: number; z: number; yaw: number; pose: JakaPose; expr?: string;
  phase?: number; // walk cycle phase (distance-driven by the planner)
  tremble?: number; // 0..1 extra shake (frozen beats)
  senter?: boolean; // flashlight prop visible even in non-senter poses (crouched aim, L15b)
};

const D = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(
  THREE.MathUtils.degToRad(x), THREE.MathUtils.degToRad(y), THREE.MathUtils.degToRad(z)));
type BoneMap = Map<string, THREE.Object3D>;
type BindMap = Map<string, THREE.Quaternion>;

// The rig is a MODULE SINGLETON: R3F/Remotion remounts components, and a
// second JakaActor instance would race the first one's async load (the
// rendered instance ended up with an empty bone map — poses silently
// no-oped). Every instance shares the one group + bone maps.
interface JakaShared {
  group: THREE.Group; bones: BoneMap; bind: BindMap;
  senterProp: THREE.Group; phoneProp: THREE.Group; termosProp: THREE.Group; ready: Promise<void> | null;
}
const SHARED: JakaShared = {
  group: new THREE.Group(), bones: new Map(), bind: new Map(),
  senterProp: new THREE.Group(), phoneProp: new THREE.Group(), termosProp: new THREE.Group(), ready: null,
};

export class JakaActor {
  group = SHARED.group;
  private bones: BoneMap = SHARED.bones;
  private bind: BindMap = SHARED.bind;
  private senterProp = SHARED.senterProp;
  private phoneProp = SHARED.phoneProp;
  private termosProp = SHARED.termosProp;
  ready: Promise<void>;

  constructor() {
    if (!SHARED.ready) SHARED.ready = this.load();
    this.ready = SHARED.ready;
  }

  private async load() {
    const [gltf, tex] = await Promise.all([
      new GLTFLoader().loadAsync(staticFile("character-full2.glb")),
      new THREE.TextureLoader().loadAsync(staticFile("jaka-tex.jpg")),
    ]);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false; // glTF UV convention — matches the embedded texture
    const obj = gltf.scene;
    obj.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          const sm = m as THREE.MeshStandardMaterial;
          if (sm.name.startsWith("tripo_material") && sm.map) { sm.map = tex; sm.needsUpdate = true; }
        }
      }
      if ((o as THREE.Bone).isBone || this.bones.has(o.name)) this.bones.set(o.name, o);
      if (o.name) {
        this.bones.set(o.name, o);
        // GLTFLoader strips "." from node names ("upper_arm.R" arrives as
        // "upper_armR") — register the dotted alias the pose code uses.
        const dotted = o.name.replace(/([LR])$/, ".$1");
        if (dotted !== o.name) this.bones.set(dotted, o);
      }
    });
    for (const [, b] of this.bones) this.bind.set(b.name, b.quaternion.clone());
    // normalize: bind-pose height is 1.0 unit -> 1.74 m guard
    const box = new THREE.Box3().setFromObject(obj);
    const h = Math.max(0.5, box.max.y - box.min.y);
    const inner = new THREE.Group();
    inner.add(obj);
    inner.scale.setScalar(1.74 / h);
    inner.position.y = -box.min.y * (1.74 / h);
    this.group.add(inner);
    // flashlight prop on the right hand: dark body + bright lens, pointing
    // along the hand's forward (+Z of the bone, tuned on the pose sheet)
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.17, 10),
      new THREE.MeshLambertMaterial({ color: "#20242c" }));
    body.rotation.x = Math.PI / 2;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.033, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.75, 1.3), fog: false }));
    lens.position.z = 0.088;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10),
      new THREE.MeshLambertMaterial({ color: "#3c4148" }));
    rim.rotation.x = Math.PI / 2; rim.position.z = 0.07;
    this.senterProp.add(body, lens, rim);
    this.senterProp.rotation.x = Math.PI / 2; // fist grip: beam axis across the hand bone's Y
    this.senterProp.position.set(0, 0.03, 0.05);
    this.senterProp.visible = false;
    // phone prop on the left hand (dark slab + faint screen)
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012),
      new THREE.MeshLambertMaterial({ color: "#14161a" }));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.13),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.65, 0.8), fog: false }));
    scr.position.z = 0.007;
    this.phoneProp.add(slab, scr);
    this.phoneProp.position.set(0, 0.05, 0.03);
    this.phoneProp.visible = false;
    // thermos prop on the right hand (red steel flask, like the set's desk
    // thermos) — only visible in the "pour" pose
    const tBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.19, 12),
      new THREE.MeshLambertMaterial({ color: "#a33327" }));
    const tCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10),
      new THREE.MeshLambertMaterial({ color: "#3c4148" }));
    tCap.position.y = 0.11;
    this.termosProp.add(tBody, tCap);
    this.termosProp.position.set(0, 0.05, 0.03);
    this.termosProp.visible = false;
    const hr = this.bones.get("hand.R"), hl = this.bones.get("hand.L");
    if (hr) hr.add(this.senterProp);
    if (hl) hl.add(this.phoneProp);
    if (hr) hr.add(this.termosProp);
    // Props inherit the hand bones' world scale (inner 1.74x times the
    // rig's baked bone scale) — counter-scale so the authored metre sizes
    // hold in world space (first sheet showed a 0.5 m "flashlight").
    this.group.updateMatrixWorld(true);
    const ws = new THREE.Vector3();
    if (hr) { hr.getWorldScale(ws); this.senterProp.scale.setScalar(1 / Math.max(0.001, ws.x)); }
    if (hl) { hl.getWorldScale(ws); this.phoneProp.scale.setScalar(1 / Math.max(0.001, ws.x)); }
    if (hr) { hr.getWorldScale(ws); this.termosProp.scale.setScalar(1 / Math.max(0.001, ws.x)); }
  }

  private set(name: string, q: THREE.Quaternion) {
    const b = this.bones.get(name), b0 = b ? this.bind.get(b.name) : undefined;
    if (b && b0) b.quaternion.copy(b0).multiply(q);
  }
  private reset() {
    for (const [, b] of this.bones) { const b0 = this.bind.get(b.name); if (b0) b.quaternion.copy(b0); }
    const pelvis = this.bones.get("pelvis");
    if (pelvis) pelvis.position.set(0, 0.2, 0);
  }

  /** pose + place for this frame. t in seconds, ph = locomotion phase 0..1. */
  update(s: JakaState, t: number) {
    this.group.position.set(s.x, 0, s.z);
    this.group.rotation.y = s.yaw;
    this.reset();
    const ph = s.phase ?? 0, w = Math.sin(ph * Math.PI * 2), w2 = Math.sin(ph * Math.PI * 2 + Math.PI);
    const breath = Math.sin(t * 1.7) * 0.012;
    this.senterProp.visible = s.pose === "senter" || !!s.senter;
    this.phoneProp.visible = s.pose === "phone" || s.pose === "phone2";
    this.termosProp.visible = s.pose === "pour";
    this.termosProp.rotation.set(0, 0, 0);
    const pelvis = this.bones.get("pelvis");
    switch (s.pose) {
      case "laugh": {
        const bob = Math.abs(Math.sin(t * 5.2)) * 0.05;
        this.set("head", D(-7 - bob * 40, 0, 0));
        this.set("spine", D(4, 0, 0)); this.set("chest", D(3, 0, Math.sin(t * 5.2) * 2));
        this.set("upper_arm.L", D(0, 0, 7)); this.set("upper_arm.R", D(0, 0, -7));
        if (pelvis) pelvis.position.y = 0.2 - bob * 0.25;
        break;
      }
      case "walk": {
        this.set("thigh.L", D(w * 30, 0, 0)); this.set("thigh.R", D(w2 * 30, 0, 0));
        this.set("shin.L", D((Math.max(0, -w2) * 34 + 4), 0, 0)); this.set("shin.R", D((Math.max(0, -w) * 34 + 4), 0, 0));
        this.set("upper_arm.L", D(w2 * 20, 0, 4)); this.set("upper_arm.R", D(w * 20, 0, -4));
        this.set("spine", D(3, w * 3, 0));
        if (pelvis) pelvis.position.y = 0.2 - Math.abs(Math.sin(ph * Math.PI * 2)) * 0.012;
        break;
      }
      case "push": { // both hands forward-down on the wheelchair handles, walking
        this.set("thigh.L", D(w * 24, 0, 0)); this.set("thigh.R", D(w2 * 24, 0, 0));
        this.set("shin.L", D((Math.max(0, -w2) * 26 + 4), 0, 0)); this.set("shin.R", D((Math.max(0, -w) * 26 + 4), 0, 0));
        this.set("upper_arm.L", D(-42, 0, 5)); this.set("upper_arm.R", D(-42, 0, -5));
        this.set("forearm.L", D(-12, 0, 0)); this.set("forearm.R", D(-12, 0, 0));
        this.set("spine", D(11, 0, 0)); this.set("head", D(-6, 0, 0));
        if (pelvis) pelvis.position.y = 0.2 - Math.abs(Math.sin(ph * Math.PI * 2)) * 0.01;
        break;
      }
      case "crouch": case "scatter": {
        if (pelvis) pelvis.position.y = 0.2 - 0.105;
        this.set("thigh.L", D(-96, 0, 3)); this.set("thigh.R", D(-96, 0, -3));
        this.set("shin.L", D(102, 0, 0)); this.set("shin.R", D(102, 0, 0));
        this.set("spine", D(17, 0, 0)); this.set("chest", D(9, 0, 0)); this.set("head", D(-13, 0, 0));
        this.set("upper_arm.L", D(-32, 0, 8)); this.set("forearm.L", D(-18, 0, 0));
        if (s.pose === "scatter") {
          this.set("upper_arm.R", D(-52, 0, -10)); this.set("forearm.R", D(-24 + Math.sin(t * 6.5) * 15, 0, 0));
        } else {
          this.set("upper_arm.R", D(-38, 0, -8)); this.set("forearm.R", D(-20, 0, 0));
        }
        break;
      }
      case "senter": {
        // right arm raised forward, flashlight leading; left arm low
        this.set("upper_arm.R", D(-68, 0, -6)); this.set("forearm.R", D(-13, 0, 0));
        this.set("upper_arm.L", D(6, 0, 9)); this.set("forearm.L", D(-16, 0, 0));
        this.set("head", D(-4, 0, 0)); this.set("chest", D(2, -3, 0));
        this.set("spine", D(1 + breath * 30, 0, 0));
        break;
      }
      case "phone": { // crouched in the dark, phone up recording (L11)
        if (pelvis) pelvis.position.y = 0.2 - 0.105;
        this.set("thigh.L", D(-96, 0, 3)); this.set("thigh.R", D(-96, 0, -3));
        this.set("shin.L", D(102, 0, 0)); this.set("shin.R", D(102, 0, 0));
        this.set("spine", D(13, 0, 0)); this.set("head", D(-9, 0, 0));
        this.set("upper_arm.L", D(-38, 0, 10)); this.set("forearm.L", D(-72, 0, 0));
        this.set("upper_arm.R", D(-24, 0, -8)); this.set("forearm.R", D(-30, 0, 0));
        break;
      }
      case "frozen": {
        this.set("upper_arm.L", D(-24, 0, 26)); this.set("upper_arm.R", D(-24, 0, -26));
        this.set("forearm.L", D(-26, 0, 0)); this.set("forearm.R", D(-26, 0, 0));
        this.set("head", D(-6, 0, 0)); this.set("spine", D(-2, 0, 0));
        break;
      }
      case "open": { // right hand forward at handle height (L26 ritual / L10 lock)
        this.set("upper_arm.R", D(-52, 0, -5)); this.set("forearm.R", D(-9, 0, 0));
        this.set("upper_arm.L", D(4, 0, 8));
        this.set("head", D(3, 0, 0));
        break;
      }
      case "carry": { // cloth/phone carried low in both hands (L27 kain lap)
        this.set("upper_arm.L", D(-26, 0, 7)); this.set("upper_arm.R", D(-26, 0, -7));
        this.set("forearm.L", D(-34, 0, 0)); this.set("forearm.R", D(-34, 0, 0));
        this.set("head", D(7, 0, 0));
        break;
      }
      case "write": { // standing at the desk, writing in the log book:
        // head down, left hand flat on the book, right hand scribbling
        this.set("spine", D(13, 0, 0)); this.set("chest", D(6, 0, 0));
        this.set("head", D(17, 0, 0));
        this.set("upper_arm.L", D(-34, 0, 9)); this.set("forearm.L", D(-40, 0, 0));
        this.set("upper_arm.R", D(-40, 0, -7));
        this.set("forearm.R", D(-34 + Math.sin(t * 2.8) * 6, Math.sin(t * 1.4) * 3, 0));
        break;
      }
      case "pour": { // tipping the thermos over a glass at the desk
        this.set("spine", D(6, 0, 0)); this.set("head", D(11, 0, 0));
        this.set("upper_arm.R", D(-48, 0, -16)); this.set("forearm.R", D(-12, 0, 0));
        this.termosProp.rotation.x = -1.85; // flask tipped mouth-down over the glass
        this.set("upper_arm.L", D(-30, 0, 10)); this.set("forearm.L", D(-48, 0, 0));
        break;
      }
      case "peek": { // both palms up at the glass, face close, peering out
        this.set("spine", D(7, 0, 0)); this.set("head", D(-3, 0, 0));
        this.set("upper_arm.L", D(-58, 0, 12)); this.set("forearm.L", D(-20, 0, 0));
        this.set("upper_arm.R", D(-58, 0, -12)); this.set("forearm.R", D(-20, 0, 0));
        break;
      }
      case "press": { // right hand high on the bell button, pressing in
        // pulses; head tipped up watching it (testing the dead bell, L07)
        this.set("head", D(-15, 0, 0)); this.set("spine", D(-2, 0, 0));
        this.set("upper_arm.R", D(-126, 0, -6));
        this.set("forearm.R", D(-6 + Math.sin(t * 3.2) * 5, 0, 0));
        this.set("upper_arm.L", D(-30, 0, 9)); this.set("forearm.L", D(-24, 0, 0));
        break;
      }
      case "phone2": { // standing vigil: phone raised in the left hand,
        // right hand steadying it (planner pans the yaw to sweep the shot)
        this.set("spine", D(4, 0, 0)); this.set("head", D(-7, 0, 0));
        this.set("upper_arm.L", D(-55, 0, 9)); this.set("forearm.L", D(-35, 0, 0));
        this.set("upper_arm.R", D(-26, 0, -9)); this.set("forearm.R", D(-58, 0, 0));
        break;
      }
      default: { // stand: idle breath, slight weight shift
        this.set("spine", D(breath * 40, 0, Math.sin(t * 0.5) * 1.2));
        this.set("upper_arm.L", D(0, 0, 3.5)); this.set("upper_arm.R", D(0, 0, -3.5));
        this.set("head", D(0, Math.sin(t * 0.33) * 4, 0));
      }
    }
    if (s.tremble) { // frozen shake rides the whole body, Ep.9 pattern
      this.group.position.x += Math.sin(t * 31) * 0.008 * s.tremble;
      this.group.position.z += Math.cos(t * 27) * 0.006 * s.tremble;
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand (flashlight origin for the cone). */
  handWorld(out: THREE.Vector3) {
    const hr = this.bones.get("hand.R");
    if (hr) return hr.getWorldPosition(out);
    return out.set(this.group.position.x, 1.0, this.group.position.z);
  }
}
