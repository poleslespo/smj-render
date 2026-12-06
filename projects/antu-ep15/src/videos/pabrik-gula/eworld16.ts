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
