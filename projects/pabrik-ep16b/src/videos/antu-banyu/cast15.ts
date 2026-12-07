// Ep.15 cast support — the Ep.14 cast14 pattern: one shared blink
// clock for the procedural 3D actors (every actor file imports
// lidAt15; each actor instance passes its own index so the cast never
// blinks in sync). The Antu Banyu passes a fixed lid of its own —
// canon: it does NOT blink.
const hh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const lidAt15 = (t: number, i: number) => {
  const cycle = 2.6 + hh(i * 7 + 3) * 2.6;
  const ph = (t + hh(i * 13 + 1) * 7) % cycle;
  return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0;
};
