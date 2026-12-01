// Ep.10 cast painters on the Ep.9 template character system (toon.ts),
// following cast9/cast9ep's bespoke-painter pattern. Mirah + Bu Warti are
// cards (the Hunyuan meshes were rejected by the user); Jaka is the Tripo
// GLB (see jaka.ts) and has no painter here.
// CANON (locked): Mirah NEVER walks — the drag painter is her only
// locomotion: both hands plant and pull, body low, long black hair
// trailing on the floor, dress hem sweeping. Standing Mirah exists ONLY
// for the flashback before the fall (L23a) and the L17 face close-up bust.
import { Pen, INK, headBlob, blobPts, bodyFront, faceFront, mul, mix, limbV, SH_SKIN, SH_CLOTH, SKINS, Blob, Outfit, Expr } from "../layang/toon";
import { nightWash } from "../banaspati/cast9";

const LIGHT = (-120 * Math.PI) / 180;
type Pt = [number, number];
const hh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const lidAt10 = (t: number, i: number) => {
  const cycle = 2.6 + hh(i * 7 + 3) * 2.6;
  const ph = (t + hh(i * 13 + 1) * 7) % cycle;
  return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0;
};
/** daylight wash for the SIANG/PAGI cards: a whisper of warm shade, nothing
 *  like the night wash — day scenes must read as ordinary puskesmas hours. */
export const dayWash = (p: Pen) => {
  const g = p.g;
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(70,60,30,0.10)";
  g.fillRect(0, 0, 600, 1000);
  const gr = g.createLinearGradient(0, 0, 0, 1000);
  gr.addColorStop(0, "rgba(255,240,210,0.10)"); gr.addColorStop(1, "rgba(40,40,60,0.06)");
  g.fillStyle = gr; g.fillRect(0, 0, 600, 1000);
  g.restore();
};
export const washFor = (rig: "MALAM" | "SIANG" | "FLASHBACK") =>
  rig === "SIANG" ? dayWash : (p: Pen) => nightWash(p, 0, rig === "FLASHBACK" ? 0.42 : 0.55);

// ---------------- outfits ----------------
export const MIRAH: Outfit = { jacket: "#e8e6df", pants: "#d9d6cc", boots: "#3a3733", hat: "hair", hair: "#0c0b10", skin: "#efe3d8", build: "adult", dress: "#e8e6df" };
export const BUWARTI: Outfit = { jacket: "#cbb7a4", pants: "#4a3626", boots: "#5a4632", hat: "hair", hair: "#241a12", skin: SKINS[1], build: "adult" };
export const PETUGAS: Outfit = { jacket: "#5a6672", pants: "#33383f", boots: "#241d18", hat: "peci", hair: "#8f959c", moustache: "#8f959c", skin: SKINS[2], build: "adult" };
export const SEED_MIRAH = 61, SEED_BUWARTI = 77, SEED_PETUGAS = 91;

// ---------------- Mirah ----------------
/** nurse cap: a white folded band across the top of the head blob */
const nurseCap = (p: Pen, cx: number, hc: number, H: Blob) => {
  p.clip(blobPts(cx, hc, H), () => {
    p.poly([[cx - H.a - 8, hc - H.b - 8], [cx + H.a + 8, hc - H.b - 8], [cx + H.a + 8, hc - 0.52 * H.b], [cx - H.a - 8, hc - 0.52 * H.b]], "#f2f0ea", 0);
    p.stroke([[cx - H.a, hc - 0.52 * H.b], [cx + H.a, hc - 0.52 * H.b]], 3, mix("#f2f0ea", INK, 0.35));
    p.poly([[cx - 13, hc - 0.86 * H.b], [cx + 13, hc - 0.86 * H.b], [cx + 9, hc - 0.6 * H.b], [cx - 9, hc - 0.6 * H.b]], "#e3e0d8", 2);
  });
};
/** the long hair: two straight curtains from the crown to below the waist,
 *  drawn BEHIND the body — it must read as one heavy mass, never wispy. */
const mirahHairBack = (p: Pen, cx: number, topY: number, hemY: number, w = 118) => {
  const col = MIRAH.hair!;
  p.poly([[cx - w, topY + 60], [cx + w, topY + 60], [cx + w * 0.92, hemY], [cx + w * 0.4, hemY + 26], [cx, hemY + 8], [cx - w * 0.4, hemY + 26], [cx - w * 0.92, hemY]], col, 5);
  p.stroke([[cx - w * 0.55, topY + 120], [cx - w * 0.6, hemY - 60]], 5, mix(col, "#ffffff", 0.10));
  p.stroke([[cx + w * 0.55, topY + 120], [cx + w * 0.6, hemY - 60]], 5, mix(col, "#ffffff", 0.08));
};

/** Mirah standing (flashback-alive ONLY, L23a before the fall): template
 *  bodyFront in the white dress + cap + the hair mass behind. */
export const mirahStand = (p: Pen, expr: Expr, lid = 0) => {
  const H = headBlob(SEED_MIRAH, 118), HH = 2 * H.b, torsoBot = 975 - 1.4 * HH, chin = torsoBot - 1.1 * HH, hc = chin - H.b;
  mirahHairBack(p, 300, hc - H.b, 905);
  bodyFront(p, MIRAH, { mode: "stand", expr, blink: lid, seed: SEED_MIRAH });
  nurseCap(p, 300, hc, H);
};

/** Mirah bust — the episode's ONE close-up (L17a): head + shoulders at bust
 *  scale (cast9 bust pattern), hair curtains framing the pale face. */
export const mirahBust = (p: Pen, lid = 0) => {
  const seed = SEED_MIRAH, skin = MIRAH.skin!;
  // shoulders (dress blob, bust pattern)
  const tb: Blob = { a: 258, b: 215, nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06, rot: 0, noise: 0.006, seed: seed * 3 + 9 };
  const tp = blobPts(300, 800, tb);
  mirahHairBack(p, 300, 60, 990, 205);
  p.gradFill(tp, MIRAH.dress!, mul(MIRAH.dress!, SH_CLOTH), LIGHT);
  p.inkRing(tp, 11, 0.7);
  p.stroke([[268, 640], [300, 760], [332, 640]], 4, mix(MIRAH.dress!, INK, 0.3)); // collar V
  const hb = headBlob(seed, 185), hp = blobPts(300, 380, hb);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), LIGHT, hb.a);
  p.inkRing(hp, 18.5, 0.7);
  // hair over the crown + side curtains in front of the shoulders
  p.clip(hp, () => {
    p.poly([[300 - hb.a - 8, 380 - hb.b - 8], [300 + hb.a + 8, 380 - hb.b - 8], [300 + hb.a + 8, 380 - 0.45 * hb.b], [300 + 40, 380 - 0.72 * hb.b], [300, 380 - 0.5 * hb.b], [300 - 40, 380 - 0.72 * hb.b], [300 - hb.a - 8, 380 - 0.45 * hb.b]], MIRAH.hair!, 0);
  });
  for (const s of [-1, 1]) p.poly([[300 + s * (hb.a - 6), 300], [300 + s * (hb.a + 34), 330], [300 + s * (hb.a + 22), 700], [300 + s * (hb.a - 26), 700], [300 + s * (hb.a - 30), 420]], MIRAH.hair!, 4);
  nurseCap(p, 300, 380, hb);
  faceFront(p, 300, 380, 370, "neutral", 0, 0.15, lid, false, skin, undefined, false, undefined, 0.35);
};

/** Mirah DRAGGING — her only locomotion. Design space 600x1000; the figure
 *  occupies the floor band (y ~560..985). ph = drag cycle 0..1 (distance-
 *  driven by the world): two hand-plants per cycle, body surging between
 *  plants and settling at the plant. The head stays low, gaze down-forward;
 *  the dress + hair trail behind on the floor. NO legs, NO feet, ever. */
export const mirahDrag = (p: Pen, ph: number, lid = 0) => {
  const skin = MIRAH.skin!, dress = MIRAH.dress!, hair = MIRAH.hair!;
  const surge = Math.abs(Math.sin(ph * Math.PI * 2));           // body lift between plants
  const reach = Math.sin(ph * Math.PI * 2);                      // +: near hand planted fwd, far reaching
  const by = 742 - surge * 12;                                   // back line height
  // trailing hair pool on the floor (behind everything)
  p.ell(268, 962, 205, 40, hair, 5);
  p.ell(180, 948, 120, 30, hair, 0);
  p.stroke([[120, 956], [420, 972]], 6, mix(hair, "#ffffff", 0.07));
  // trailing dress mass: a low mound from the shoulders to the floor pool
  const mound: Pt[] = [[392, by - 30], [330, by + 66], [238, 918], [168, 966], [210, 976], [430, 976], [452, 938], [428, by + 40]];
  p.gradFill(mound, dress, mul(dress, SH_CLOTH), LIGHT);
  p.inkRing(mound, 5, 0.7);
  p.stroke([[250, 922], [400, 938]], 4, mix(dress, INK, 0.22)); // hem fold
  // far arm (screen left): plants when reach < 0
  const farPlant: Pt = [352, 958], farReach: Pt = [408, 906];
  const farHand = reach < 0 ? farPlant : farReach;
  const farElb: Pt = [368, (by + 90 + farHand[1]) / 2];
  limbV(p, [[392, by + 70], farElb, farHand], [26, 23, 20], mul(dress, INK, 0.12), LIGHT, 3.5);
  p.dot(farHand[0], farHand[1], 13, INK); p.dot(farHand[0], farHand[1], 10.5, mul(skin, SH_SKIN));
  if (reach < 0) for (let fi = 0; fi < 4; fi++) p.stroke([[farHand[0] - 12 + fi * 8, farHand[1] + 2], [farHand[0] - 14 + fi * 9, farHand[1] + 13]], 3.4, mul(skin, SH_SKIN));
  // near arm (screen right/front): drawn BEFORE the head so it emerges
  // from behind the hair — drawn after, it crossed her face (QC f-560)
  const nearPlant: Pt = [520, 962], nearReach: Pt = [548, 918];
  const nearHand = reach >= 0 ? nearPlant : nearReach;
  const nearElb: Pt = [486, (by + 96 + nearHand[1]) / 2 + 8];
  limbV(p, [[420, by + 76], nearElb, nearHand], [27, 24, 20], dress, LIGHT, 3.5);
  p.dot(nearHand[0], nearHand[1], 13.5, INK); p.dot(nearHand[0], nearHand[1], 11, mul(skin, SH_SKIN));
  if (reach >= 0) for (let fi = 0; fi < 4; fi++) p.stroke([[nearHand[0] - 12 + fi * 8, nearHand[1] + 2], [nearHand[0] - 14 + fi * 9, nearHand[1] + 13]], 3.4, mul(skin, SH_SKIN));
  // head: low, at the front (screen right) of the mound, hair curtain over it
  const H = headBlob(SEED_MIRAH, 88), hx = 438, hc = by + 6;
  const hp = blobPts(hx, hc, H);
  p.poly([[hx - H.a - 2, hc - H.b - 12], [hx + H.a + 6, hc - H.b - 6], [hx + H.a + 26, hc + 60], [hx + 40, hc + 128], [hx - 52, hc + 112], [hx - H.a - 22, hc + 44]], hair, 5); // curtain behind+over crown, bell-tapered
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), LIGHT, H.a);
  p.inkRing(hp, 9, 0.7);
  p.clip(hp, () => { // fringe: hairline sweeping the brow
    p.poly([[hx - H.a - 6, hc - H.b - 6], [hx + H.a + 6, hc - H.b - 6], [hx + H.a + 6, hc - 0.42 * H.b], [hx + 18, hc - 0.62 * H.b], [hx - 26, hc - 0.4 * H.b], [hx - H.a - 6, hc - 0.55 * H.b]], hair, 0);
  });
  faceFront(p, hx, hc + 8, 2 * H.a, "neutral", 0, 0.3, lid, false, skin, undefined, false, undefined, 0.55);
  nurseCap(p, hx, hc, H);
};

// ---------------- Bu Warti ----------------
/** Bu Warti: template bodyFront (blouse + long skirt read via the dress
 *  overlay, tonoFront pattern) + low bun, woven bag on the near arm, and a
 *  small floral speckle clipped to the blouse. */
export const buWartiFront = (p: Pen, expr: Expr, lid = 0, sit = false) => {
  const o = BUWARTI, skin = o.skin!;
  bodyFront(p, { ...o, dress: "#57402c" }, { mode: sit ? "sit" : "stand", expr, blink: lid, seed: SEED_BUWARTI });
  const H = headBlob(SEED_BUWARTI, 118), HH = 2 * H.b, torsoBot = 975 - 1.4 * HH, chin = torsoBot - 1.1 * HH, hc = chin - H.b;
  if (!sit) {
    // blouse: repaint the upper dress in faded floral cream (skirt stays dark)
    const blouse: Pt[] = [[232, chin + 6], [368, chin + 6], [378, chin + 1.02 * HH], [222, chin + 1.02 * HH]];
    p.poly(blouse, "#d8c6ae", 3);
    p.clip(blouse, () => {
      for (let i = 0; i < 26; i++) {
        const x = 236 + hh(i * 3 + 1) * 128, y = chin + 14 + hh(i * 7 + 2) * (HH - 24);
        p.dot(x, y, 3.4, i % 3 ? "#b98a7a" : "#8a9a6a");
        p.dot(x + 4, y + 3, 2.0, "#a8766a");
      }
    });
    p.stroke([[300, chin + 8], [300, chin + 0.98 * HH]], 3, mix("#d8c6ae", INK, 0.3)); // blouse placket
  }
  // low bun behind the head's lower side
  p.ell(300 - H.a * 0.72, hc + H.b * 0.52, 17, 15, o.hair!, 3);
  p.ell(300 + H.a * 0.72, hc + H.b * 0.52, 15, 13, o.hair!, 3);
  // woven bag hanging from the near (screen-right) forearm
  const bx = 428, byy = sit ? 700 : 742;
  p.stroke([[404, byy - 118], [bx, byy - 66], [452, byy - 118]], 6, "#8a6b42");
  p.poly([[bx - 37, byy - 62], [bx + 37, byy - 62], [bx + 31, byy + 28], [bx - 31, byy + 28]], "#a37f4e", 4);
  for (let i = 0; i < 4; i++) p.stroke([[bx - 34, byy - 40 + i * 20], [bx + 34, byy - 40 + i * 20]], 2.6, "#7d5f36");
  for (let i = 0; i < 3; i++) p.stroke([[bx - 20 + i * 20, byy - 60], [bx - 20 + i * 20, byy + 26]], 2.2, "#8a6b42");
  void skin;
};
