// Ep.14 cast support — the Ep.13 cast13 pattern: one shared blink
// clock for the procedural 3D actors (every actor file imports
// lidAt14; each actor instance passes its own index so the cast never
// blinks in sync). The ghost passengers pass a near-zero lidK of
// their own — canon: they do NOT blink.
const hh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const lidAt14 = (t: number, i: number) => {
  const cycle = 2.6 + hh(i * 7 + 3) * 2.6;
  const ph = (t + hh(i * 13 + 1) * 7) % cycle;
  return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0;
};
