
## 3D route (render3d.yml) — added 2026-11-26

A sibling workflow for the cartoon_3d_short skill (Remotion + three.js):
`tools/prep-3d.sh <scene>` stages a Remotion project into `projects/<scene>/`
(package.json + lockfile, src/, scripts/render.mjs, public/); `render3d.yml`
matrix-splits the frame range with the same `tools/chunks.mjs`, each runner
npm-ci's, renders only its range via renderMedia, verifies its frame count
and uploads `seg3d-<scene>-<i>`; `tools/pull-3d.sh` downloads, re-verifies,
concats `-c copy` and checks the merged total. WebGL on runners is software
SwiftShader and needs `--enable-unsafe-swiftshader` (passed in render.mjs).
Proven 2026-11-26 on the plaza3d test (390 frames): run 45840426122 all 10
jobs green, dispatch→done 159 s, merged frame-exact; a lamp-placement fix
re-ran as 45841747810 in 164 s, also frame-exact, QA clean.

## Blender Eevee farm (render-blender.yml) — proven 2026-12-10

Same matrix idea for the SMJ new visual style (Blender Eevee native
1080×1920): stage a self-contained `.blend` with `tools/prep-blender.sh`,
dispatch `render-blender.yml` (frames 1-based inclusive, `chunks` up to 20),
pull + concat with `tools/pull-blender.sh`. Each runner installs Blender
4.2.3 (official tarball, cached), renders headless under Xvfb + Mesa
llvmpipe, encodes its chunk to an H.264 CRF-14 segment (~54 KB/frame;
PNGs would blow the artifact cap), and verifies its frame count.
Proof run 48581928200: 90 frames / 10 runners in 4m13s wall, steady-state
15.6 s/frame/runner, look PSNR 68–73 dB vs the VM render. A 4,500-frame
episode projects to ~1 h at 20 chunks (vs 3–7 days on the VM). Full notes:
`visual-baru/FARM-RENDER.md` in the SMJ goal workspace. Never mix farm
chunks with VM/Box chunks in one episode.
