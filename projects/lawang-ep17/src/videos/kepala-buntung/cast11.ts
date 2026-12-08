// Ep.11 cast support — the Ep.10 cast10 pattern: one shared blink clock
// for the procedural 3D actors (satria3d / darto3d import lidAt11; each
// actor instance passes its own index so the cast never blinks in sync).
const hh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const lidAt11 = (t: number, i: number) => {
  const cycle = 2.6 + hh(i * 7 + 3) * 2.6;
  const ph = (t + hh(i * 13 + 1) * 7) % cycle;
  return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0;
};
