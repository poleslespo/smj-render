#!/usr/bin/env python3
# SMJ Kiriman 12 "Bayangan Hitam di Rak Roti" — Blender builder
# (SCENES ONLY). Framing Profesi Malam (karyawan minimarket shift
# malam). Sistem template ep-kiriman-11 (motion v3 luwes
# pipeline/smj_motion.py, step=1, yaw jalan dikunci <=12deg arah
# travel, tolehan <=40deg assert P(), hide_render CONSTANT batas
# shot) + mocap CMU pipeline/mocap/ (kaki/pinggul/deviasi mocap
# MENGGANTI sway/bob/idle prosedural, anti-mletre lateral <=55mm;
# track beda per tokoh: raka walk, teman walk_slow, tamu walk/
# walk_slow fase beda, lari run_a/run_b fase beda). Identitas
# terbaca sekilas: raka seragam merah+topi merah+nametag, teman
# seragam kuning+lanyard idcard, tamu1 perempuan hijab magenta+
# rok, tamu2 kemeja hijau, tamu3 kaos biru, tamu4 topi+hoodie
# oranye, tamu5 perempuan rambut panjang blus teal+rok, bayangan
# siluet hitam tinggi DIAM disengaja (alive 0,04) di rak roti.
# Set utuh: interior minimarket (rak gondola 2 + rak roti dinding
# kanan + chiller + kasir + meja komputer admin + almari besi +
# WC interior nyata + gudang), teras+parkiran (2 motor + 1 mobil),
# jalan raya + rumah seberang dua sisi+kedalaman. HENING baris28
# (+0,6 dtk, drift kamera nol), puncak baris29 bayangan melesat
# masuk tembok + jolt kamera di peak_frame, satu close-up baris25
# bayangan 44mm. Palet ROTASI beda ep11 bus hijau botol/krem/
# marun: minimarket merah cabai + kuning kunyit + putih susu +
# fluorescent putih dingin, luar malam indigo + sodium; grade
# kaya anti-pucat. Jam dinding di atas kasir dikunci timeline
# (CLOCK; baris8 = 01:00 persis). Lampu depan (sign+canopy) nyala
# s.d. baris8, dimatikan baris9 sesuai peraturan, mati seterusnya.
# IZIN penulis thread Ceriwis t=3144529 = gerbang UPLOAD saja
# (sumber.md antrean ep12); builder tidak menghubungi siapa pun.
# Narasi TIDAK direkam, farm TIDAK didispatch. Timing ESTIMASI
# kata/2,5+0,35: rebuild --timing WAJIB pasca-narasi, lalu
# stills + gerbang staging diulang.
# Usage: blender -b --factory-startup --python build_episode.py -- [--timing narasi/timing.json] [--stills]
import bpy, math, os, sys, json
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def argval(flag, default=None):
    return argv[argv.index(flag) + 1] if flag in argv else default
STILLS = "--stills" in argv
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = argval("--out", HERE)
GLBDIR = "/home/hatch/workspace/cartoon-tools/cartoon-3d-test/public/trackb"
FPS = 30
sys.path.insert(0, os.path.join(HERE, "..", "..", "pipeline"))
import smj_motion as MOT
sys.path.insert(0, os.path.join(HERE, "..", "..", "pipeline", "mocap"))
import smj_mocap as MC
# Mocap CMU (pipeline/mocap/, licence LICENCE.md; kredit deskripsi
# wajib 'Gerakan: CMU Graphics Lab Motion Capture Database').
# Track beda per tokoh (anti gerak seragam 16 Des). Mocap kaki/
# pinggul/deviasi REPLACE sway/bob/idle hips_x prosedural.
TRACKS = {n: MC.load_track(n + ".json")
          for n in ("walk", "walk_slow", "run_a", "run_b")}

LINES = [
"Bayangan hitam itu melesat masuk ke tembok di depanku, tapi temanku tidak mendengar ledakan apa pun.",
"Ini kisah pekerja malam minimarket, kutulis sendiri dari pengalamanku; nama tempatnya kami samarkan.",
"Panggil saja aku Raka, karyawan minimarket dua puluh empat jam.",
"Kejadiannya sekitar bulan Oktober, beberapa tahun yang lalu.",
"Malam Jumat itu aku kebagian masuk shift malam seperti biasa.",
"Awal berangkat toko masih ramai, banyak yang nongkrong memakai wifi.",
"Makin malam makin sepi, pengunjung satu per satu pulang.",
"Sekitar jam satu pagi, tinggal tiga orang duduk di depan.",
"Lampu depan sudah kumatikan, memang begitu peraturan perusahaannya.",
"Parkiran gelap, hanya ada motorku, motor temanku, dan satu mobil.",
"Sesekali motor dan mobil melintas di jalan raya depan toko.",
"Aku capek sekali malam itu, main ponsel sambil menunggu pembeli yang tidak kunjung datang lagi.",
"Temanku pamit ke kamar mandi, kusuruh jangan lama-lama di sana.",
"Aku duduk di lantai, di bawah komputer admin toko kami.",
"Tiba-tiba terdengar suara ledakan keras, seperti ledakan bom besar.",
"Almari besi di belakangku bergetar hebat, pintu kaca ikut bergetar.",
"Aku langsung berdiri dan melihat ke luar toko dengan panik.",
"Tiga orang di depan lari ke jalan raya mengecek sumbernya.",
"Semenit kemudian mereka pergi naik mobil, tidak ada apa-apa.",
"Dari belakang rumah seberang jalan, anjing melolong terus tanpa henti.",
"Lama-lama lolongan itu berubah menjadi teriakan manusia yang menyayat.",
"Suara itu perlahan meredup, badanku merinding dan terasa lemas.",
"Aku berjalan kembali masuk ke toko dengan langkah pelan sekali.",
"Di depan rak roti, bayangan hitam besar sedang berdiri diam.",
"Jelas sekali sosoknya, langkahku langsung berhenti, napasku kutahan sekuatnya.",
"Itu titik yang sama dengan foto aneh dari temanku dulu.",
"Aku menoleh ke arah lain sebentar, tidak ada apa-apa.",
"Begitu pandanganku kembali, suasana toko mendadak hening sekali rasanya.",
"Bayangan hitam itu melesat masuk ke dalam tembok lalu hilang.",
"Aku lari masuk dan jongkok lagi di bawah komputer admin sambil menahan napas ketakutan.",
"Pintu kamar mandi terbuka, temanku keluar dengan wajah biasa saja.",
"Katanya dia tidak mendengar ledakan apa pun, sampai sekarang misteri.",
"Kamu juga jaga toko sendirian tengah malam? Ceritakan pengalamanmu di komentar, biar pekerja malam lain waspada.",
]
def estimate():
    d = [len(t.split()) / 2.5 + 0.35 for t in LINES]
    d[27] += 0.6   # line28 hening sebelum puncak
    return d
durations = estimate()
timing_src = "estimate words/2.5+0.35 (line28 +0.6 hening)"
tpath = argval("--timing")
if tpath:
    with open(tpath) as fh:
        tj = json.load(fh)
    if isinstance(tj, dict) and "lines" in tj and tj["lines"] and isinstance(tj["lines"][0], dict):
        durations = [float(x["duration_s"]) + 0.35 for x in tj["lines"]]
        durations[27] += 0.6
    elif isinstance(tj, dict) and "lines" in tj:
        durations = [float(x) for x in tj["lines"]]
    elif isinstance(tj, dict):
        durations = [float(tj[str(i + 1)]) for i in range(33)]
    else:
        durations = [float(x) for x in tj]
    assert len(durations) == 33, "timing must have 33 lines"
    timing_src = "ACTUAL narration timing: " + tpath + " (+0.35s gap/line, line28 +0.6s hening)"
line_start, line_end = [], []
f = 1
for d in durations:
    n = max(12, int(round(d * FPS)))
    line_start.append(f); line_end.append(f + n - 1); f += n
FEND = f - 1
print(f"TIMING {timing_src} total={sum(durations):.1f}s frames={FEND}")
def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))) if b > a else (1.0 if x >= b else 0.0)
    return t * t * (3 - 2 * t)
def smoother(x):
    t = max(0.0, min(1.0, x)); return t * t * t * (t * (t * 6 - 15) + 10)
def lerp(a, b, t): return a + (b - a) * t

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def pmat(name, color, rough=0.85, metal=0.0, coat=0.0, sheen=0.0, emis=None, es=0.0, bump=0.0, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Alpha"].default_value = alpha
    if alpha < 1.0:
        try: m.surface_render_method = 'DITHERED'
        except Exception: pass
    if "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = coat
    if "Sheen Weight" in b.inputs: b.inputs["Sheen Weight"].default_value = sheen
    if emis:
        b.inputs["Emission Color"].default_value = (*emis, 1)
        b.inputs["Emission Strength"].default_value = es
    if bump:
        nt = m.node_tree.nodes.new("ShaderNodeTexNoise")
        nt.inputs["Scale"].default_value = 90; nt.inputs["Detail"].default_value = 2.5
        bp = m.node_tree.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.05
        m.node_tree.links.new(nt.outputs["Fac"], bp.inputs["Height"])
        m.node_tree.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m
def box(name, loc, dims, mat, bevel=0.0, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    o.dimensions = dims; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        md = o.modifiers.new("bev", 'BEVEL'); md.width = bevel; md.segments = 2
    if mat: o.data.materials.append(mat)
    if parent: o.parent = parent
    return o
def cyl(name, loc, r, h, mat, rot=(0, 0, 0), verts=18, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    if mat: o.data.materials.append(mat)
    if parent: o.parent = parent
    return o
def sphere(name, loc, scale, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    if mat: o.data.materials.append(mat)
    if parent: o.parent = parent
    return o
def cone(name, loc, r1, r2, h, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    bpy.ops.object.shade_smooth()
    if mat: o.data.materials.append(mat)
    if parent: o.parent = parent
    return o
def tube(name, p1, p2, r, mat, parent=None):
    p1, p2 = Vector(p1), Vector(p2); d = p2 - p1
    o = cyl(name, tuple((p1 + p2) / 2), r, d.length, mat, parent=parent)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    return o
def text_obj(name, body, loc, facing, size, mat, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body
    cu.size = size; cu.align_x = align; cu.align_y = 'CENTER'; cu.extrude = 0.008
    o = bpy.data.objects.new(name, cu); scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = Vector(facing).to_track_quat('Z', 'Y').to_euler()
    if mat: cu.materials.append(mat)
    return o
def sign(name, body, loc, facing, w, h, size, bg="sign", tx="sign_tx"):
    n = Vector(facing).normalized()
    yaw = math.atan2(n.x, -n.y)
    b = box(name + "_bd", loc, (w, 0.05, h), M[bg], bevel=0.01, rot=(0, 0, yaw + math.pi))
    tloc = Vector(loc) + n * 0.045
    text_obj(name + "_tx", body, tuple(tloc), facing, size, M[tx])
    return b
def add_light(name, typ, loc, color, energy, target=None, **kw):
    ld = bpy.data.lights.new(name, typ); ld.color = color; ld.energy = energy
    for k, v in kw.items(): setattr(ld, k, v)
    o = bpy.data.objects.new(name, ld); scene.collection.objects.link(o); o.location = loc
    if target:
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); e.empty_display_size = 0.1
    scene.collection.objects.link(e); e.location = loc; return e
def standing_sign(name, body, loc, facing, w=1.15, h=0.72, size=0.145, z=1.05):
    sign(name, body, (loc[0], loc[1], z), facing, w, h, size)
    n = Vector(facing).normalized(); side = Vector((-n.y, n.x, 0))
    leg_top = z - h / 2 + 0.05
    for s in (-1, 1):
        p = Vector(loc) + side * s * (w / 2 - 0.08)
        cyl(name + f"_leg{s}", (p.x, p.y, leg_top / 2 - 0.43), 0.025,
            leg_top + 0.86, M["metal"])
    return bpy.data.objects[name + "_bd"]

# ---- palette ROTASI ep12: minimarket merah cabai + kuning kunyit
# + putih susu + fluorescent putih dingin; luar malam indigo +
# sodium. Beda ep11 bus hijau botol/krem/marun. Anti-pucat.
M = {}
M["red"] = pmat("red", (0.78, 0.07, 0.06), 0.42, coat=0.4)
M["red_d"] = pmat("red_d", (0.55, 0.05, 0.05), 0.5, coat=0.3)
M["yellow"] = pmat("yellow", (0.98, 0.72, 0.06), 0.5, coat=0.25)
M["white"] = pmat("white_p", (0.95, 0.93, 0.87), 0.72)
M["wall_in"] = pmat("wall_in", (0.92, 0.88, 0.76), 0.9, bump=0.012)
M["wall_out"] = pmat("wall_out", (0.88, 0.82, 0.68), 0.85)
M["tile"] = pmat("tile", (0.90, 0.89, 0.84), 0.58, coat=0.08)  # anti orb specular lantai (QC19)
M["tile_red"] = pmat("tile_red", (0.72, 0.10, 0.09), 0.4, coat=0.3)
M["ceil"] = pmat("ceil", (0.94, 0.94, 0.92), 0.9)
M["shelf"] = pmat("shelf", (0.82, 0.84, 0.86), 0.45, metal=0.35)
M["shelf_red"] = pmat("shelf_red", (0.70, 0.08, 0.07), 0.5, coat=0.3)
M["wood"] = pmat("wood", (0.62, 0.42, 0.22), 0.75)
M["wood_l"] = pmat("wood_l", (0.80, 0.60, 0.36), 0.75)
M["bread"] = pmat("bread", (0.85, 0.58, 0.28), 0.8)
M["bread_l"] = pmat("bread_l", (0.93, 0.74, 0.44), 0.8)
M["steel"] = pmat("steel", (0.45, 0.52, 0.60), 0.38, metal=0.75)
M["steel_d"] = pmat("steel_d", (0.30, 0.36, 0.44), 0.45, metal=0.7)
M["chrome"] = pmat("chrome", (0.72, 0.75, 0.78), 0.22, metal=0.9)
M["glass"] = pmat("glass", (0.55, 0.72, 0.82), 0.22, coat=0.25, alpha=0.13,
                  emis=(0.16, 0.26, 0.38), es=0.16)
M["fluor"] = pmat("fluor", (1.0, 0.99, 0.95), 0.4, emis=(0.95, 0.98, 1.0), es=2.8)
M["sign_lamp"] = pmat("sign_lamp", (1.0, 0.80, 0.30), 0.4,
                      emis=(1.0, 0.72, 0.18), es=2.6)
M["sign_tx"] = pmat("sign_tx", (0.99, 0.95, 0.82), 0.6, emis=(0.95, 0.88, 0.70), es=0.45)
M["dark_tx"] = pmat("dark_tx", (0.10, 0.08, 0.07), 0.7)
M["screen"] = pmat("screen", (0.35, 0.75, 0.95), 0.3, emis=(0.25, 0.65, 0.95), es=1.6)
M["screen_w"] = pmat("screen_w", (0.92, 0.96, 1.0), 0.3, emis=(0.85, 0.92, 1.0), es=1.3)
M["chiller_glow"] = pmat("chiller_glow", (0.75, 0.92, 1.0), 0.4,
                         emis=(0.55, 0.85, 1.0), es=1.5)
M["silhouette"] = pmat("silhouette", (0.015, 0.015, 0.025), 1.0)
M["dark"] = pmat("dark_p", (0.07, 0.07, 0.09), 0.9)
M["asphalt"] = pmat("asphalt", (0.24, 0.24, 0.28), 0.92, bump=0.03)  # luma luar QC19
M["concrete"] = pmat("concrete", (0.48, 0.47, 0.44), 0.9, bump=0.02)
M["marking"] = pmat("marking", (0.94, 0.90, 0.76), 0.8)
M["grass"] = pmat("grass", (0.14, 0.34, 0.17), 0.95, bump=0.04)
M["tree"] = pmat("tree", (0.10, 0.30, 0.15), 0.95)
M["trunk"] = pmat("trunk", (0.26, 0.18, 0.11), 0.9)
M["sodium"] = pmat("sodium", (1.0, 0.66, 0.26), 0.4, emis=(1.0, 0.60, 0.20), es=2.8)
M["lamp_on"] = pmat("lamp_on", (1.0, 0.88, 0.62), 0.4, emis=(1.0, 0.80, 0.48), es=2.4)
M["headlamp"] = pmat("headlamp", (1.0, 0.92, 0.70), 0.3, emis=(1.0, 0.88, 0.60), es=3.2)
M["taillamp"] = pmat("taillamp", (0.82, 0.08, 0.06), 0.35, emis=(0.90, 0.08, 0.05), es=2.0)
M["moon"] = pmat("moon", (0.93, 0.94, 0.88), 1.0, emis=(0.88, 0.90, 0.82), es=1.5)
M["clock_face"] = pmat("clock_face", (0.97, 0.95, 0.88), 0.7, emis=(0.92, 0.90, 0.80), es=0.4)
M["sign"] = pmat("sign", (0.78, 0.07, 0.06), 0.5, coat=0.3)
M["poster"] = pmat("poster", (0.98, 0.72, 0.06), 0.85)
M["poster2"] = pmat("poster2", (0.10, 0.55, 0.62), 0.85)
M["poster3"] = pmat("poster3", (0.85, 0.25, 0.55), 0.85)
M["plastic_r"] = pmat("plastic_r", (0.80, 0.10, 0.10), 0.55, coat=0.3)
M["plastic_b"] = pmat("plastic_b", (0.10, 0.30, 0.78), 0.55, coat=0.3)
M["plastic_g"] = pmat("plastic_g", (0.10, 0.58, 0.28), 0.55, coat=0.3)
M["car_body"] = pmat("car_body", (0.62, 0.66, 0.72), 0.45, coat=0.25)  # anti orb atap mobil QC19
M["car2_body"] = pmat("car2_body", (0.16, 0.30, 0.62), 0.45, coat=0.25)
M["car_glass"] = pmat("car_glass", (0.10, 0.16, 0.24), 0.28, coat=0.5, emis=(0.05, 0.09, 0.14), es=0.35)
M["tire"] = pmat("tire", (0.06, 0.06, 0.07), 0.9)
M["house1"] = pmat("house1", (0.84, 0.70, 0.52), 0.9)
M["house2"] = pmat("house2", (0.66, 0.76, 0.84), 0.9)
M["house3"] = pmat("house3", (0.88, 0.76, 0.62), 0.9)
M["roof_h"] = pmat("roof_h", (0.42, 0.18, 0.12), 0.85)
M["dog"] = pmat("dog", (0.48, 0.34, 0.20), 0.95)  # anjing coklat muda terbaca malam (QC19)
M["tongue"] = pmat("tongue", (0.85, 0.38, 0.42), 0.65)  # v6 lidah pink wajar (QC v5 lempeng biru poster2)
M["crate"] = pmat("crate", (0.70, 0.50, 0.28), 0.9, bump=0.03)
M["metal"] = M["chrome"]
PROD = [pmat(f"prod{i}", c, 0.6, coat=0.2) for i, c in enumerate((
    (0.90, 0.16, 0.12), (0.98, 0.72, 0.06), (0.12, 0.62, 0.30),
    (0.12, 0.38, 0.85), (0.88, 0.42, 0.08), (0.62, 0.20, 0.72),
    (0.95, 0.90, 0.80), (0.10, 0.70, 0.72)))]

world = bpy.data.worlds.new("W"); scene.world = world; world.use_nodes = True
_bg = world.node_tree.nodes["Background"]
_bg.inputs[0].default_value = (0.04, 0.07, 0.17, 1); _bg.inputs[1].default_value = 0.70  # luma luar QC19

# --------------------------------------------------------------- set utuh
# Toko interior x[-4,4] y[0,7] lantai z0 plafon z3,1; kaca depan
# y=0 pintu geser tengah x[-0,7,0,7]; teras y[-1,7,0]; parkiran
# y[-6,4,-1,7]; jalan y[-10,-6,4]; rumah seberang y=-12,6.
# Rak gondola x=-1,6 & x=0,6 y[2,6,5,4]; rak ROTI dinding kanan
# x[3,3,3,92] y[1,8,4,9] (bayangan di depannya x2,72 y3,35);
# kasir kiri depan; meja admin x[-3,6,-2,3] y[1,55,2,05] + almari
# besi y[3,3,3,7] di belakang posisi duduk raka (-2,85,2,65);
# chiller dinding belakang; WC belakang kanan interior nyata
# x[2,3,3,9] y[7,8,7]; gudang belakang kiri.
box("ground", (0, -3, -0.10), (46, 40, 0.12), M["grass"])
box("parkir", (0, -4.05, -0.035), (17, 4.7, 0.05), M["asphalt"])
box("teras", (0, -0.85, -0.015), (9.6, 1.7, 0.05), M["concrete"])
box("teras_strip", (0, -1.62, 0.005), (9.6, 0.14, 0.02), M["yellow"])
for i in range(6):  # garis parkir
    box(f"park_line_{i}", (-6.25 + i * 2.5, -4.05, 0.0), (0.12, 4.4, 0.015), M["marking"])
box("jalan", (0, -8.2, -0.03), (46, 3.6, 0.05), M["asphalt"])
box("trotoar", (0, -10.35, -0.01), (46, 0.7, 0.07), M["concrete"])
for i in range(12):
    box(f"jalan_dash_{i}", (-16.5 + i * 3.0, -8.2, 0.0), (1.5, 0.14, 0.015), M["marking"])
# lantai toko keramik + strip merah lorong
box("toko_floor", (0, 3.5, -0.03), (8.0, 7.0, 0.06), M["tile"])
for i in range(8):
    box(f"floor_nat_x{i}", (-3.5 + i, 3.5, 0.002), (0.025, 7.0, 0.006), M["concrete"])
    box(f"floor_nat_y{i}", (0, 0.5 + i * 0.875, 0.002), (8.0, 0.025, 0.006), M["concrete"])
box("floor_strip", (1.85, 3.5, 0.006), (0.5, 6.6, 0.008), M["tile_red"])
# dinding samping + belakang (dalam krem, strip merah bawah)
for sx in (-1, 1):
    box(f"wall_side_{sx}", (sx * 4.06, 3.5, 1.55), (0.12, 7.1, 3.1), M["wall_in"])
    box(f"wall_side_strip_{sx}", (sx * 3.99, 3.5, 0.35), (0.03, 7.0, 0.7), M["red"])
# dinding belakang TERSEGMENTASI bukaan pintu WC x[2,24,3,00] z[0,2,12]
# (QC19: wall_back utuh menutup interior WC; strip merah juga terpotong
# selebar bukaan, kelas penghalang pintu ep09)
box("wall_back_l", (-0.93, 7.06, 1.55), (6.34, 0.12, 3.1), M["wall_in"])
box("wall_back_r", (3.55, 7.06, 1.55), (1.10, 0.12, 3.1), M["wall_in"])
box("wall_back_lintel", (2.62, 7.06, 2.61), (0.76, 0.12, 0.98), M["wall_in"])
box("wall_back_strip_l", (-0.93, 6.99, 0.35), (6.34, 0.03, 0.7), M["red"])
box("wall_back_strip_r", (3.55, 6.99, 0.35), (1.10, 0.03, 0.7), M["red"])
box("wc_jamb_l", (2.24, 7.03, 1.06), (0.07, 0.16, 2.12), M["wood"])
box("wc_jamb_r", (3.00, 7.03, 1.06), (0.07, 0.16, 2.12), M["wood"])
box("wc_threshold", (2.62, 7.03, 0.015), (0.76, 0.20, 0.03), M["steel"])
box("ceiling", (0, 3.5, 3.14), (8.2, 7.2, 0.08), M["ceil"])
for i, fy in enumerate((1.2, 3.0, 4.8, 6.4)):  # lampu fluorescent plafon
    box(f"fluor_house_{i}", (0, fy, 3.08), (3.6, 0.34, 0.05), M["shelf"])
    box(f"fluor_tube_{i}", (0, fy, 3.045), (3.45, 0.24, 0.025), M["fluor"])
# fasad depan: band sign merah + teks kuning + canopy + kaca + pintu
box("fascia", (0, -0.06, 2.82), (8.4, 0.16, 0.72), M["red"])
box("fascia_strip", (0, -0.07, 2.42), (8.4, 0.17, 0.10), M["yellow"])
text_obj("fascia_tx", "TOKO 24 JAM", (0, -0.16, 2.82), (0, -1, 0), 0.46, M["sign_lamp"])
box("canopy", (0, -0.85, 2.38), (8.6, 1.8, 0.08), M["red_d"], bevel=0.02)
canopy_tubes = []
for i, cx in enumerate((-2.6, 0.0, 2.6)):
    canopy_tubes.append(box(f"canopy_tube_{i}", (cx, -0.85, 2.32),
                            (1.7, 0.22, 0.03), M["sign_lamp"]))
for sx in (-1, 1):  # tiang teras
    cyl(f"teras_pole_{sx}", (sx * 3.9, -1.55, 1.17), 0.055, 2.34, M["steel"], verts=12)
# kaca depan dua sisi + mullion + poster promo + stiker wifi
for sx, cx, w in ((-1, -2.35, 3.3), (1, 2.35, 3.3)):
    box(f"front_glass_{sx}", (cx, 0, 1.22), (w, 0.04, 2.44), M["glass"])
    box(f"front_sill_{sx}", (cx, 0, 0.06), (w, 0.08, 0.12), M["steel"])
    box(f"front_top_{sx}", (cx, 0, 2.42), (w, 0.08, 0.10), M["steel"])
    for i in range(4):
        box(f"mullion_{sx}_{i}", (cx - w / 2 + i * w / 3, 0, 1.22),
            (0.06, 0.07, 2.44), M["steel"])
box("poster_promo1", (-2.9, -0.045, 1.55), (0.85, 0.02, 1.15), M["poster"])
text_obj("poster_promo1_tx", "PROMO", (-2.9, -0.07, 1.80), (0, -1, 0), 0.24, M["dark_tx"])
box("poster_promo2", (3.05, -0.045, 1.55), (0.85, 0.02, 1.15), M["poster2"])
text_obj("poster_promo2_tx", "BUKA\n24 JAM", (3.05, -0.07, 1.62), (0, -1, 0), 0.22, M["sign_tx"])
sign("wifi_sign", "WIFI\nGRATIS", (1.35, -0.06, 1.95), (0, -1, 0), 0.62, 0.5, 0.17,
     bg="poster3", tx="sign_tx")
# pintu kaca geser 2 daun (dianimasikan buka/tutup + jitter ledakan)
door_l = box("door_glass_l", (-0.36, 0, 1.20), (0.70, 0.05, 2.40), M["glass"])
box("door_frame_l", (0, 0, 2.36), (0.74, 0.07, 0.09), M["steel"], parent=door_l)
box("door_handle_l", (0.28, -0.05, 1.05), (0.04, 0.04, 0.55), M["chrome"], parent=door_l)
door_r = box("door_glass_r", (0.36, 0, 1.20), (0.70, 0.05, 2.40), M["glass"])
box("door_frame_r", (0, 0, 2.36), (0.74, 0.07, 0.09), M["steel"], parent=door_r)
box("door_handle_r", (-0.28, -0.05, 1.05), (0.04, 0.04, 0.55), M["chrome"], parent=door_r)
box("door_header", (0, 0, 2.44), (1.6, 0.10, 0.12), M["steel_d"])
# saklar lampu depan di dinding dalam dekat pintu
box("switch_box", (-0.95, 0.09, 1.35), (0.16, 0.05, 0.24), M["white"])
box("switch_btn", (-0.95, 0.13, 1.35), (0.07, 0.03, 0.10), M["red"])

def gondola(name, cx, cy0, cy1, sign_text):
    ln = cy1 - cy0; cy = (cy0 + cy1) / 2
    box(name + "_body", (cx, cy, 0.85), (0.72, ln, 1.7), M["shelf"], bevel=0.02)
    box(name + "_top", (cx, cy, 1.74), (0.80, ln + 0.06, 0.07), M["shelf_red"])
    box(name + "_base", (cx, cy, 0.09), (0.80, ln + 0.06, 0.18), M["steel_d"])
    for si, sz in enumerate((0.38, 0.78, 1.18, 1.55)):
        for sx in (-1, 1):
            box(f"{name}_shelf{si}_{sx}", (cx + sx * 0.40, cy, sz),
                (0.10, ln, 0.035), M["yellow"])
            n = int(ln / 0.34)
            for i in range(n):
                py = cy0 + 0.22 + i * 0.34
                ph = 0.24 + ((i * 7 + si * 3) % 3) * 0.05
                box(f"{name}_prod{si}_{sx}_{i}",
                    (cx + sx * 0.40, py, sz + ph / 2 + 0.02),
                    (0.13, 0.24, ph), PROD[(i + si * 2 + (sx > 0)) % len(PROD)],
                    bevel=0.015)
    sign(name + "_sign", sign_text, (cx, cy0 - 0.06, 1.95), (0, -1, 0),
         1.05, 0.34, 0.20, bg="sign", tx="sign_tx")
gondola("rak1", -1.6, 2.6, 5.4, "SNACK")
gondola("rak2", 0.6, 2.6, 5.4, "MINUMAN")
# rak ROTI dinding kanan: rak kayu-merah, roti + kemasan, papan ROTI
box("roti_body", (3.62, 3.35, 0.95), (0.58, 3.1, 1.9), M["wood"], bevel=0.02)
box("roti_top", (3.58, 3.35, 1.94), (0.68, 3.2, 0.07), M["shelf_red"])
sign("roti_sign", "ROTI", (3.30, 3.35, 2.18), (-1, 0, 0), 1.35, 0.40, 0.28,
     bg="poster", tx="dark_tx")
for si, sz in enumerate((0.35, 0.78, 1.21, 1.62)):
    box(f"roti_shelf{si}", (3.36, 3.35, sz), (0.42, 3.05, 0.04), M["wood_l"])
    box(f"roti_price{si}", (3.16, 3.35, sz + 0.055), (0.03, 3.05, 0.07), M["yellow"])
    for i in range(9):
        py = 2.02 + i * 0.335
        if (i + si) % 3 == 2:  # kemasan roti warna
            box(f"roti_pack{si}_{i}", (3.38, py, sz + 0.15), (0.30, 0.27, 0.26),
                PROD[(i + si) % len(PROD)], bevel=0.03)
        else:  # loaf roti tawar membulat
            sphere(f"roti_loaf{si}_{i}", (3.38, py, sz + 0.13),
                   (0.15, 0.135, 0.11), M["bread"] if i % 2 else M["bread_l"])
# chiller minuman dinding belakang
box("chiller_body", (0.6, 6.76, 1.02), (2.4, 0.42, 2.04), M["steel"], bevel=0.03)
box("chiller_glowbox", (0.6, 6.53, 1.05), (2.2, 0.04, 1.75), M["chiller_glow"])
for i in range(3):
    box(f"chiller_door_{i}", (-0.13 + i * 0.73, 6.50, 1.05), (0.66, 0.03, 1.78), M["glass"])
    box(f"chiller_frame_{i}", (-0.13 + i * 0.73, 6.49, 1.96), (0.70, 0.04, 0.07), M["steel_d"])
for si, sz in enumerate((0.45, 0.95, 1.45)):
    for i in range(10):
        cyl(f"bottle_{si}_{i}", (-0.35 + i * 0.21, 6.56, sz + 0.14), 0.045, 0.28,
            PROD[(i + si * 3) % len(PROD)], verts=10)
sign("chiller_sign", "DINGIN", (0.6, 6.50, 2.22), (0, -1, 0), 1.1, 0.32, 0.20,
     bg="poster2", tx="sign_tx")
# kasir kiri depan + register + rak permen + kursi kasir
box("kasir_counter", (-2.8, 0.75, 0.50), (1.8, 0.6, 1.0), M["red"], bevel=0.03)
box("kasir_top", (-2.8, 0.75, 1.03), (1.9, 0.7, 0.06), M["white"])
box("register", (-3.25, 0.82, 1.22), (0.45, 0.40, 0.32), M["dark"], bevel=0.02)
box("register_screen", (-3.25, 0.98, 1.42), (0.40, 0.04, 0.30), M["screen"],
    rot=(math.radians(-14), 0, 0))
box("scanner", (-2.45, 0.70, 1.10), (0.34, 0.30, 0.08), M["steel_d"])
box("scanner_glow", (-2.45, 0.70, 1.145), (0.26, 0.22, 0.012), M["taillamp"])
sign("kasir_sign", "KASIR", (-2.8, 0.42, 1.62), (0, -1, 0), 0.95, 0.34, 0.22,
     bg="sign", tx="sign_tx")
tube("kasir_sign_pole_l", (-3.2, 0.45, 1.06), (-3.2, 0.45, 1.48), 0.018, M["steel"])
tube("kasir_sign_pole_r", (-2.4, 0.45, 1.06), (-2.4, 0.45, 1.48), 0.018, M["steel"])
for i in range(6):
    box(f"candy_{i}", (-2.15, 0.52 + (i % 2) * 0.22, 1.14 + (i // 2) * 0.13),
        (0.20, 0.16, 0.10), PROD[i % len(PROD)], bevel=0.015)
box("kursi_kasir_seat", (-1.45, 0.88, 0.46), (0.46, 0.44, 0.07), M["plastic_b"], bevel=0.02)
box("kursi_kasir_back", (-1.45, 1.11, 0.78), (0.46, 0.06, 0.58), M["plastic_b"], bevel=0.02)
for dx, dy in ((-0.19, -0.18), (0.19, -0.18), (-0.19, 0.18), (0.19, 0.18)):
    cyl(f"kursi_kasir_leg{dx}_{dy}", (-1.45 + dx, 0.88 + dy, 0.22), 0.022, 0.44,
        M["plastic_b"], verts=8)
# meja komputer admin + monitor + keyboard + CPU (raka duduk lantai
# di sisi utara meja, di bawah monitor; almari besi di belakangnya)
# v8 QC v7 S14/S30: meja admin LEBIH TINGGI (daun z0,92, bawah
# 0,895) + CPU pedestal timur DISINGKIRKAN ke bawah ujung barat
# meja -> ruang bawah meja TERBUKA penuh dari timur/SE, badan
# raka sungguhan di bawah daun meja + monitor tepat di atasnya.
# v10 QC v9 S30: daun meja +0,05 (top z0,97, bawah 0,945) + monitor/
# keyboard ikut naik; kardus_admin disingkirkan ke sudut NW dekat
# almari (-3,60,3,00) — v9 pelvis terbaca bertumpu box di belakangnya.
box("meja_admin_top", (-2.95, 1.80, 0.97), (1.3, 0.55, 0.05), M["wood_l"])
for dx, dy in ((-0.58, -0.20), (0.58, -0.20), (-0.58, 0.20), (0.58, 0.20)):
    box(f"meja_admin_leg{dx}_{dy}", (-2.95 + dx, 1.80 + dy, 0.475),
        (0.06, 0.06, 0.95), M["steel_d"])
box("monitor", (-3.05, 1.72, 1.33), (0.62, 0.05, 0.40), M["dark"], bevel=0.015)
box("monitor_screen", (-3.05, 1.75, 1.33), (0.56, 0.02, 0.34), M["screen_w"])
tube("monitor_stand", (-3.05, 1.72, 1.00), (-3.05, 1.72, 1.15), 0.03, M["dark"])
box("keyboard", (-3.0, 1.97, 1.01), (0.48, 0.17, 0.025), M["dark"])
box("cpu", (-3.42, 1.78, 0.27), (0.24, 0.48, 0.54), M["dark"], bevel=0.02)
box("cpu_light", (-3.42, 2.03, 0.44), (0.06, 0.015, 0.03), M["plastic_g"])
box("kardus_admin", (-3.55, 6.45, 0.26), (0.55, 0.55, 0.52), M["crate"], bevel=0.02)
# almari besi (grup jitter ledakan baris15-16)
almari_parts = []
almari_parts.append(box("almari_body", (-3.0, 3.50, 1.02), (1.6, 0.40, 2.04),
                        M["steel"], bevel=0.02))
for i, ax in enumerate((-3.40, -2.60)):
    almari_parts.append(box(f"almari_door_{i}", (ax, 3.285, 1.02),
                            (0.74, 0.035, 1.92), M["steel_d"]))
    almari_parts.append(cyl(f"almari_handle_{i}", (ax + (0.28 if i == 0 else -0.28),
                            3.25, 1.05), 0.018, 0.30, M["chrome"], verts=8))
    for v in range(4):
        almari_parts.append(box(f"almari_vent_{i}_{v}", (ax, 3.26, 1.72 - v * 0.09),
                                (0.5, 0.02, 0.035), M["dark"]))
# kalender OKTOBER dinding kiri + jam dinding atas kasir + CCTV + AC
box("kalender", (-3.96, 2.85, 1.78), (0.04, 0.72, 0.95), M["white"])
box("kalender_top", (-3.94, 2.85, 2.12), (0.03, 0.72, 0.26), M["red"])
text_obj("kalender_tx", "OKTOBER", (-3.93, 2.85, 2.12), (1, 0, 0), 0.17, M["sign_tx"])
for r in range(4):
    for c in range(7):
        box(f"kalender_cell_{r}_{c}", (-3.935, 2.60 + c * 0.085, 1.82 - r * 0.13),
            (0.015, 0.065, 0.10), PROD[(r + c) % 3] if (r * 7 + c) % 9 == 4 else M["poster"])
def make_clock(name, cx, cy, cz, r, facing_y=1):
    cyl(name + "_rim", (cx, cy, cz), r, 0.04, M["dark"], rot=(math.radians(90), 0, 0), verts=24)
    cyl(name + "_face", (cx, cy + facing_y * 0.025, cz), r * 0.88, 0.02, M["clock_face"],
        rot=(math.radians(90), 0, 0), verts=24)
    # tick jam: viewer di +Y menatap -Y, kanan viewer = -X
    for i in range(12):
        a = math.radians(i * 30)
        box(f"{name}_tick{i}", (cx - r * 0.72 * math.sin(a),
                                cy + facing_y * 0.04, cz + r * 0.72 * math.cos(a)),
            (r * 0.07, 0.012, r * (0.20 if i % 3 == 0 else 0.12)), M["dark"],
            rot=(0, -a, 0))
    hp = empty(name + "_hp", (cx, cy + facing_y * 0.045, cz))
    mp = empty(name + "_mp", (cx, cy + facing_y * 0.05, cz))
    box(name + "_hh", (0, 0, r * 0.28), (r * 0.20, 0.014, r * 0.58), M["dark"], parent=hp)
    box(name + "_mh", (0, 0, r * 0.40), (r * 0.13, 0.014, r * 0.82), M["red"], parent=mp)
    return hp, mp
# jam BESAR di fascia interior di atas pintu kaca (rebuild timing
# asli: S08 jam 01:00 wajib terbaca dominan, bukan tertutup papan
# rak gondola seperti posisi lama di atas kasir)
clock1_h, clock1_m = make_clock("clock_toko", 0.0, 0.06, 2.66, 0.32)
box("cctv_body", (3.82, 0.35, 2.78), (0.16, 0.30, 0.16), M["white"],
    rot=(math.radians(28), 0, math.radians(24)))
sphere("cctv_dot", (3.76, 0.22, 2.70), (0.025, 0.025, 0.025), M["taillamp"])
box("ac_unit", (-1.8, 6.92, 2.62), (1.15, 0.24, 0.34), M["white"], bevel=0.03)
box("ac_vent", (-1.8, 6.79, 2.52), (1.0, 0.02, 0.10), M["steel"])
# WC belakang kanan: pintu (anim) + interior nyata (tile, closet,
# wastafel, cermin, ember) — pintu membuka ke ruang asli
box("wc_wall_l", (2.18, 7.85, 1.30), (0.10, 1.8, 2.6), M["wall_in"])
box("wc_wall_r", (3.96, 7.85, 1.30), (0.10, 1.8, 2.6), M["wall_in"])
box("wc_wall_back", (3.07, 8.72, 1.30), (1.85, 0.10, 2.6), M["white"])
box("wc_wall_band", (3.07, 8.66, 0.55), (1.80, 0.04, 1.10), M["poster2"])
box("wc_floor", (3.07, 7.85, 0.015), (1.75, 1.75, 0.03), M["tile"])
box("wc_ceil", (3.07, 7.85, 2.62), (1.85, 1.85, 0.07), M["ceil"])
box("wc_lamp", (3.07, 7.85, 2.56), (0.4, 0.4, 0.04), M["lamp_on"])
box("closet_tank", (2.55, 8.52, 0.78), (0.48, 0.20, 0.52), M["white"], bevel=0.03)
cyl("closet_bowl", (2.55, 8.22, 0.30), 0.21, 0.42, M["white"], verts=16)
cyl("closet_seat", (2.55, 8.20, 0.53), 0.23, 0.05, M["poster2"], verts=16)
box("wastafel", (3.35, 8.45, 0.82), (0.55, 0.42, 0.14), M["white"], bevel=0.03)
cyl("wastafel_ped", (3.35, 8.48, 0.40), 0.09, 0.72, M["white"], verts=12)
box("wc_mirror", (3.35, 8.66, 1.55), (0.52, 0.03, 0.72), M["chrome"])
box("wc_tile_band", (3.07, 8.66, 1.18), (1.70, 0.04, 0.16), M["poster3"])
box("wc_towel", (2.32, 8.30, 1.28), (0.06, 0.30, 0.55), M["yellow"])
cyl("ember", (3.45, 7.55, 0.22), 0.20, 0.44, M["plastic_b"], verts=14)
sign("wc_sign", "WC", (3.0, 6.94, 2.28), (0, -1, 0), 0.52, 0.34, 0.22,
     bg="poster2", tx="sign_tx")
box("wc_door_frame_t", (3.0, 7.0, 2.14), (0.92, 0.14, 0.10), M["wood"])
wc_door = box("wc_door", (2.62, 7.0, 1.05), (0.80, 0.05, 2.10), M["wood_l"], bevel=0.015)
box("wc_door_panel", (0, -0.035, 0.25), (0.58, 0.02, 1.15), M["wood"], parent=wc_door)
sphere("wc_door_knob", (0.32, -0.06, 0.0), (0.035, 0.035, 0.035), M["chrome"],
       parent=wc_door)
# gudang belakang kiri + tumpukan kardus
sign("gudang_sign", "GUDANG", (-3.0, 6.94, 2.28), (0, -1, 0), 1.0, 0.34, 0.20,
     bg="steel_d", tx="sign_tx")
box("gudang_door", (-3.0, 6.98, 1.05), (0.95, 0.06, 2.10), M["steel_d"], bevel=0.015)
for i, (kx, ky, kz, kr) in enumerate(((-3.55, 5.9, 0.28, 0.1), (-2.9, 5.95, 0.28, -0.15),
                                      (-3.25, 5.92, 0.83, 0.3), (3.45, 5.75, 0.28, 0.2),
                                      (3.45, 5.75, 0.83, -0.1))):
    box(f"kardus_{i}", (kx, ky, kz), (0.58, 0.58, 0.55), M["crate"], bevel=0.02,
        rot=(0, 0, kr))
# meja + kursi plastik teras (tamu nongkrong wifi) + laptop
box("meja_teras_top", (2.65, -1.02, 0.66), (1.7, 0.62, 0.05), M["white"])
for dx, dy in ((-0.75, -0.24), (0.75, -0.24), (-0.75, 0.24), (0.75, 0.24)):
    cyl(f"meja_teras_leg{dx}_{dy}", (2.65 + dx, -1.02 + dy, 0.32), 0.025, 0.64,
        M["steel"], verts=8)
def kursi_plastik(name, cx, cy, yaw_deg, mat):
    g = empty(name + "_g", (cx, cy, 0))
    g.rotation_euler = (0, 0, math.radians(yaw_deg))
    box(name + "_seat", (0, 0, 0.45), (0.46, 0.44, 0.06), mat, bevel=0.02, parent=g)
    box(name + "_back", (0, 0.23, 0.76), (0.46, 0.06, 0.56), mat, bevel=0.02, parent=g)
    for dx, dy in ((-0.19, -0.18), (0.19, -0.18), (-0.19, 0.18), (0.19, 0.18)):
        cyl(f"{name}_leg{dx}_{dy}", (dx, dy, 0.22), 0.022, 0.44, mat, verts=8, parent=g)
    return g
kursi_plastik("kursi_t1", 2.05, -0.52, 0, M["plastic_r"])   # sandaran +y DI BELAKANG pendududuk hadap jalan (-y) v4
kursi_plastik("kursi_t2", 3.25, -0.52, 0, M["plastic_b"])
kursi_plastik("kursi_t3", 1.25, -1.55, 180, M["plastic_g"])  # pendududuk hadap toko (+y), sandaran -y di belakangnya v4
kursi_plastik("kursi_t4", 0.75, -0.62, 0, M["plastic_r"])
# v6: laptop DI PANGKUAN tamu4 (QC v5 nempel dada z0,84); base di paha
# z0,54, layar hinge tepi selatan miring, atas layar z~0,78 di bawah dada.
# Grup prop "laptop" hanya tampil S06 (QC ringan laptop asing di kursi).
box("laptop_base", (0.75, -0.98, 0.54), (0.36, 0.26, 0.025), M["dark"])
box("laptop_kbd", (0.75, -0.98, 0.555), (0.30, 0.18, 0.008), M["steel_d"])
box("laptop_screen", (0.75, -1.13, 0.66), (0.36, 0.025, 0.26), M["dark"],
    rot=(math.radians(14), 0, 0))
box("laptop_display", (0.75, -1.112, 0.66), (0.31, 0.008, 0.21), M["screen"],
    rot=(math.radians(14), 0, 0))
for i in range(3):  # gelas kopi di meja teras
    cyl(f"gelas_{i}", (2.15 + i * 0.55, -1.05, 0.76), 0.045, 0.15,
        PROD[i * 2 % len(PROD)], verts=10)
cyl("tong_sampah", (-1.55, -1.25, 0.34), 0.26, 0.68, M["plastic_g"], verts=14)
for i, px in enumerate((-3.55, 3.75)):  # pot tanaman teras
    cyl(f"pot_{i}", (px, -1.30, 0.24), 0.27, 0.48, M["red_d"], verts=12)
    sphere(f"pot_daun_{i}", (px, -1.30, 0.78), (0.38, 0.38, 0.42), M["tree"])

def make_motor(name, cx, cy, yaw_deg, body_mat):
    g = empty(name + "_g", (cx, cy, 0)); g.rotation_euler = (0, 0, math.radians(yaw_deg))
    for wy in (-0.52, 0.52):
        cyl(f"{name}_wheel{wy}", (0, wy, 0.30), 0.30, 0.09, M["tire"],
            rot=(0, math.radians(90), 0), verts=18, parent=g)
        cyl(f"{name}_hub{wy}", (0, wy, 0.30), 0.11, 0.10, M["chrome"],
            rot=(0, math.radians(90), 0), verts=12, parent=g)
    box(name + "_body", (0, 0.05, 0.55), (0.34, 1.05, 0.34), body_mat, bevel=0.08, parent=g)
    box(name + "_seat", (0, 0.28, 0.82), (0.36, 0.72, 0.13), M["dark"], bevel=0.05, parent=g)
    box(name + "_shield", (0, -0.55, 0.78), (0.40, 0.10, 0.55), body_mat, bevel=0.06, parent=g)
    tube(name + "_bar", (-0.30, -0.52, 1.06), (0.30, -0.52, 1.06), 0.022, M["chrome"], parent=g)
    cyl(name + "_lamp", (0, -0.62, 0.82), 0.085, 0.05, M["headlamp"],
        rot=(math.radians(90), 0, 0), verts=14, parent=g)
    box(name + "_tail", (0, 0.66, 0.72), (0.20, 0.05, 0.10), M["taillamp"], parent=g)
    tube(name + "_stand", (0.10, 0.25, 0.35), (0.34, 0.35, 0.0), 0.02, M["steel_d"], parent=g)
    return g
def make_car(name, cx, cy, yaw_deg, body_mat):
    g = empty(name + "_g", (cx, cy, 0)); g.rotation_euler = (0, 0, math.radians(yaw_deg))
    box(name + "_body", (0, 0, 0.55), (1.78, 4.15, 0.62), body_mat, bevel=0.10, parent=g)
    box(name + "_belt", (0, 0.12, 0.88), (1.70, 2.30, 0.10), body_mat, bevel=0.04, parent=g)
    box(name + "_cabin", (0, 0.12, 1.14), (1.56, 2.05, 0.52), M["car_glass"], bevel=0.08, parent=g)
    box(name + "_roof", (0, 0.12, 1.44), (1.64, 2.18, 0.10), body_mat, bevel=0.04, parent=g)
    for _px, _py in ((-0.76, -0.82), (0.76, -0.82), (-0.76, 1.06), (0.76, 1.06)):
        box(f"{name}_pillar{_px}_{_py}", (_px, _py, 1.14), (0.10, 0.12, 0.54), body_mat, parent=g)
    box(name + "_windshield", (0, -0.92, 1.16), (1.44, 0.05, 0.50), M["car_glass"],
        rot=(math.radians(24), 0, 0), parent=g)
    box(name + "_rearwindow", (0, 1.16, 1.16), (1.44, 0.05, 0.48), M["car_glass"],
        rot=(math.radians(-22), 0, 0), parent=g)
    for _sx in (-1, 1):
        box(f"{name}_mirror{_sx}", (_sx * 0.92, -0.78, 1.08), (0.16, 0.08, 0.12), body_mat, parent=g)
        box(f"{name}_doorline{_sx}", (_sx * 0.90, 0.12, 0.62), (0.02, 0.03, 0.52), M["dark"], parent=g)
    for dx, dy in ((-0.82, -1.35), (0.82, -1.35), (-0.82, 1.35), (0.82, 1.35)):
        cyl(f"{name}_wheel{dx}_{dy}", (dx, dy, 0.34), 0.34, 0.22, M["tire"],
            rot=(0, math.radians(90), 0), verts=18, parent=g)
        cyl(f"{name}_hub{dx}_{dy}", (dx, dy, 0.34), 0.15, 0.23, M["chrome"],
            rot=(0, math.radians(90), 0), verts=12, parent=g)
    for dx in (-0.58, 0.58):
        cyl(f"{name}_lamp{dx}", (dx, -2.09, 0.68), 0.13, 0.06, M["headlamp"],
            rot=(math.radians(90), 0, 0), verts=14, parent=g)
        box(f"{name}_tail{dx}", (dx, 2.09, 0.72), (0.34, 0.05, 0.14), M["taillamp"], parent=g)
    box(name + "_grille", (0, -2.09, 0.45), (0.9, 0.05, 0.22), M["dark"], parent=g)
    return g
motor_raka = make_motor("motor_raka", 5.25, -3.05, 8, M["plastic_r"])
motor_teman = make_motor("motor_teman", 6.15, -3.18, -6, M["plastic_b"])
mobil_tamu = make_car("mobil_tamu", -4.30, -4.35, 90, M["car_body"])  # hadap -x, parkir kiri
motor_lalu = make_motor("motor_lalu", -13, -7.45, -90, M["yellow"])
mobil_lalu = make_car("mobil_lalu", 14, -8.95, 90, M["car2_body"])
# tiang lampu parkir + jalan, pohon, rumah seberang dua sisi
def lamp_pole(name, cx, cy, arm_dx):
    cyl(name + "_pole", (cx, cy, 2.3), 0.055, 4.6, M["steel_d"], verts=10)
    tube(name + "_arm", (cx, cy, 4.55), (cx + arm_dx, cy, 4.65), 0.04, M["steel_d"])
    box(name + "_lamp", (cx + arm_dx, cy, 4.60), (0.55, 0.24, 0.10), M["sodium"])
lamp_pole("parkir_lamp", -4.6, -2.6, 0.8)
lamp_pole("jalan_lamp1", -5.5, -10.1, 0.0)
lamp_pole("jalan_lamp2", 5.5, -10.1, 0.0)
def tree(name, cx, cy, s=1.0):
    cyl(name + "_trunk", (cx, cy, 0.9 * s), 0.09 * s, 1.8 * s, M["trunk"], verts=8)
    sphere(name + "_canopy", (cx, cy, 2.5 * s), (1.05 * s, 1.05 * s, 0.95 * s), M["tree"])
    sphere(name + "_canopy2", (cx + 0.55 * s, cy + 0.3 * s, 2.0 * s),
           (0.7 * s, 0.7 * s, 0.62 * s), M["tree"])
for i, (tx, ty, ts) in enumerate(((-6.2, -1.2, 1.15), (6.4, -1.4, 1.3),
                                  (-7.5, -11.2, 1.25), (7.6, -11.0, 1.1),
                                  (-6.8, 4.5, 1.35), (6.9, 5.5, 1.2))):
    tree(f"tree_{i}", tx, ty, ts)
def house(name, cx, w, mat, win_on):
    box(name + "_body", (cx, -13.1, 1.55), (w, 1.6, 3.1), mat)
    box(name + "_roof", (cx, -13.1, 3.45), (w + 0.7, 2.2, 0.16), M["roof_h"],
        rot=(math.radians(24), 0, 0))
    box(name + "_roof2", (cx, -13.1, 3.45), (w + 0.7, 2.2, 0.16), M["roof_h"],
        rot=(math.radians(-24), 0, 0))
    box(name + "_door", (cx - w * 0.28, -12.27, 1.02), (0.85, 0.06, 2.04), M["wood"])
    for i, wx in enumerate((cx + w * 0.22, cx - w * 0.02)):
        box(f"{name}_win{i}", (wx, -12.27, 1.75), (0.85, 0.06, 1.0),
            M["lamp_on"] if i in win_on else M["glass"])
        box(f"{name}_winbar{i}", (wx, -12.24, 1.75), (0.05, 0.04, 1.0), M["wood"])
    for i in range(int(w / 0.55) + 1):  # pagar depan rumah
        box(f"{name}_fence{i}", (cx - w / 2 + i * 0.55, -11.55, 0.55),
            (0.07, 0.07, 1.1), M["steel_d"])
    box(name + "_fence_rail", (cx, -11.55, 0.95), (w, 0.05, 0.07), M["steel_d"])
house("rumah1", -4.6, 4.6, M["house1"], (0,))
house("rumah2", 0.2, 4.4, M["house2"], ())
house("rumah3", 4.9, 4.6, M["house3"], (1,))
# anjing di belakang pagar rumah seberang (kepala dianimasikan lolong)
dog = empty("anjing_g", (-2.35, -11.70, 0)); dog.scale = (1.45, 1.45, 1.45)  # anjing dominan v5
dog.rotation_euler = (0, 0, math.pi - 0.92)  # v5 profil 3/4: sumbu badan tegak lurus kamera S20/21, kepala NW terbaca
dog_body = sphere("anjing_body", (0, 0, 0.52), (0.20, 0.42, 0.22), M["dog"], parent=dog)
# v6 kaki BERSENDI dua segmen (QC v5 tongkat lurus): depan lutut ke
# depan, belakang hock ke belakang, paw rata; pivot pinggul per kaki
# buat geser berat/step kecil gelisah saat melolong.
dog_legs = []
for _li, (dx, dy, front) in enumerate(((-0.13, -0.28, True), (0.13, -0.28, True),
                                       (-0.13, 0.28, False), (0.13, 0.28, False))):
    _lg = empty(f"anjing_leg_g{_li}", (dx, dy, 0.46)); _lg.parent = dog
    if front:  # v7: tekuk lutut JELAS (QC v6 kaki tongkat)
        tube(f"anjing_legU{_li}", (0, 0, 0), (0, -0.085, -0.21), 0.055, M["dog"], parent=_lg)
        tube(f"anjing_legL{_li}", (0, -0.085, -0.21), (0, -0.015, -0.42), 0.038, M["dog"], parent=_lg)
        sphere(f"anjing_paw{_li}", (0, -0.045, -0.435), (0.062, 0.10, 0.042), M["dog"], parent=_lg)
    else:  # hock belakang menonjol ke belakang
        tube(f"anjing_legU{_li}", (0, 0, 0), (0, 0.145, -0.19), 0.062, M["dog"], parent=_lg)
        tube(f"anjing_legL{_li}", (0, 0.145, -0.19), (0, -0.01, -0.42), 0.038, M["dog"], parent=_lg)
        sphere(f"anjing_paw{_li}", (0, -0.04, -0.435), (0.062, 0.10, 0.042), M["dog"], parent=_lg)
    dog_legs.append(_lg)
# ekor dibuat sesudah pivot dog_tail (lihat bawah)
# v8: dada putih MENONJOL keluar badan (v7 dada di dalam ellipsoid badan = napas tak terlihat)
dog_chest = sphere("anjing_chest", (0, -0.315, 0.54), (0.105, 0.095, 0.125), M["white"], parent=dog)
cyl("anjing_collar", (0, -0.36, 0.68), 0.135, 0.05, M["red"], rot=(math.radians(72), 0, 0), verts=14, parent=dog)
dog_head = empty("anjing_kepala_g", (0, -0.42, 0.72)); dog_head.parent = dog
sphere("anjing_head", (0, -0.10, 0.08), (0.15, 0.19, 0.15), M["dog"], parent=dog_head)
box("anjing_snout", (0, -0.30, 0.02), (0.13, 0.20, 0.11), M["dog"], bevel=0.03,
    parent=dog_head)
dog_ears = []
for dx in (-0.10, 0.10):
    _eg = empty(f"anjing_ear_g{dx}", (dx, -0.01, 0.20)); _eg.parent = dog_head
    cone(f"anjing_ear{dx}", (0, 0.01, 0.07), 0.062, 0.012, 0.19, M["dog"],
         rot=(math.radians(18), 0, math.radians(14 if dx < 0 else -14)), parent=_eg)
    dog_ears.append(_eg)
# v4: wajah anjing terbaca (mata/hidung/mulut/rahang), dada tidak telur,
# kaki ber-paw, ekor pivot wag — bukan patung kayu
for dx in (-0.065, 0.065):
    sphere(f"anjing_eye{dx}", (dx, -0.240, 0.13), (0.030, 0.020, 0.036), M["dark"], parent=dog_head)
sphere("anjing_nose", (0, -0.420, 0.045), (0.055, 0.036, 0.042), M["dark"], parent=dog_head)
dog_jaw = empty("anjing_jaw_g", (0, -0.20, -0.045)); dog_jaw.parent = dog_head
# v8 QC v7: rahang bawah BUKAN lempeng kotak 0,24 — ellipsoid kecil
# membulat menyatu di bawah moncong, ujung depan di belakang hidung;
# rongga mulut gelap di kepala (mulut membuka terbaca gelap, bukan
# lubang tembus); lidah mungil membulat recessed di atas rahang.
sphere("anjing_mouth", (0, -0.265, -0.028), (0.046, 0.095, 0.032), M["dark"], parent=dog_head)
sphere("anjing_jaw", (0, -0.085, -0.022), (0.056, 0.098, 0.036), M["dog"], parent=dog_jaw)
sphere("anjing_tongue", (0, -0.105, 0.008), (0.027, 0.052, 0.011), M["tongue"], parent=dog_jaw)
dog_tail = empty("anjing_tail_g", (0, 0.40, 0.62)); dog_tail.parent = dog
tube("anjing_tail", (0, 0, 0), (0.05, 0.30, 0.30), 0.034, M["dog"], parent=dog_tail)
sphere("anjing_tail_tip", (0.05, 0.30, 0.30), (0.045, 0.045, 0.045), M["white"], parent=dog_tail)
dog_body_parts = [o for o in bpy.data.objects if o.name.startswith("anjing_")]
DOG_LEG_BASE = [tuple(_lg.location) for _lg in dog_legs]
sphere("moon", (-11, -24, 10.5), (1.15, 0.35, 1.15), M["moon"])
for i in range(26):
    sx = -15 + (i * 37 % 31); sy = -27 + (i * 53 % 42); sz = 8 + (i * 29 % 50) / 10
    sphere(f"star_{i}", (sx, sy, sz), (0.055, 0.055, 0.055), M["moon"])
# papan kredit baris2 + penutup baris33 (grup prop credit/question)
standing_sign("credit", "PEKERJA MALAM\nminimarket 24 jam", (1.95, -1.30, 0),
              (-0.22, -1, 0), w=1.85, h=0.88, size=0.165, z=1.72)
standing_sign("question", "JAGA MALAM?\ncerita di komentar", (0.95, -1.30, 0),
              (-0.22, -1, 0), w=1.85, h=0.88, size=0.142, z=1.72)
# ponsel raka (prop grup ponsel; layar foto grup foto_fig baris26)
phone = box("ponsel_body", (0, 0, 0), (0.125, 0.032, 0.240), M["dark"], bevel=0.010)
box("ponsel_screen", (0, -0.018, 0), (0.110, 0.006, 0.220), M["screen_w"], parent=phone)
sphere("ponsel_cam", (-0.038, 0.018, 0.088), (0.017, 0.007, 0.017), M["screen"], parent=phone)
sphere("foto_fig_head", (0, -0.023, 0.040), (0.022, 0.006, 0.027), M["silhouette"],
       parent=phone)
box("foto_fig_body", (0, -0.023, -0.040), (0.058, 0.006, 0.100), M["silhouette"],
    parent=phone)

# --------------------------------------------------------------- lights
LIGHTS = {}
def L(name, typ, loc, color, energy, target=None, **kw):
    LIGHTS[name] = add_light(name, typ, loc, color, energy, target, **kw)
L("fluor_front", 'POINT', (0, 1.3, 2.85), (0.95, 0.98, 1.0), 30, shadow_soft_size=0.5)
L("fluor_mid", 'POINT', (0, 3.6, 2.85), (0.95, 0.98, 1.0), 30, shadow_soft_size=0.5)
L("fluor_back", 'POINT', (0, 6.0, 2.85), (0.95, 0.98, 1.0), 26, shadow_soft_size=0.5)
L("kasir_warm", 'POINT', (-2.8, 1.3, 2.1), (1.0, 0.80, 0.52), 10, shadow_soft_size=0.35)
L("chiller", 'POINT', (0.6, 5.9, 1.6), (0.55, 0.85, 1.0), 9, shadow_soft_size=0.35)
L("sign_front", 'POINT', (0, -1.6, 2.7), (1.0, 0.74, 0.28), 55, shadow_soft_size=0.5)
L("canopy", 'POINT', (0, -0.9, 2.15), (1.0, 0.82, 0.50), 26, shadow_soft_size=0.5)
L("parkir", 'POINT', (-3.8, -2.6, 4.3), (1.0, 0.66, 0.30), 85, shadow_soft_size=0.5)
L("jalan_lamp", 'POINT', (0, -9.6, 4.3), (1.0, 0.66, 0.30), 70, shadow_soft_size=0.5)
L("moonlight", 'SUN', (-8, -14, 14), (0.55, 0.68, 1.0), 0.55, target=(0, 0, 0))
L("fill", 'POINT', (0, -2.2, 2.8), (0.78, 0.84, 1.0), 10, shadow_soft_size=0.6)
L("rim_roti", 'POINT', (3.55, 3.35, 2.35), (0.55, 0.72, 1.0), 7, shadow_soft_size=0.3)
L("wc_light", 'POINT', (3.07, 7.85, 2.32), (1.0, 0.88, 0.66), 16, shadow_soft_size=0.3)
L("dog_light", 'POINT', (-2.35, -10.55, 2.6), (1.0, 0.78, 0.50), 42, shadow_soft_size=0.5)
# varian: lampu depan (sign_front+canopy) NYALA s.d. baris8, MATI
# baris9+ sesuai peraturan; interior fluorescent selalu terbaca,
# hening meredup sedikit (tokoh tetap terbaca), puncak rim naik.
VARIANTS = {
 "sore":     dict(fluor_front=26, fluor_mid=26, fluor_back=22, kasir_warm=10, chiller=8, sign_front=38, canopy=20, parkir=55, jalan_lamp=48, moonlight=0.42, fill=20, rim_roti=4, wc_light=13, dog_light=14),
 "ramai":    dict(fluor_front=31, fluor_mid=31, fluor_back=26, kasir_warm=11, chiller=9, sign_front=54, canopy=28, parkir=102, jalan_lamp=85, moonlight=0.62, fill=18, rim_roti=4, wc_light=13, dog_light=18),
 "malam":    dict(fluor_front=29, fluor_mid=29, fluor_back=24, kasir_warm=10, chiller=9, sign_front=50, canopy=26, parkir=102, jalan_lamp=85, moonlight=0.62, fill=18, rim_roti=5, wc_light=13, dog_light=18),
 "jam1":     dict(fluor_front=29, fluor_mid=29, fluor_back=24, kasir_warm=10, chiller=9, sign_front=0, canopy=0, parkir=120, jalan_lamp=102, moonlight=0.74, fill=23, rim_roti=6, wc_light=15, dog_light=22),
 "interior": dict(fluor_front=30, fluor_mid=30, fluor_back=25, kasir_warm=11, chiller=9, sign_front=0, canopy=0, parkir=88, jalan_lamp=78, moonlight=0.58, fill=17, rim_roti=8, wc_light=15, dog_light=18),
 "ledakan":  dict(fluor_front=33, fluor_mid=32, fluor_back=26, kasir_warm=13, chiller=10, sign_front=0, canopy=0, parkir=112, jalan_lamp=95, moonlight=0.66, fill=19, rim_roti=9, wc_light=15, dog_light=20),
 "luar":     dict(fluor_front=27, fluor_mid=27, fluor_back=23, kasir_warm=9, chiller=8, sign_front=0, canopy=0, parkir=126, jalan_lamp=108, moonlight=0.74, fill=24, rim_roti=5, wc_light=15, dog_light=34),
 "hening":   dict(fluor_front=24, fluor_mid=23, fluor_back=19, kasir_warm=8, chiller=7, sign_front=0, canopy=0, parkir=74, jalan_lamp=68, moonlight=0.58, fill=14, rim_roti=13, wc_light=15, dog_light=18),
 "puncak":   dict(fluor_front=29, fluor_mid=28, fluor_back=23, kasir_warm=9, chiller=9, sign_front=0, canopy=0, parkir=82, jalan_lamp=72, moonlight=0.58, fill=15, rim_roti=22, wc_light=15, dog_light=18),
}

# --------------------------------------------------------------- characters
# Identitas terbaca sekilas, tidak kloning: raka seragam merah +
# topi merah + nametag (cast-joko), teman seragam kuning + lanyard
# idcard (cast-bima), tamu1 perempuan hijab magenta kontras + rok
# ungu (cast-dewi, hijab/rok DIPERTAHANKAN), tamu2 kemeja hijau
# (cast-karso sash coklat), tamu3 kaos biru (cast-harso), tamu4
# hoodie oranye + topi (cast-turisa), tamu5 perempuan rambut
# panjang blus teal + rok (cast-turisb), bayangan siluet hitam
# tinggi (cast-wiryo skala 1,08, alive 0,04 diam disengaja).
CHARDEF = {
 "raka": ("cast-joko.glb", {"skin": (0.82, 0.58, 0.42), "shirt": (0.80, 0.08, 0.07),
         "pants": (0.13, 0.16, 0.30), "hair": (0.05, 0.04, 0.03),
         "shoe": (0.10, 0.09, 0.08), "cap": (0.80, 0.08, 0.07),
         "nametag": (0.98, 0.80, 0.10), "patch": (0.98, 0.72, 0.06)}, 1.00),
 "teman": ("cast-bima.glb", {"skin": (0.76, 0.52, 0.37), "shirt": (0.98, 0.72, 0.06),
         "pants": (0.16, 0.16, 0.20), "hair": (0.05, 0.04, 0.03),
         "shoe": (0.12, 0.10, 0.09), "lanyard": (0.80, 0.08, 0.07),
         "idcard": (0.95, 0.93, 0.87)}, 0.98),
 "tamu1": ("cast-dewi.glb", {"skin": (0.84, 0.62, 0.46), "shirt": (0.95, 0.90, 0.80),
         "pants": (0.30, 0.14, 0.42), "hair": (0.05, 0.04, 0.03),
         "shoe": (0.55, 0.10, 0.35), "hijab": (0.78, 0.12, 0.48),
         "skirt": (0.30, 0.14, 0.42)}, 0.96),
 "tamu2": ("cast-karso.glb", {"skin": (0.72, 0.50, 0.36), "shirt": (0.12, 0.52, 0.28),
         "pants": (0.20, 0.16, 0.12), "hair": (0.05, 0.04, 0.03),
         "shoe": (0.10, 0.09, 0.08), "sash": (0.45, 0.28, 0.14)}, 1.01),
 "tamu3": ("cast-harso.glb", {"skin": (0.78, 0.54, 0.39), "shirt": (0.14, 0.34, 0.78),
         "pants": (0.12, 0.12, 0.14), "hair": (0.04, 0.03, 0.03),
         "shoe": (0.90, 0.88, 0.84), "keymetal": (0.40, 0.42, 0.45)}, 0.99),
 "tamu4": ("cast-turisa.glb", {"skin": (0.80, 0.56, 0.40), "shirt": (0.94, 0.46, 0.08),
         "pants": (0.18, 0.22, 0.34), "hair": (0.05, 0.04, 0.03),
         "shoe": (0.10, 0.09, 0.08), "cap": (0.14, 0.20, 0.42)}, 1.02),
 "tamu5": ("cast-turisb.glb", {"skin": (0.85, 0.63, 0.47), "shirt": (0.08, 0.58, 0.60),
         "pants": (0.16, 0.18, 0.30), "hair": (0.10, 0.05, 0.03),
         "shoe": (0.85, 0.30, 0.30), "skirt": (0.16, 0.20, 0.42)}, 0.95),
 "bayangan": ("cast-wiryo.glb", {"skin": (0.13, 0.14, 0.20), "shirt": (0.07, 0.08, 0.13),
         "pants": (0.05, 0.06, 0.10), "hair": (0.03, 0.03, 0.05),
         "shoe": (0.03, 0.03, 0.04), "keymetal": (0.04, 0.04, 0.06)}, 1.08),
}
RADIUS = {n: 0.28 for n in CHARDEF}
CH = {}
KEEP_FEMALE = {"tamu1", "tamu5"}  # hijab/rok dipertahankan terbaca
def import_char(name):
    glb, colors, scale = CHARDEF[name]
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(GLBDIR, glb))
    new = [o for o in bpy.data.objects if o not in before]
    rig = body = None
    for o in new:
        if o.name.startswith("Icosphere"):
            bpy.data.objects.remove(o, do_unlink=True)
        elif o.type == 'ARMATURE': rig = o
        elif o.type == 'MESH': body = o
    rig.name = "rig_" + name; body.name = "body_" + name
    for i, m in enumerate(list(body.data.materials)):
        if m is None: continue
        nm = m.copy(); nm.name = f"{name}_{m.name}"
        body.data.materials[i] = nm
        base = m.name.split(".")[0]
        if nm.use_nodes:
            b = nm.node_tree.nodes["Principled BSDF"]
            if base in colors:
                b.inputs["Base Color"].default_value = (*colors[base], 1)
            b.inputs["Roughness"].default_value = 0.5 if base == "skin" else 0.85
            if base == "skin":
                b.inputs["Subsurface Weight"].default_value = 0.30
                b.inputs["Subsurface Radius"].default_value = (0.42, 0.16, 0.08)
            if base in ("white", "iris"):
                b.inputs["Roughness"].default_value = 0.1
            if base in ("skirt", "hijab") and name not in KEEP_FEMALE:
                b.inputs["Alpha"].default_value = 0.0
                try: nm.surface_render_method = 'DITHERED'
                except Exception: pass
    rig.scale = (scale, scale, scale)
    rig.rotation_mode = 'XYZ'
    ft = {s: empty(f"ft_{name}_{s}", (0.1 if s == "L" else -0.1, 0, 0.08)) for s in "LR"}
    pole = {s: empty(f"pole_{name}_{s}", (0.1 if s == "L" else -0.1, -0.5, 0.45)) for s in "LR"}
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='POSE')
    for s in "LR":
        pb = rig.pose.bones[f"shin_{s}"]
        con = pb.constraints.new('IK')
        con.target = ft[s]; con.pole_target = pole[s]
        con.pole_angle = math.radians(-90); con.chain_count = 2; con.use_stretch = False
    for pb in rig.pose.bones: pb.rotation_mode = 'XYZ'
    bpy.ops.object.mode_set(mode='OBJECT')
    # LEG-FOLLOWING SKIRT (rok mengikuti kaki, bukan kerucut kaku)
    _mats = [m.name.split(".")[0] if m else "" for m in body.data.materials]
    _skirt = set()
    for _p in body.data.polygons:
        if _mats[_p.material_index].endswith(("skirt", "dress")):
            _skirt.update(_p.vertices)
    _vg = {g.name: g for g in body.vertex_groups}
    for _vi in _skirt:
        _v = body.data.vertices[_vi]
        _x, _y, _z = _v.co.x, _v.co.y, _v.co.z
        _t = max(0.0, min(1.0, (1.00 - _z) / 0.53))
        _leg = 0.92 * smooth(0.05, 0.85, _t)
        if _y > 0.03:
            _leg *= 1.0 - 0.55 * smooth(0.03, 0.16, _y)
        _shin = 0.55 * smooth(0.55, 1.0, _t)
        _sL = 0.5 + 0.5 * math.tanh(_x / 0.045)
        _w = {"hips": 1.0 - _leg,
              "thigh_L": _leg * (1 - _shin) * _sL, "thigh_R": _leg * (1 - _shin) * (1 - _sL),
              "shin_L": _leg * _shin * _sL, "shin_R": _leg * _shin * (1 - _sL)}
        for _g in list(_v.groups):
            _vg[body.vertex_groups[_g.group].name].remove([_vi])
        for _gn, _gw in _w.items():
            if _gw > 0.001:
                _vg[_gn].add([_vi], _gw, 'REPLACE')
        _v.co.x = _x * (1.0 + 0.06 * _t)
        _v.co.y = _y * (1.0 + 0.06 * _t)
        if _z < 0.70:
            _v.co.z = 0.70 - (0.70 - _z) * 0.55
    kb = body.data.shape_keys.key_blocks
    if "neutral" in kb: kb["neutral"].value = 1.0
    _blob_mat = pmat(f"blob_{name}", (0.10, 0.08, 0.06), 1.0, alpha=0.38)
    blobs = {}
    for _s in "LR":
        blobs[_s] = sphere(f"blob_{name}_{_s}", (0, 0, 0.012), (0.17, 0.23, 0.012), _blob_mat)
    CH[name] = dict(rig=rig, body=body, ft=ft, pole=pole, scale=scale,
                    mr=MC.MocapRig(rig), blobs=blobs,
                    pb={n: rig.pose.bones[n] for n in
                        ["hips", "spine", "chest", "neck", "head", "upper_arm_L", "upper_arm_R",
                         "forearm_L", "forearm_R", "hand_L", "hand_R", "foot_L", "foot_R"]},
                    kb=kb, props=[])
    return CH[name]

for _n in CHARDEF: import_char(_n)

cam_data = bpy.data.cameras.new("cam"); cam_data.clip_end = 95
cam_data.dof.use_dof = True; cam_data.dof.aperture_fstop = 6.0
cam = bpy.data.objects.new("cam", cam_data); scene.collection.objects.link(cam)
scene.camera = cam
focus_e = empty("focus", (0, 0, 1.2)); cam_data.dof.focus_object = focus_e
# --------------------------------------------------------------- pose system
CYCLE = 0.92; SWEEP = CYCLE * 0.58; REACH = SWEEP / 2
def gait(ph):
    fr = ph % 1.0
    if fr < 0.58:
        s = fr / 0.58; rel = -REACH + SWEEP * s
        if s < 0.25:
            u = smoother(s / 0.25); z = lerp(0.090, 0.082, u); pitch = lerp(-0.30, 0.0, u)
        elif s < 0.7: z, pitch = 0.082, 0.03
        else:
            u = smoother((s - 0.7) / 0.3); z = lerp(0.082, 0.116, u); pitch = lerp(0.03, 0.60, u)
    else:
        w = (fr - 0.58) / 0.42; rel = REACH - SWEEP * smoother(w)
        zc = 0.085 + 0.075 * math.sin(math.pi * (w ** 0.9))
        z = lerp(0.116, zc, smooth(0.0, 0.15, w))
        if w < 0.3: pitch = lerp(0.60, 0.15, smoother(w / 0.3))
        elif w < 0.75: pitch = lerp(0.15, -0.05, smoother((w - 0.3) / 0.45))
        else: pitch = lerp(-0.05, -0.30, smoother((w - 0.75) / 0.25))
    return rel, z, pitch

POSE_DEF = dict(hy=0.0, hp=0.05, cy=0.0, cp=0.0, uaLx=0.0, uaLz=-0.06, fbL=0.16,
                uaRx=0.0, uaRz=0.06, fbR=0.16, scared=0.0, speaking=0.0, dz=0.0,
                hips_fwd=0.0, footZ=0.080, poleZ=0.45,
                footL=(0.10, 0.08), footR=(-0.10, -0.06), blink=0.0,
                foot_pitch=0.0)
def P(**kw):
    d = dict(POSE_DEF); d.update(kw)
    assert abs(d["hy"]) <= 0.70, "head yaw >40deg banned"
    d["_set"] = set(kw); return d
def Pv(pose, **over):
    d = {k: pose[k] for k in POSE_DEF}; d.update(over); out = P(**d)
    # _set WAJIB warisan pose asal + override saja (audit 15 Des malam):
    # P(**semua) menandai 19/19 saluran -> ayun lengan jalan mati total.
    out["_set"] = set(pose.get("_set", set())) | set(over); return out
def C(name, keys, walk=False, phase0=0.0, alive=1.0, beats=(), run=False,
      track="walk", cycle=None, linear_pos=False, plant=None):
    return dict(name=name, keys=keys, walk=walk, phase0=phase0, alive=alive,
                beats=beats, run=run, track=track, cycle=cycle,
                linear_pos=linear_pos, plant=plant)
def K(frac, pos, yaw, pose, tilt=0.0):
    z = pos[2] if len(pos) > 2 else 0.0
    return (frac, (pos[0], pos[1], z), yaw, tilt, pose)

# --------------------------------------------------------------- poses
# Duduk lantai BERSILA (ep07 v6/ep10): kaki menyilang DI DEPAN
# badan, pinggul kontak lantai, torso tegak cp<=0,10, kepala di
# atas bahu. Duduk kursi plastik dz-0,44 pinggul kontak seat
# z0,45 kaki napak lantai. Jongkok: dz-0,52 kaki rata lebar,
# lutut menekuk pole depan, torso condong cp0,34 kepala di atas.
SF = dict(dz=-0.86, hips_fwd=0.02, footZ=0.055, poleZ=0.10,
          footL=(-0.26, -0.34), footR=(0.26, -0.38), foot_pitch=0.9)
SIT_SILA = P(cp=0.05, hp=0.08, uaLx=-0.42, fbL=0.55, uaRx=-0.42, fbR=0.55, **SF)
# grip ponsel QC19: tangan masuk ke tengah menggenggam sisi ponsel
SIT_PHONE = P(cp=0.10, hp=0.24, hy=0.06, uaLx=-0.55, uaLz=0.62, fbL=1.05,
              uaRx=-0.60, uaRz=-0.55, fbR=1.00, scared=0.08, **SF)
# kaget ledakan: tangan kiri TETAP menggenggam ponsel, kanan flail
SIT_KAGET = P(cp=0.02, hp=-0.06, hy=-0.35, uaLx=-0.55, uaLz=0.55, fbL=1.12,
              uaRx=-1.55, uaRz=0.65, fbR=0.35, scared=0.95, **SF)
SIT_FREEZE = P(cp=0.08, hp=0.04, hy=0.30, uaLx=-0.48, uaLz=0.55, fbL=1.28,
               uaRx=-0.52, uaRz=-0.45, fbR=1.18, scared=0.95, **SF)
SB = dict(dz=-0.44, hips_fwd=0.02, footZ=0.08, poleZ=0.42,
          footL=(0.15, -0.42), footR=(-0.15, -0.38))
SIT_CHAIR = P(cp=0.07, hp=0.15, uaLx=-0.38, uaLz=0.10, fbL=0.82, uaRx=-0.52, uaRz=-0.14, fbR=1.04, **SB)
SIT_CHAIR_PHONE = P(cp=0.14, hp=0.34, uaLx=-0.46, uaLz=0.22, fbL=1.32, uaRx=-0.58, uaRz=-0.18,
                    fbR=1.14, **SB)
SIT_CHAIR_LAPTOP = P(cp=0.17, hp=0.29, uaLx=-0.56, uaLz=0.16, fbL=0.86, uaRx=-0.68, uaRz=-0.12,
                     fbR=0.68, **SB)
SIT_CHAIR_TALK = P(cp=0.03, hp=0.02, hy=-0.35, uaLx=-0.70, fbL=0.60,
                   uaRx=-0.50, fbR=0.95, speaking=0.7, **SB)
JONGKOK = P(cp=0.34, hp=0.12, uaLx=-0.68, uaLz=0.18, fbL=1.44, uaRx=-0.82, uaRz=-0.10, fbR=1.22,
            scared=0.80, dz=-0.52, hips_fwd=-0.06, footZ=0.055, poleZ=0.30,
            footL=(0.24, -0.10), footR=(-0.24, -0.04))
IDLE = P()
GESTURE = P(uaLx=-0.65, fbL=0.7, uaRx=-0.45, fbR=1.0, speaking=0.7, cp=0.08)
SPEAK_CAM = P(cp=0.03, hp=0.02, uaLx=-0.38, uaLz=-0.10, fbL=0.55, uaRx=-0.95, uaRz=0.30,
              fbR=0.45, speaking=0.85)
WALK_POSE = P(cp=0.07, hp=0.08)
RUN_POSE = P(cp=0.30, hp=0.02, scared=0.85)  # condong lari terbaca QC19
FREEZE = P(cp=0.11, hp=-0.03, uaLx=-0.36, uaLz=0.14, fbL=0.96, uaRx=-0.50, uaRz=-0.08, fbR=0.74,
           scared=0.95, footL=(0.13, 0.10), footR=(-0.13, -0.08))
# freeze lengan TURUN (QC19: tangan raka menempel sosok di proyeksi S28-29)
FREEZE_DOWN = P(cp=0.12, hp=0.02, uaLx=-0.14, uaLz=-0.16, fbL=0.34,
                uaRx=-0.14, uaRz=0.16, fbR=0.34, scared=0.95,
                footL=(0.13, 0.10), footR=(-0.13, -0.08))
TAKUT_DOWN = P(cp=0.16, hp=0.08, uaLx=-0.48, uaLz=-0.30, fbL=0.95,
               uaRx=-0.58, uaRz=0.24, fbR=0.80, scared=0.95, speaking=0.5,
               footL=(0.14, 0.10), footR=(-0.14, -0.08))
TAKUT = P(cp=0.13, hp=0.07, hy=0.30, uaLx=-0.52, uaLz=0.20, fbL=1.36, uaRx=-0.70, uaRz=-0.12, fbR=1.12,
          scared=0.95, speaking=0.5)
HERAN = P(cp=0.05, hp=0.10, uaLx=-1.05, uaLz=-0.48, fbL=0.55,
          uaRx=-0.95, uaRz=0.48, fbR=0.65, scared=0.65,
          footL=(0.15, 0.10), footR=(-0.15, -0.08))
SHRUG = P(cp=0.04, hp=0.06, uaLx=-0.55, uaLz=-0.55, fbL=1.15,
          uaRx=-0.65, uaRz=0.60, fbR=1.02, speaking=0.8)
TALK = P(cp=0.05, hp=0.08, hy=-0.35, uaLx=-0.70, fbL=0.60, uaRx=-0.50, fbR=0.95,
         speaking=0.7)
POINT = P(cp=0.06, hp=-0.02, uaRx=-1.35, uaRz=0.15, fbR=0.08,
          uaLx=-0.25, fbL=0.50, speaking=0.6)
REACH_UP = P(cp=0.02, hp=-0.14, uaRx=-2.30, uaRz=0.20, fbR=0.15,
             uaLx=-0.20, fbL=0.40)
PHONE_STAND = P(cp=0.13, hp=0.32, uaLx=-0.48, uaLz=0.24, fbL=1.28, uaRx=-0.62, uaRz=-0.18, fbR=1.04)
# v6 QC v5 S26 PARAH (ponsel jauh di rak, lengan lurus paralel):
# lengan atas nyaris turun (ua -0,30/-0,38), siku menekuk dalam
# (fb 1,80/1,62) -> tangan di depan dada z~1,3 jarak ~0,3m dari
# badan, kepala menunduk ke layar hp0,32. Ponsel keyframe dari
# posisi tangan dunia terukur (loop ponsel ln26).
PHOTO_HOLD = P(cp=0.10, hp=0.24, hy=0.05, uaLx=-0.32, uaLz=0.60, fbL=1.72,
               uaRx=-0.40, uaRz=-0.52, fbR=1.55, scared=0.55)
# v6 jongkok DALAM di bawah meja komputer: dz-0,62, torso condong,
# kaki lebar rata, tangan memeluk lutut/dada, kepala menunduk.
JONGKOK_DEEP = P(cp=0.62, hp=0.50, uaLx=-0.88, uaLz=0.34, fbL=0.62,
                 uaRx=-0.96, uaRz=-0.26, fbR=0.52, scared=0.90, dz=-0.72,
                 hips_fwd=-0.14, footZ=0.055, poleZ=0.24,
                 footL=(0.30, -0.14), footR=(-0.30, -0.08))
# v9 QC v8 S30: JONGKOK_DEEP dz-0,72 pelvis nempel lantai + kaki
# lebar +-0,30 di depan = DUDUK mengangkang V. Jongkok sungguhan:
# dz-0,50 pelvis DI ATAS tumit (z~0,40, tak menempel lantai),
# kaki +-0,23 nyaris di bawah pelvis telapak rata, poleZ0,44 lutut
# tekuk NAIK ke depan, torso condong cp0,48, tangan ke lutut/betis
# (bukan menyentuh lantai di antara kaki).
JONGKOK2 = P(cp=0.48, hp=0.16, uaLx=-0.66, uaLz=0.30, fbL=0.34,
             uaRx=-0.74, uaRz=-0.22, fbR=0.28, scared=0.90, dz=-0.50,
             hips_fwd=-0.12, footZ=0.055, poleZ=0.44,
             footL=(0.23, -0.03), footR=(-0.23, 0.01))
# v10 QC v9 S30: kepala terpotong daun meja setinggi mata. Jongkok
# lebih dalam dz-0,64 + torso condong cp0,64 + kepala menunduk masuk
# hp0,52 (kepala UTUH di bawah daun z0,945; iterasi strip v10a
# dz-0,60/yaw72 topi naik lagi di atas daun f4100-4164 saat pivot
# menghadap kamera), pelvis tetap DI ATAS tumit (bukan nempel
# lantai dz-0,72 v8), kaki +-0,27 telapak rata DI DEPAN pelvis
# (foot y-0,20/-0,15, hips_fwd-0,16) supaya kedua telapak terlihat
# menapak tak tertutup betis, lutut poleZ0,38 tekuk naik.
JONGKOK3 = P(cp=0.26, hp=0.08, uaLx=-0.62, uaLz=0.55, fbL=0.22,
             uaRx=-0.72, uaRz=-0.48, fbR=0.18, scared=0.90, dz=-0.64,
             hips_fwd=-0.16, footZ=0.055, poleZ=0.42,
             footL=(0.25, -0.10), footR=(-0.25, -0.06))
LEMAS = P(cp=0.18, hp=0.14, uaLx=-0.48, uaLz=0.22, fbL=1.42, uaRx=-0.64, uaRz=-0.16, fbR=1.16,
          scared=0.75, footL=(0.14, 0.08), footR=(-0.14, -0.06))
DENGAR = P(cp=0.08, hp=-0.08, hy=0.45, uaLx=-0.30, fbL=0.45,
           uaRx=-0.95, uaRz=0.55, fbR=1.85, scared=0.7)
COVER_EARS = P(cp=0.14, hp=0.10, hy=0.20, uaLx=-0.95, uaLz=-0.55, fbL=1.95,
               uaRx=-1.02, uaRz=0.50, fbR=1.85, scared=0.95)
GUARD = P(cp=0.15, hp=0.04, uaLx=-0.52, uaLz=-0.28, fbL=1.05,
          uaRx=-0.62, uaRz=0.22, fbR=0.88, scared=0.95,
          footL=(0.14, 0.10), footR=(-0.14, -0.08))
# bayangan: berdiri DIAM total disengaja, lengan turun, kepala
# sedikit menunduk, alive 0,04 (sosok diam = beat cerita)
BAYANGAN = P(cp=0.07, hp=0.20, uaLx=-0.06, fbL=0.10, uaRx=-0.06, fbR=0.10,
             footL=(0.11, 0.04), footR=(-0.11, -0.02))

def bayangan_diam(pos=(2.72, 3.35), yaw=-90, alive=0.04):
    return C("bayangan", [K(0, pos, yaw, BAYANGAN),
                          K(1, pos, yaw, BAYANGAN)], alive=alive)
def _dash_pose():
    # v13b: sosok MELUNCUR MUNDUR menghadap raka/kamera (siluet
    # lebar) menembus tembok timur: bidang tembok memotong badan
    # progresif 6-8 frame, lebar siluet utuh, bukan sliver/kepala
    # terlepas (QC v12 + strip v13 f3917-3919 gagal pola lama
    # hadap timur profil tipis). Kaki menjuntai rapat, melayang.
    return Pv(BAYANGAN, cp=0.10, hp=0.06, uaLx=-0.18, uaLz=0.34, fbL=0.30,
              uaRx=-0.14, uaRz=-0.30, fbR=0.36,
              footL=(0.10, 0.06), footR=(-0.10, -0.02))
def bayangan_melesat_tembok():
    _dash = _dash_pose()
    return C("bayangan", [K(0, (2.76, 3.31), -82, Pv(BAYANGAN, hp=0.30, hy=0.25)),
                          K(0.248, (2.76, 3.31), -52, Pv(BAYANGAN, hp=0.24, hy=0.10)),
                          K(0.298, (2.80, 3.28, 0.05), -35, _dash),
                          K(0.355, (3.08, 1.72, 0.05), -55, _dash),
                          K(0.383, (3.42, 1.14, 0.05), -68, _dash),
                          K(0.461, (4.28, 1.02, 0.05), -72, _dash),
                          K(0.504, (4.62, 1.00, 0.05), -72, _dash),
                          K(1, (4.62, 1.00, 0.05), -72, _dash)],
             alive=0.12, linear_pos=True)
def bayangan_hook():
    _dash = _dash_pose()
    return C("bayangan", [K(0, (2.76, 3.31), -82, Pv(BAYANGAN, hp=0.30, hy=0.25)),
                          K(0.088, (2.76, 3.31), -52, Pv(BAYANGAN, hp=0.24, hy=0.10)),
                          K(0.119, (2.80, 3.28, 0.05), -35, _dash),
                          K(0.160, (3.08, 1.72, 0.05), -55, _dash),
                          K(0.180, (3.42, 1.14, 0.05), -68, _dash),
                          K(0.237, (4.28, 1.02, 0.05), -72, _dash),
                          K(0.268, (4.62, 1.00, 0.05), -72, _dash),
                          K(1, (4.62, 1.00, 0.05), -72, _dash)],
             alive=0.12, linear_pos=True)
def tamu_duduk():
    # v6: pengunjung HIDUP (QC v5 S06 patung) — key kepala/tangan
    # berganti tiap ~1 dtk, asimetris, beda fase tiap orang.
    # Posisi + kursi tidak diubah (kursi S06-10 PASS v5).
    return [
        C("tamu1", [K(0, (2.05, -0.52), 0, SIT_CHAIR_PHONE),
                    K(0.22, (2.05, -0.52), -4, Pv(SIT_CHAIR_PHONE, hy=0.34, hp=0.18)),
                    K(0.45, (2.05, -0.52), 3, Pv(SIT_CHAIR_PHONE, hy=-0.30, uaRx=-0.88, fbR=0.62)),
                    K(0.68, (2.05, -0.52), -3, Pv(SIT_CHAIR_PHONE, hy=0.12, hp=0.40, uaLx=-0.58, fbL=1.05)),
                    K(1, (2.05, -0.52), 0, Pv(SIT_CHAIR_PHONE, hy=-0.22, hp=0.26))],
          alive=1.15, track="walk_slow", beats=(0.5,)),
        C("tamu2", [K(0, (3.25, -0.52), 0, SIT_CHAIR_TALK),
                    K(0.20, (3.25, -0.52), 6, Pv(SIT_CHAIR_TALK, hy=0.38, uaLx=-0.95, fbL=0.38, speaking=0.85)),
                    K(0.42, (3.25, -0.52), -4, Pv(SIT_CHAIR, hy=-0.28, uaRx=-0.92, fbR=0.55, cp=0.12)),
                    K(0.65, (3.25, -0.52), 5, Pv(SIT_CHAIR_TALK, hy=0.25, uaLx=-0.55, fbL=1.10, uaRx=-0.80, fbR=0.48, speaking=0.9)),
                    K(0.85, (3.25, -0.52), -3, Pv(SIT_CHAIR, hy=-0.35, hp=0.22, uaLx=-0.42, fbL=0.70)),
                    K(1, (3.25, -0.52), 0, Pv(SIT_CHAIR_TALK, hy=0.30, speaking=0.7))],
          alive=1.2, track="walk", beats=(0.35, 0.7)),
        C("tamu3", [K(0, (1.45, -1.55), 180, SIT_CHAIR),
                    K(0.25, (1.45, -1.55), 172, Pv(SIT_CHAIR_TALK, hy=-0.38, uaLx=-0.90, fbL=0.45, speaking=0.75)),
                    K(0.50, (1.45, -1.55), 186, Pv(SIT_CHAIR, hy=0.30, uaRx=-0.85, fbR=0.60, cp=0.13)),
                    K(0.75, (1.45, -1.55), 174, Pv(SIT_CHAIR_TALK, hy=-0.20, uaLx=-0.60, fbL=1.05, speaking=0.8)),
                    K(1, (1.45, -1.55), 180, Pv(SIT_CHAIR, hy=0.28, hp=0.20))],
          alive=1.15, track="walk_slow", beats=(0.55,)),
    ]

# --------------------------------------------------------------- furniture AABB
# Kasir/meja admin/meja+ kursi teras = kontak kerja/duduk
# disengaja (bukan AABB; pola dashboard ep11). Rak roti TIDAK
# dideklarasikan di shot melesat baris1/29 (sosok menembus
# tembok = beat supernatural cerita, dicatat manifest); di shot
# lain rak roti dideklarasikan dan clearance diuji.
RAK1_A = [-2.0, 2.6, -1.2, 5.4]
RAK2_A = [0.2, 2.6, 1.0, 5.4]
ROTI_A = [3.3, 1.8, 3.92, 4.9]
ALMARI_A = [-3.8, 3.3, -2.2, 3.7]
CHILLER_A = [-0.6, 6.55, 1.8, 6.95]
MOTOR_A = [4.90, -3.60, 6.50, -2.55]
MOBIL_A = [-6.37, -5.24, -2.23, -3.46]  # mobil_tamu hadap -x di (-4,30,-4,35)
TIANG_A = [3.82, -1.63, 3.98, -1.47]
INT_F = (("rak1_snack", RAK1_A), ("rak2_minuman", RAK2_A),
         ("rak_roti", ROTI_A), ("chiller", CHILLER_A))
INT_MELESET_F = (("rak1_snack", RAK1_A), ("rak2_minuman", RAK2_A),
                 ("chiller", CHILLER_A))
ADMIN_F = (("rak1_snack", RAK1_A), ("almari_besi", ALMARI_A),
           ("rak2_minuman", RAK2_A))
EXT_F = (("motor_parkir", MOTOR_A), ("mobil_parkir", MOBIL_A),
         ("tiang_teras", TIANG_A))
EXT_INT_F = (("motor_parkir", MOTOR_A), ("mobil_parkir", MOBIL_A))

SHOTS = []
def S(line, cam, tgt, lens, chars, props=(), furn=INT_F, lights="interior", desc=""):
    SHOTS.append(dict(line=line, frac=(0, 1), cam=cam, tgt=tgt, lens=lens, chars=chars,
                      props=set(props), furn=furn, lights=lights, desc=desc))

# 1 HOOK: bayangan melesat masuk tembok, teman di pintu WC biasa saja
S(1, ((0.10, 0.15, 1.62), (0.55, 0.30, 1.58)), ((2.65, 2.90, 1.00), (2.30, 4.20, 1.00)), 26,
  [C("raka", [K(0, (1.79, 2.39), 57, Pv(FREEZE_DOWN, cp=0.18, hp=0.12, uaLx=-0.34, fbL=1.28, uaRx=-0.30, fbR=1.16)),
              K(0.14, (1.74, 2.34), 66, Pv(GUARD, hy=-0.30, uaLx=-0.72, fbL=1.12, uaRx=-0.60, fbR=0.98)),
              K(0.28, (1.70, 2.30), 84, Pv(GUARD, hy=0.25, uaLx=-0.60, fbL=1.05, uaRx=-0.72, fbR=0.88)),
              K(0.45, (1.68, 2.28), 104, Pv(TAKUT, hy=0.35, uaLx=-0.48, fbL=1.30, uaRx=-0.62, fbR=1.05)),
              K(0.62, (1.68, 2.28), 128, Pv(GUARD, hy=-0.20, uaLx=-0.65, fbL=0.95, uaRx=-0.55, fbR=1.10)),
              K(0.80, (1.68, 2.28), 150, Pv(TAKUT, hy=0.15, speaking=0.5, uaLx=-0.52, fbL=1.25, uaRx=-0.68, fbR=0.95)),
              K(1, (1.68, 2.28), 158, Pv(GUARD, hy=-0.10, uaLx=-0.58, fbL=1.02, uaRx=-0.50, fbR=1.08))], alive=0.9, beats=(0.5,)),
   bayangan_hook(),
   C("teman", [K(0, (2.62, 6.55), -18, Pv(IDLE, hy=0.25, uaRx=-0.45, fbR=0.80)),
               K(0.40, (2.62, 6.55), -12, Pv(SHRUG, speaking=0.6)),
               K(0.70, (2.62, 6.55), -20, Pv(IDLE, hy=-0.30, uaLx=-0.40, fbL=0.75)),
               K(1, (2.62, 6.55), -15, Pv(SHRUG, speaking=0.5, uaLx=-0.50, fbL=0.95))],
     alive=0.9, track="walk_slow", beats=(0.45,))],
  furn=INT_MELESET_F, lights="puncak",
  desc="HOOK: bayangan MELESAT selatan lalu timur menembus bidang tembok rak roti skala konstan hilang sinkron, raka hidup bereaksi berbalik ke teman, teman hadir di pintu WC")
# 2 kredit framing Profesi Malam di teras
S(2, ((-0.75, -5.9, 1.05), (-0.62, -5.65, 1.10)), ((0.80, -1.30, 1.05), (0.80, -1.30, 1.05)), 27,
  [C("raka", [K(0, (0.15, -1.50), -18, SPEAK_CAM),
              K(0.55, (0.15, -1.50), -14, Pv(SPEAK_CAM, uaRx=-0.70, fbR=0.85)),
              K(1, (0.15, -1.50), -18, SPEAK_CAM)], beats=(0.3, 0.65))],
  props=("credit",), furn=EXT_F, lights="malam",
  desc="Raka di teras minimarket malam; papan PEKERJA MALAM / minimarket 24 jam")
# 3 perkenalan raka karyawan minimarket 24 jam di kasir
S(3, ((0.25, 0.05, 1.55), (0.15, 0.18, 1.53)), ((-2.15, 1.65, 0.98), (-2.15, 1.65, 0.98)), 26,
  [C("raka", [K(0, (-2.80, 1.52), 118, Pv(SPEAK_CAM, uaLx=-0.35, uaLz=-0.25, fbL=0.30, uaRx=-0.62, uaRz=0.30, fbR=1.25, hy=-0.20)),
              K(0.25, (-2.80, 1.52), 112, Pv(SPEAK_CAM, uaLx=-0.55, uaLz=-0.35, fbL=1.10, uaRx=-0.30, uaRz=0.20, fbR=0.35, hy=0.15)),
              K(0.50, (-2.80, 1.52), 120, Pv(SPEAK_CAM, uaLx=-0.20, uaLz=-0.45, fbL=0.25, uaRx=-0.55, uaRz=0.35, fbR=1.30, hy=-0.30)),
              K(0.75, (-2.80, 1.52), 114, Pv(SPEAK_CAM, uaLx=-0.55, uaLz=0.25, fbL=1.35, uaRx=-0.25, uaRz=0.15, fbR=0.35, hy=0.25)),
              K(1, (-2.80, 1.52), 117, Pv(SPEAK_CAM, uaLx=-0.38, uaLz=-0.20, fbL=0.40, uaRx=-0.58, uaRz=0.28, fbR=1.15, hy=-0.10))],
     alive=1.2, beats=(0.3, 0.65)),
   C("teman", [K(0, (-1.65, 2.02), 105, Pv(IDLE, hy=-0.30, uaLx=-0.48, uaLz=-0.20, fbL=1.05, uaRx=-0.40, uaRz=0.15, fbR=0.85)),
               K(0.5, (-1.65, 2.02), 100, Pv(IDLE, speaking=0.4, uaLx=-0.42, fbL=1.15, uaRx=-0.35, uaRz=0.30, fbR=0.85, hy=0.25)),
               K(1, (-1.65, 2.02), 103, Pv(IDLE, hy=-0.18, uaLx=-0.52, fbL=1.15, uaRx=-0.38, fbR=0.70))],
     alive=0.95, track="walk_slow", beats=(0.5,))],
  furn=ADMIN_F, lights="sore",
  desc="Raka seragam merah bertopi di belakang kasir memperkenalkan diri, teman kuning HADIR di samping kasir, lengan siku tekuk natural")
# 4 kejadian bulan Oktober: kalender dinding dominan
S(4, ((-1.05, 1.45, 1.52), (-1.12, 1.58, 1.50)), ((-3.25, 2.82, 1.32), (-3.25, 2.82, 1.32)), 30,
  [C("raka", [K(0, (-2.70, 2.72), -78, POINT),
              K(0.55, (-2.70, 2.72), -82, Pv(POINT, hy=-0.35, speaking=0.7)),
              K(1, (-2.70, 2.72), -78, POINT)], beats=(0.4,))],
  furn=ADMIN_F, lights="sore",
  desc="Raka menunjuk kalender dinding OKTOBER di dekat almari besi")
# 5 malam Jumat masuk shift malam
S(5, ((4.35, -6.35, 1.45), (4.20, -6.15, 1.47)), ((-0.15, -1.55, 0.92), (-0.15, -1.55, 0.92)), 26,
  [C("raka", [K(0, (-0.85, -3.55), 168, WALK_POSE),
              K(1, (-0.35, -0.70), 175, Pv(IDLE, hy=0.30))],
     walk=True, phase0=0.0, track="walk"),
   C("teman", [K(0, (0.75, -3.85), 180, WALK_POSE),
               K(1, (0.85, -1.05), 185, Pv(IDLE, hy=-0.30))],
     walk=True, phase0=0.42, track="walk_slow")],
  furn=EXT_F, lights="malam",
  desc="Raka dan teman BERJALAN beriringan masuk shift malam lewat pintu kaca (tidak membatu)")
# 6 awal toko ramai nongkrong wifi
S(6, ((-1.85, -5.15, 1.42), (-1.72, -4.95, 1.44)), ((1.20, -0.90, 0.88), (1.20, -0.90, 0.88)), 25,
  tamu_duduk() + [
   # v6 tamu4 mengetik laptop di pangkuan: tangan bergantian kecil,
   # kepala menunduk ke layar lalu melirik raka.
   C("tamu4", [K(0, (0.75, -0.62), 0, Pv(SIT_CHAIR_LAPTOP, hp=0.34, hy=0.05)),
               K(0.22, (0.75, -0.62), -4, Pv(SIT_CHAIR_LAPTOP, hp=0.36, hy=-0.18, uaLx=-0.64, fbL=0.72, uaRx=-0.58, fbR=0.82)),
               K(0.45, (0.75, -0.62), 3, Pv(SIT_CHAIR_LAPTOP, hp=0.32, hy=0.22, uaLx=-0.50, fbL=0.95, uaRx=-0.74, fbR=0.58)),
               K(0.68, (0.75, -0.62), -6, Pv(SIT_CHAIR_LAPTOP, hp=0.10, hy=-0.42, uaRx=-0.92, fbR=0.50)),
               K(1, (0.75, -0.62), 0, Pv(SIT_CHAIR_LAPTOP, hp=0.35, hy=0.15, uaLx=-0.60, fbL=0.80))],
     alive=1.15, track="walk"),
   C("tamu5", [K(0, (-0.85, -1.20), 24, GESTURE),
               K(0.25, (-0.85, -1.20), 19, Pv(GESTURE, hy=0.35, uaLx=-0.92, fbL=0.42, uaRx=-0.35, fbR=1.10)),
               K(0.50, (-0.85, -1.20), 26, Pv(GESTURE, hy=-0.32, uaLx=-0.40, fbL=1.05, uaRx=-0.88, fbR=0.50)),
               K(0.75, (-0.85, -1.20), 20, Pv(GESTURE, hy=0.18, uaLx=-0.78, fbL=0.65, speaking=0.85)),
               K(1, (-0.85, -1.20), 23, Pv(GESTURE, hy=-0.25, uaRx=-0.70, fbR=0.85))],
     alive=1.2, track="walk_slow", beats=(0.45,)),
   C("raka", [K(0, (0.20, 0.62), -12, Pv(IDLE, hy=0.35, uaRx=-0.55, fbR=0.80)),
              K(0.30, (0.20, 0.62), -18, Pv(GESTURE, hy=-0.28, uaLx=-0.88, fbL=0.45)),
              K(0.60, (0.20, 0.62), -10, Pv(GESTURE, hy=0.22, uaRx=-0.95, fbR=0.52, uaLx=-0.38, fbL=1.00)),
              K(1, (0.20, 0.62), -14, Pv(GESTURE, hy=-0.15))], alive=1.15, beats=(0.5,))],
  props=("laptop",), furn=EXT_F, lights="ramai",
  desc="Teras ramai nongkrong wifi, raka di pintu toko; kamera bebas orb mobil foreground")
# 7 makin malam sepi, pengunjung satu per satu pulang
S(7, ((4.55, -6.55, 1.45), (4.40, -6.35, 1.47)), ((0.35, -1.45, 0.90), (0.35, -1.45, 0.90)), 26,
  tamu_duduk() + [
   C("tamu4", [K(0, (0.30, -1.90), -8, WALK_POSE),
               K(1, (0.05, -6.25), -4, WALK_POSE)],
     walk=True, phase0=0.18, track="walk"),
   C("tamu5", [K(0, (-1.15, -1.85), -6, WALK_POSE),
               K(1, (-1.65, -6.05), -4, WALK_POSE)],
     walk=True, phase0=0.55, track="walk_slow"),
   C("raka", [K(0, (0.20, 0.45), -16, Pv(IDLE, hy=-0.35, scared=0.2)),
              K(1, (0.20, 0.45), -12, Pv(GESTURE, speaking=0.3))], alive=0.85)],
  furn=EXT_INT_F, lights="malam",
  desc="Pengunjung pulang jalan ke parkiran, tiga tamu duduk + raka di pintu HADIR sampai ekor shot")
# 8 jam satu pagi, tinggal tiga orang duduk di depan (jam 01:00)
S(8, ((-1.15, 2.55, 1.70), (-1.08, 2.45, 1.68)), ((2.05, -0.90, 1.35), (2.05, -0.90, 1.35)), 22,
  tamu_duduk() + [
   C("raka", [K(0, (1.35, 2.20), -24, Pv(IDLE, hy=0.30, scared=0.25)),
              K(1, (1.35, 2.20), -20, IDLE)], alive=0.8)],
  furn=EXT_F, lights="malam",
  desc="Jam dinding 01.00, tinggal tiga orang duduk di teras depan toko")
# 9 lampu depan dimatikan sesuai peraturan
S(9, ((-0.90, -5.40, 1.40), (-0.78, -5.22, 1.42)), ((0.70, -0.50, 1.12), (0.70, -0.50, 1.12)), 22,
  [C("raka", [K(0, (-0.95, 0.58), -6, Pv(IDLE, hy=0.20, uaRx=-0.55, fbR=0.75)),
              K(0.30, (-0.95, 0.58), -4, Pv(IDLE, uaRx=-0.88, uaRz=0.10, fbR=0.38, hp=-0.05)),
              K(0.48, (-0.95, 0.58), -4, Pv(IDLE, uaRx=-0.92, uaRz=0.10, fbR=0.32, cp=0.10)),
              K(0.70, (-0.95, 0.58), 8, Pv(IDLE, hy=-0.35, uaRx=-0.45, fbR=0.65)),
              K(1, (-0.95, 0.58), 22, Pv(IDLE, hy=-0.30, uaLx=-0.42, fbL=0.80))], alive=0.9)] + tamu_duduk(),
  furn=EXT_F, lights="jam1",
  desc="Raka mematikan lampu depan toko tangan kontak saklar sinkron padam, sign dan canopy padam, tiga tamu tetap duduk in-frame")
# 10 parkiran gelap: dua motor dan satu mobil
# v6 ringan QC v5: pan dibalik motor->mobil, ekor caption "satu
# mobil" mobil terlihat; kamera lebih jauh/tinggi anti foreground raksasa.
S(10, ((3.90, -10.85, 2.80), (-2.55, -11.05, 2.70)), ((4.60, -3.30, 0.70), (-3.55, -3.95, 0.70)), 26,
  [C("raka", [K(0, (0.15, -1.00), -38, Pv(IDLE, hy=-0.35, scared=0.3, uaRx=-0.48, fbR=0.85)),
              K(1, (0.15, -1.00), -34, Pv(IDLE, uaLx=-0.42, fbL=0.80))], alive=0.8)] + tamu_duduk(),
  furn=EXT_F, lights="jam1",
  desc="Parkiran pan selatan: mobil kiri -> raka/teras -> dua motor kanan, tanpa occluder")
# 11 motor dan mobil melintas jalan raya
S(11, ((3.95, -0.35, 1.68), (3.85, -0.50, 1.66)), ((-1.05, -8.75, 0.68), (-1.05, -8.75, 0.68)), 27,
  [C("raka", [K(0, (2.15, -2.25), -28, Pv(IDLE, hy=-0.40, scared=0.3)),
              K(0.55, (2.15, -2.25), -24, Pv(IDLE, hy=0.10)),
              K(1, (2.15, -2.25), -20, Pv(IDLE, hy=0.40))], alive=0.8)],
  props=("lalu",), furn=EXT_F, lights="jam1",
  desc="Motor dan mobil melintas jalan raya, RAKA HADIR foreground menatap mengikuti kendaraan")
# 12 capek main ponsel menunggu pembeli
S(12, ((-0.45, 1.50, 1.02), (-0.53, 1.62, 1.00)), ((-2.82, 2.45, 0.52), (-2.82, 2.45, 0.52)), 29,
  [C("raka", [K(0, (-2.82, 2.48), 14, SIT_PHONE),
              K(0.55, (-2.82, 2.48), 8, Pv(SIT_PHONE, hy=-0.30, uaRx=-0.68, fbR=0.92)),
              K(1, (-2.82, 2.48), 14, Pv(SIT_PHONE, hy=0.18))], alive=0.75)],
  props=("ponsel",), furn=ADMIN_F, lights="interior",
  desc="Raka duduk lantai bawah komputer admin MENGGENGGAM ponsel dua tangan")
# 13 teman pamit ke kamar mandi
S(13, ((1.42, 1.10, 1.62), (1.50, 1.25, 1.60)), ((2.62, 5.95, 1.02), (2.62, 5.95, 1.02)), 27,
  [C("teman", [K(0, (2.15, 5.15), 168, WALK_POSE),
               K(0.55, (2.72, 6.42), 176, WALK_POSE),
               K(1, (2.62, 7.48), 180, Pv(IDLE, hy=-0.30))],
     walk=True, phase0=0.25, track="walk_slow"),
   C("raka", [K(0, (1.72, 3.85), 176, Pv(GESTURE, speaking=0.8)),
              K(1, (1.72, 3.85), 180, Pv(IDLE, hy=0.25))],
     alive=0.95, beats=(0.35,))],
  furn=INT_F, lights="interior",
  desc="Teman pamit, membuka pintu WC dan MASUK ke interior WC nyata, raka menyuruh jangan lama")
# 14 duduk di lantai di bawah komputer admin
# v7 QC v6 kelas S30: pelvis DI BAWAH daun meja (hips x~-2,46 <
# tepi timur meja x-2,30, monitor -3,05 di atas), kepala+kaki sila
# menonjol keluar tepi timur, ponsel pangkuan ikut tangan terukur.
S(14, ((-0.85, 1.02, 0.66), (-0.95, 1.10, 0.64)), ((-2.72, 1.96, 0.55), (-2.72, 1.96, 0.55)), 30,
  [C("raka", [K(0, (-2.70, 1.95), 82, Pv(SIT_PHONE, cp=0.10, hp=0.22, hy=-0.18)),
              K(0.5, (-2.70, 1.95), 76, Pv(SIT_PHONE, cp=0.12, hp=0.26, hy=0.12, uaRx=-0.68, fbR=0.92)),
              K(1, (-2.70, 1.95), 80, Pv(SIT_PHONE, cp=0.10, hp=0.20, scared=0.25))],
     alive=0.85)],
  props=("ponsel",), furn=ADMIN_F, lights="interior",
  desc="Duduk lantai bersila pelvis+badan DI BAWAH daun meja komputer admin terbuka, monitor tepat di atas, wajah+topi normal terbaca, ponsel pangkuan genggam dua tangan")
# 15 ledakan keras tiba-tiba
S(15, ((-0.45, 1.50, 1.06), (-0.53, 1.62, 1.04)), ((-2.82, 2.45, 0.58), (-2.82, 2.45, 0.58)), 29,
  [C("raka", [K(0, (-2.82, 2.48), 14, SIT_PHONE),
              K(0.22, (-2.82, 2.48), 10, Pv(SIT_KAGET, cp=-0.04, hp=-0.12, hy=-0.40, uaRx=-1.85, uaRz=0.75, fbR=0.30)),
              K(0.55, (-2.82, 2.48), 4, Pv(SIT_KAGET, uaRx=-1.45, uaRz=0.60, fbR=0.55)),
              K(1, (-2.82, 2.48), 0, SIT_FREEZE)], alive=0.4)],
  props=("ponsel",), furn=ADMIN_F, lights="ledakan",
  desc="Ledakan: raka KAGET pose beda S12, ponsel tetap digenggam tangan kiri, almari+pintu kaca bergetar")
# 16 almari besi bergetar hebat
S(16, ((-0.55, 3.60, 1.70), (-0.45, 3.45, 1.68)), ((-1.00, 1.35, 0.95), (-1.00, 1.35, 0.95)), 26,
  [C("raka", [K(0, (-0.85, 1.15), 165, GUARD),
              K(0.5, (-0.85, 1.15), 157, Pv(GUARD, hy=0.30, uaLx=-0.68, fbL=0.85, uaRx=-0.45, fbR=1.05)),
              K(1, (-0.85, 1.15), 150, Pv(TAKUT, hy=-0.35))], alive=0.5)],
  furn=INT_F, lights="ledakan",
  desc="Almari besi kiri bergetar hebat DAN pintu kaca depan bg ikut bergetar DI FRAME, raka berdiri aisle tengah reaksi")
# 17 langsung berdiri melihat ke luar panik
S(17, ((-0.45, 2.12, 1.62), (-0.26, 4.14, 1.60)), ((-2.78, 2.58, 0.78), (-1.48, 0.68, 1.02)), 27,
  [C("raka", [K(0, (-2.80, 2.55), -18, Pv(FREEZE, cp=0.20)),
              K(0.55, (-2.05, 1.55), -24, WALK_POSE),
              K(1, (-1.05, 1.02), -16, Pv(FREEZE, hy=0.35))],
     walk=True, phase0=0.1, track="walk")] + tamu_duduk(),
  furn=ADMIN_F, lights="interior",
  desc="Raka bangun dan jalan panik melihat ke luar toko lewat kaca depan")
# 18 tiga orang lari ke jalan raya mengecek
S(18, ((4.30, -7.90, 1.40), (3.95, -8.20, 1.45)), ((2.35, -2.65, 0.85), (1.95, -5.70, 0.82)), 27,
  [C("tamu1", [K(0, (2.05, -0.95), -8, RUN_POSE),
               K(1, (1.05, -6.75), -8, Pv(FREEZE, hy=0.35))],
     walk=True, run=True, cycle=1.70, phase0=0.13, track="run_a"),
   C("tamu2", [K(0, (3.25, -0.95), 6, RUN_POSE),
               K(1, (3.85, -6.85), 6, Pv(HERAN, hy=-0.35))],
     walk=True, run=True, cycle=1.84, phase0=0.47, track="run_b"),
   C("tamu3", [K(0, (2.65, -2.05), -2, RUN_POSE),
               K(1, (2.45, -6.85), -2, Pv(FREEZE, hy=-0.30))],
     walk=True, run=True, cycle=1.76, phase0=0.71, track="run_a"),
   C("raka", [K(0, (0.55, -1.05), -20, FREEZE_DOWN),
              K(1, (0.55, -1.05), -16, Pv(FREEZE_DOWN, hy=0.30))], alive=0.4)],
  furn=EXT_INT_F, lights="luar",
  desc="Tiga orang LARI condong stride panjang ke jalan raya, kamera dekat subjek besar terang")
# 19 semenit kemudian pergi naik mobil
S(19, ((2.60, -7.30, 1.55), (1.90, -7.60, 1.55)), ((-2.60, -3.90, 0.80), (-3.10, -4.60, 0.80)), 27,
  [C("raka", [K(0, (-1.35, -2.35), -38, Pv(IDLE, hy=-0.35, scared=0.45)),
              K(0.55, (-1.70, -2.90), -52, WALK_POSE),
              K(1, (-1.85, -3.05), -58, Pv(IDLE, hy=-0.30, scared=0.55, uaRx=-0.62, fbR=0.85))],
     walk=True, phase0=0.2, track="walk_slow", alive=0.85)],
  furn=EXT_F, lights="luar",
  desc="Mobil tamu pergi meninggalkan parkiran, raka menatap, toko terang latar")
# 20 anjing melolong dari belakang rumah seberang
S(20, ((-0.90, -8.70, 1.35), (-0.96, -8.84, 1.34)), ((-2.35, -11.65, 0.80), (-2.35, -11.65, 0.80)), 32,
  [C("raka", [K(0, (-1.12, -9.90), -52, DENGAR),
              K(0.5, (-1.12, -9.90), -56, Pv(DENGAR, hy=0.30, uaRx=-1.05, fbR=1.65)),
              K(1, (-1.12, -9.90), -52, Pv(DENGAR, hy=-0.20))], alive=0.6)],
  furn=EXT_F, lights="luar",
  desc="ANJING BESAR melolong di pagar rumah seberang DOMINAN, RAKA HADIR foreground kanan mendengarkan tangan ke telinga")
# 21 lolongan berubah teriakan manusia
S(21, ((-0.85, -8.85, 1.33), (-0.91, -8.98, 1.32)), ((-2.35, -11.65, 0.82), (-2.35, -11.65, 0.82)), 34,
  [C("raka", [K(0, (-1.10, -9.95), -50, Pv(COVER_EARS, hy=0.25)),
              K(0.5, (-1.10, -9.95), -54, Pv(COVER_EARS, cp=0.18, hp=0.14)),
              K(1, (-1.10, -9.95), -50, Pv(TAKUT_DOWN, hy=0.30))], alive=0.45)],
  furn=EXT_INT_F, lights="luar",
  desc="Lolongan anjing DOMINAN berubah teriakan, RAKA HADIR foreground menutup telinga membeku")
# 22 suara meredup, badan merinding lemas
S(22, ((2.85, -3.95, 1.15), (2.72, -3.80, 1.14)), ((0.55, -1.50, 0.96), (0.55, -1.50, 0.96)), 30,
  [C("raka", [K(0, (0.55, -1.35), 32, Pv(LEMAS, hp=0.06)),
              K(0.5, (0.55, -1.35), 29, Pv(LEMAS, cp=0.24, hp=0.10, uaLx=-0.62, fbL=1.20, uaRx=-0.50, fbR=0.95)),
              K(1, (0.55, -1.35), 28, Pv(LEMAS, cp=0.26, hp=0.08))], alive=0.6)],
  furn=EXT_F, lights="luar",
  desc="Raka merinding lemas bersandar dekat teras toko yang lampunya mati")
# 23 berjalan kembali masuk toko pelan sekali
S(23, ((-3.30, -2.90, 1.50), (-3.15, -2.72, 1.52)), ((0.40, -0.50, 0.95), (0.40, -0.50, 0.95)), 27,
  [C("raka", [K(0, (0.25, -1.95), 176, WALK_POSE),
              K(0.45, (0.05, 0.65), 182, WALK_POSE),
              K(1, (1.05, 1.70), 150, Pv(FREEZE_DOWN, hy=0.30))],
     walk=True, phase0=0.3, track="walk_slow")],
  furn=INT_F, lights="interior",
  desc="Raka HADIR sejak kepala, berjalan pelan kembali masuk toko lewat pintu kaca")
# 24 bayangan hitam besar berdiri diam di depan rak roti
S(24, ((1.45, 5.95, 1.62), (1.55, 5.80, 1.60)), ((2.45, 3.00, 1.00), (2.45, 3.00, 1.00)), 26,
  [C("raka", [K(0, (1.72, 2.02), 54, FREEZE_DOWN),
              K(1, (1.72, 2.02), 54, Pv(FREEZE_DOWN, cp=0.16, hp=0.08))], alive=0.3),
   bayangan_diam()],
  furn=INT_F, lights="interior",
  desc="Di depan rak roti bayangan hitam besar berdiri diam, raka berhenti jarak aman tangan turun")
# 25 CLOSE-UP sosok jelas, napas ditahan
S(25, ((0.10, 1.00, 1.52), (0.18, 1.12, 1.50)), ((2.52, 3.32, 1.12), (2.52, 3.32, 1.12)), 32,
  [bayangan_diam(alive=0.12),
   C("raka", [K(0, (1.68, 2.12), 72, Pv(FREEZE_DOWN, uaLx=-0.45, fbL=0.95, uaRx=-0.55, fbR=0.85)),
              K(1, (1.68, 2.12), 72, Pv(FREEZE_DOWN, cp=0.16, scared=1.0, uaLx=-0.52, fbL=1.05, uaRx=-0.48, fbR=0.95))], alive=0.25)],
  furn=INT_F, lights="puncak",
  desc="CLOSE-UP sosok jelas KEPALA UTUH margin atas, raka menahan napas foreground kiri")
# 26 titik sama dengan foto aneh teman dulu
S(26, ((0.32, 1.02, 1.56), (0.40, 1.14, 1.54)), ((2.32, 3.02, 1.00), (2.32, 3.02, 1.00)), 27,
  # v6: ponsel DEKAT dada siku menekuk (PHOTO_HOLD baru), pose
  # berubah hidup: baca layar -> angkat bandingkan titik rak ->
  # tangan kanan menunjuk rak (kiri tetap pegang ponsel) -> turun.
  [C("raka", [K(0, (1.58, 2.58), 40, PHOTO_HOLD),
              K(0.30, (1.58, 2.58), 38, Pv(PHOTO_HOLD, hp=0.14, hy=-0.15, cp=0.06, uaLx=-0.42, fbL=1.55, uaRx=-0.48, fbR=1.40)),
              K(0.55, (1.58, 2.58), 43, Pv(PHOTO_HOLD, hp=0.18, hy=0.20, uaLx=-0.36, fbL=1.70, uaRx=-0.42, fbR=1.52)),
              K(0.80, (1.58, 2.58), 37, Pv(PHOTO_HOLD, hp=0.28, hy=-0.10, uaLx=-0.28, fbL=1.85, uaRx=-0.34, fbR=1.68)),
              K(1, (1.58, 2.58), 41, Pv(PHOTO_HOLD, hp=0.24, hy=0.18))], alive=1.1, beats=(0.4,))],
  props=("ponsel", "foto_fig"), furn=INT_F, lights="interior",
  desc="Raka MENGGENGGAM ponsel foto aneh dua tangan kontak sisi ponsel, titik rak roti kosong")
# 27 menoleh ke arah lain sebentar
S(27, ((0.45, 1.05, 1.58), (0.53, 1.18, 1.56)), ((2.05, 3.05, 1.02), (2.05, 3.05, 1.02)), 27,
  [C("raka", [K(0, (1.58, 2.72), 55, Pv(FREEZE_DOWN, uaLx=-0.45, fbL=0.95, uaRx=-0.55, fbR=0.85)),
              K(0.5, (1.58, 2.72), -35, Pv(FREEZE_DOWN, hy=-0.35, uaLx=-0.52, fbL=1.02, uaRx=-0.45, fbR=0.92)),
              K(1, (1.58, 2.72), -18, Pv(IDLE, hy=-0.25, scared=0.5, uaLx=-0.42, fbL=0.85, uaRx=-0.52, fbR=0.95))], alive=0.55),
   bayangan_diam()],
  furn=INT_F, lights="interior",
  desc="Raka menoleh ke arah rak minuman, tidak ada apa-apa, bayangan tetap diam jarak aman")
# 28 HENING pandangan kembali
# v6 QC v5 freeze nyaris total (diff mean 0,069): dolly kamera
# pelan + raka mundur selangkah kecil, tangan naik ke dada gemetar,
# kepala menoleh pelan; sosok bergeser mendekat + kepala miring.
# Hening tegang tetap, tapi hidup terbaca.
S(28, ((1.28, 6.08, 1.72), (1.60, 5.70, 1.56)), ((2.35, 3.15, 1.02), (2.42, 3.05, 0.98)), 28,
  [C("raka", [K(0, (1.85, 2.45), 58, FREEZE_DOWN),
              K(0.22, (1.84, 2.44), 54, Pv(FREEZE_DOWN, cp=0.16, hp=0.10, hy=-0.28, uaLx=-0.34, fbL=0.72, uaRx=-0.20, fbR=0.44)),
              K(0.45, (1.82, 2.42), 50, Pv(FREEZE_DOWN, cp=0.19, hp=0.14, hy=-0.10, uaLx=-0.52, fbL=1.05, uaRx=-0.48, fbR=0.95)),
              K(0.68, (1.80, 2.40), 52, Pv(FREEZE_DOWN, cp=0.17, hp=0.08, hy=0.18, uaLx=-0.44, fbL=0.88, uaRx=-0.60, fbR=1.12)),
              K(0.86, (1.79, 2.39), 55, Pv(FREEZE_DOWN, cp=0.20, hp=0.16, hy=0.05, uaLx=-0.58, fbL=1.18, uaRx=-0.52, fbR=1.02)),
              K(1, (1.79, 2.39), 57, Pv(FREEZE_DOWN, cp=0.18, hp=0.12, hy=-0.12, uaLx=-0.50, fbL=1.00, uaRx=-0.46, fbR=0.92))],
     alive=1.5),
   C("bayangan", [K(0, (2.72, 3.35), -90, BAYANGAN),
                  K(0.50, (2.74, 3.33), -86, Pv(BAYANGAN, hp=0.26, hy=0.15, uaLx=-0.16, fbL=0.28)),
                  K(1, (2.76, 3.31), -82, Pv(BAYANGAN, hp=0.30, hy=0.25, uaRx=-0.18, fbR=0.30))],
     alive=0.65)],
  furn=INT_F, lights="hening",
  desc="HENING pandangan kembali, clearance raka-sosok >=0,5m visual tangan turun tidak menempel")
# 29 PUNCAK bayangan melesat masuk tembok lalu hilang
# v7 QC v6: kamera di lorong tengah selatan gondola (0,35,1,95)
# pan tenggara mengikuti sosok ke tembok timur selatan rak;
# tak ada pilar gondola di jalur, raka keys/berbalik PASS v6 utuh.
S(29, ((0.15, 0.20, 1.66), (0.85, 0.18, 1.60)), ((2.70, 2.40, 0.98), (2.05, 2.35, 0.90)), 18,
  # v6 QC v5: lengan beku + snap berbalik 180deg <=2 frame. Kini
  # lengan naik flinch -> guard -> putar badan bertahap dengan
  # langkah putar (segmen diam dyaw besar = turn_step kaki angkat)
  # -> lari. Yaw per segmen <=70deg/17f, tak ada snap.
  [C("raka", [K(0, (1.79, 2.39), 57, Pv(FREEZE_DOWN, cp=0.18, hp=0.12, uaLx=-0.34, fbL=1.28, uaRx=-0.30, fbR=1.16)),
              K(0.16, (1.76, 2.36), 62, Pv(GUARD, hy=-0.25, uaLx=-0.48, fbL=1.34, uaRx=-0.42, fbR=1.22)),
              K(0.32, (1.70, 2.30), 68, Pv(GUARD, uaLx=-0.86, fbL=0.72, uaRx=-0.78, fbR=0.66, cp=0.20, hp=-0.06, hy=-0.30)),
              K(0.44, (1.70, 2.30), 38, Pv(GUARD, uaLx=-0.44, fbL=1.30, uaRx=-0.52, fbR=1.08, hy=0.25)),
              K(0.56, (1.72, 2.32), 10, Pv(RUN_POSE, cp=0.24)),
              K(0.68, (1.68, 2.28), -30, RUN_POSE),
              K(0.78, (1.58, 2.18), -52, RUN_POSE),
              K(1, (1.24, 1.98), -86, RUN_POSE)],
     walk=True, run=True, cycle=1.80, phase0=0.22, track="run_b", alive=0.8),
   bayangan_melesat_tembok()],
  furn=INT_MELESET_F, lights="puncak",
  desc="PUNCAK bayangan MELESAT dash 0,43dtk melengkung selatan lalu tegak lurus menembus bidang TEMBOK POLOS timur selatan rak skala konstan sinkron caption, kamera SW pan mengikuti, raka kaget berbalik bertahap lalu bolt lari")
# 30 lari jongkok lagi di bawah komputer admin
# QC v2 fix (20Des): caption "dan jongkok lagi" f4029-4060, kata
# jongkok ~f4041. Descent MULAI f4024 (dz 0->-0,42 s.d. f4039,
# penuh -0,52 f4047) = terbaca jongkok di kata, bukan +0,8dtk.
# Pivot jongkok f4047-4084 yaw -123->30 teranimasi penuh (segmen
# diam seg_len 0, turn_step; v2 snap 167deg di batas segmen travel
# karena yaw-lock). Kamera push-in 28mm ke (-0,80,1,22) target
# raka: pose akhir ~1/3+ tinggi frame 3/4, kaki timur meja/CPU
# tidak tertutup. Posisi akhir sama (-2,80,2,58) = kontinuitas S32.
# v6 QC v5: jongkok di SAMPING meja, ambigu, tertutup pilar rak,
# kepala snap. Kini jongkok DALAM (dz-0,62) badan masuk di bawah
# tepi utara meja komputer (pusat -3,00,2,05; meja y<=2,075,
# monitor -3,05,1,72 tepat di atasnya), kamera rendah SE bebas
# pilar gondola, pivot bertahap 3 key. Descent mulai frac0,17
# (f4025, sebelum caption jongkok f4030), terbaca jongkok f4037.
# v7 QC v6: jongkok DI BAWAH meja terbaca sekilas — rig (-2,40,1,95)
# hips x~-2,50 di bawah daun meja (tepi timur x-2,30), kepala+knees
# menonjol keluar tepi timur menghadap kamera SE, monitor di atas
# pelvis; kamera rendah SE tak tertutup meja/kursi. Descent frac0,17
# sinkron caption "dan jongkok lagi" f4030, pivot bertahap
# -88->-38->8->48->76->88 tanpa snap kepala.
# v10 QC v9 S30: JONGKOK3 lebih dalam+menunduk (kepala utuh di
# bawah daun meja z0,945), posisi (-2,66,2,02) yaw akhir 72 supaya
# KEDUA telapak terlihat menapak rata tak tertutup kaki meja timur,
# kamera akhir RENDAH z0,68 (daun meja terproyeksi di atas kepala,
# bukan memotong setinggi mata), kardus disingkirkan dari pelvis.
S(30, ((1.05, 0.45, 1.55), (-0.80, 1.24, 0.68)), ((-0.90, 1.90, 0.85), (-2.66, 1.98, 0.50)), 27,
  [C("raka", [K(0, (0.05, 1.85), -92, RUN_POSE),
              K(0.08, (-0.85, 1.82), -92, RUN_POSE),
              K(0.15, (-1.85, 1.90), -94, Pv(RUN_POSE, cp=0.36)),
              K(0.20, (-2.36, 1.96), -90, Pv(JONGKOK3, dz=-0.16, cp=0.30, hp=0.10)),
              K(0.27, (-2.62, 2.02), -64, Pv(JONGKOK3, dz=-0.46)),
              K(0.36, (-2.72, 1.96), -10, JONGKOK3),
              K(0.48, (-2.72, 1.96), 30, Pv(JONGKOK3, hy=-0.20)),
              K(0.62, (-2.72, 1.96), 52, Pv(JONGKOK3, hy=0.15, uaRx=-0.82, fbR=0.30)),
              K(0.80, (-2.72, 1.96), 62, Pv(JONGKOK3, hy=-0.25, cp=0.30, hp=0.12)),
              K(1, (-2.72, 1.96), 60, Pv(JONGKOK3, hy=0.08))],
     walk=True, run=True, cycle=1.80, phase0=0.55, track="run_b", alive=0.85,
     plant=(0.19, 0.30))],
  furn=ADMIN_F, lights="interior",
  desc="Raka LARI masuk, JONGKOK sungguhan pelvis rendah lutut tekuk kaki menapak masuk DI BAWAH daun meja komputer terbuka monitor di atas sinkron caption, pivot bertahap tanpa snap, kamera push SE")
# 31 pintu kamar mandi terbuka, teman keluar biasa saja
S(31, ((1.35, 3.35, 1.60), (1.42, 3.50, 1.58)), ((2.72, 6.70, 1.02), (2.72, 6.70, 1.02)), 28,
  [C("teman", [K(0, (2.62, 7.30), -6, WALK_POSE),
               K(0.32, (2.62, 7.05), -4, WALK_POSE),
               K(0.78, (2.50, 5.95), -14, WALK_POSE),
               K(1, (2.42, 5.50), -20, Pv(IDLE, hy=0.25))],
     walk=True, phase0=0.6, track="walk_slow")],
  furn=INT_F, lights="interior",
  desc="Pintu WC TERBUKA interior nyata terlihat, teman keluar dari dalam wajah biasa")
# 32 katanya tidak mendengar ledakan apa pun
S(32, ((0.85, 0.35, 1.60), (0.78, 0.48, 1.58)), ((-1.35, 2.92, 0.85), (-1.35, 2.92, 0.85)), 22,
  [C("teman", [K(0, (-0.50, 3.18), -96, Pv(IDLE, hy=-0.25, uaRx=-0.55, fbR=0.85)),
               K(0.22, (-0.50, 3.18), -93, Pv(SHRUG, speaking=0.85)),
               K(0.42, (-0.50, 3.18), -97, Pv(SHRUG, speaking=0.7, uaLx=-0.50, uaLz=-0.45, fbL=1.18, uaRx=-0.58, uaRz=0.52, fbR=1.08, hy=0.22)),
               K(0.68, (-0.50, 3.18), -92, Pv(GESTURE, speaking=0.6, uaLx=-0.40, fbL=0.65, uaRx=-0.72, fbR=0.95)),
               K(1, (-0.50, 3.18), -96, Pv(IDLE, hy=0.25, uaLx=-0.35, fbL=0.55))],
     alive=1.0, track="walk_slow", beats=(0.25, 0.6)),
   C("raka", [K(0, (-2.85, 2.62), 42, Pv(JONGKOK, cp=0.30, hp=0.14)),
              K(0.5, (-2.85, 2.62), 45, Pv(JONGKOK, cp=0.32, hp=0.16, hy=0.20, uaRx=-0.95, fbR=1.05)),
              K(1, (-2.85, 2.62), 46, Pv(JONGKOK, cp=0.30, hp=0.14, hy=-0.35))], alive=0.65)],
  furn=ADMIN_F, lights="interior",
  desc="Teman mengangkat bahu KEPALA UTUH di frame tidak mendengar ledakan, raka jongkok ketakutan")
# 33 penutup framing Profesi Malam
S(33, ((-0.95, -4.65, 1.10), (-0.82, -4.42, 1.14)), ((0.42, -1.20, 1.05), (0.42, -1.20, 1.05)), 27,
  [C("raka", [K(0, (-0.18, -1.45), -16, SPEAK_CAM),
              K(0.55, (-0.18, -1.45), -12, Pv(SPEAK_CAM, uaRx=-1.20, fbR=0.25)),
              K(1, (-0.18, -1.45), -16, SPEAK_CAM)], beats=(0.35, 0.7)),
   C("teman", [K(0, (-1.48, -1.25), 28, Pv(IDLE, hy=-0.30)),
               K(1, (-1.48, -1.25), 24, Pv(IDLE, hy=-0.12))],
     alive=0.9, track="walk_slow")],
  props=("question",), furn=EXT_F, lights="jam1",
  desc="Raka menghadap kamera di teras; papan JAGA MALAM? cerita di komentar")

def spec_state(spec, frac, dur_s=3.0):
    keys = spec["keys"]
    seg_len = []
    for i in range(len(keys) - 1):
        seg_len.append((Vector(keys[i + 1][1]) - Vector(keys[i][1])).length)
    if frac <= keys[0][0]: i, t = 0, 0.0
    elif frac >= keys[-1][0]: i, t = len(keys) - 2, 1.0
    else:
        i = next(j for j in range(len(keys) - 1) if keys[j][0] <= frac <= keys[j + 1][0])
        t = (frac - keys[i][0]) / max(1e-6, keys[i + 1][0] - keys[i][0])
    seg_dur = max(0.05, (keys[i + 1][0] - keys[i][0]) * dur_s)
    dyaw = keys[i + 1][2] - keys[i][2]
    seed = MOT.seed_of(spec["name"]) + i * 101
    ch = MOT.segment_channels(t, seg_dur, seg_len[i], dyaw,
                              MOT.pose_delta(keys[i][4], keys[i + 1][4]), seed=seed)
    if spec.get("linear_pos"):
        # v9 MELESAT: trapezoid decel->0 di tiap key = sosok melambat
        # berdiri depan tembok (QC v8 FAIL). Dash = kecepatan KONSTAN
        # lurus menembus bidang tembok, yaw ikut linear searah travel.
        ch["pos"] = t; ch["yaw"] = t
    pos = Vector(keys[i][1]).lerp(Vector(keys[i + 1][1]), ch["pos"])
    yaw = lerp(keys[i][2], keys[i + 1][2], ch["yaw"])
    veer_lat, veer_head = 0.0, 0.0
    if spec["walk"] and seg_len[i] > 0.4:
        veer_lat, veer_head = MOT.walk_path_offset(ch["pos"], seg_len[i], seed)
        d = Vector(keys[i + 1][1]) - Vector(keys[i][1]); d.z = 0
        if d.length > 1e-6:
            d.normalize(); perp = Vector((-d.y, d.x, 0))
            pos = pos + perp * veer_lat
            yaw += math.degrees(veer_head) * 0.8
    tilt = lerp(keys[i][3], keys[i + 1][3], ch["chest"])
    pose = MOT.interp_pose_channels(keys[i][4], keys[i + 1][4], ch)
    dist = sum(seg_len[:i]) + seg_len[i] * ch["pos"]
    gaze = max(-0.05, min(0.05, (ch["eye"] - ch["head"]) *
               (keys[i + 1][4]["hy"] - keys[i][4]["hy"]) * 0.5))
    info = dict(t=t, seg_dur=seg_dur, dyaw=dyaw, yaw0=keys[i][2], yaw1=keys[i + 1][2],
                ch=ch, veer_lat=veer_lat, gaze=gaze, seed=seed)
    return pos, yaw, tilt, pose, dist, seg_len, i, info

# NAPAS BERBARING HIDUP (vonis user 15 Des): periode dewasa 4,2 dtk
# (band 3,2-5,5), tarik 38% / buang 62% + jeda tipis (asimetris, bukan
# sinus murni), amplitudo dada cp 0,035 rad (>=0,02).
BREATH_PERIOD = 4.2  # dewasa 3,2-5,5 dtk
def breath_value(t):
    ph = (t / BREATH_PERIOD) % 1.0
    if ph < 0.38:      # tarik napas
        return math.sin(ph / 0.38 * math.pi / 2)
    if ph < 0.92:      # buang lebih panjang
        return math.cos((ph - 0.38) / 0.54 * math.pi / 2)
    return 0.0         # jeda tipis sebelum tarik berikutnya

def sample_char(spec, sh, f0, f1):
    c = CH[spec["name"]]; rig, pb, scale = c["rig"], c["pb"], c["scale"]
    # Gait cycle ADAPTIF kecepatan (audit jalan aneh 15 Des malam): cycle
    # tetap 0,92m = langkah 0,46m; jalan pelan menyapu 0,26m/dtk terbaca
    # meluncur robot (cadence 0,56/dtk). Cycle dari kecepatan rata-rata
    # shot, cadence target ~1,75 langkah/dtk, clamp 0,36..0,92m.
    _tot_d = sum((Vector(spec["keys"][i + 1][1]) - Vector(spec["keys"][i][1])).length
                 for i in range(len(spec["keys"]) - 1))
    _avg_v = _tot_d / max(0.1, (f1 - f0) / FPS)
    cycle = max(0.36, min(CYCLE, 2.0 * _avg_v / 1.75)) if spec["walk"] else CYCLE
    if spec.get("cycle"): cycle = spec["cycle"]  # mocap run: stride=cycle/2>=0,75
    frames = {f0, f1}
    for k in spec["keys"]: frames.add(f0 + int(round(k[0] * (f1 - f0))))
    frames.update(range(f0, f1 + 1, 1))  # step=1 tiap frame (anti patah-patah)
    for fr in sorted(frames):
        frac = (fr - f0) / max(1, f1 - f0)
        pos, yaw, tilt, pose, dist, seg_len, segi, sinfo = spec_state(spec, frac, (f1 - f0) / FPS)
        if spec["walk"] and seg_len[segi] > 0.15:
            # Yaw dikunci <=12deg dari arah travel segmen (anti crab-walk;
            # audit: L14 lama beda 31deg, L15/L22 belok 20deg+). Maksud
            # menoleh tetap lewat hy kepala, badan jalan searah hadap.
            _a, _b = spec["keys"][segi][1], spec["keys"][segi + 1][1]
            _dir = math.degrees(math.atan2(_b[0] - _a[0], -(_b[1] - _a[1])))
            _diff = (yaw - _dir + 180.0) % 360.0 - 180.0
            yaw = _dir + max(-12.0, min(12.0, _diff))
        rig.location = pos
        rig.rotation_euler = (math.radians(tilt), 0, math.radians(yaw))
        rig.keyframe_insert("location", frame=fr)
        rig.keyframe_insert("rotation_euler", frame=fr)
        w = 0.0
        feet = {}
        wo = MOT.walk_overlay(0.0, 0.0, 0.0)
        mocap = None  # (smp, stride_k, dev, hips_loc) saat segmen jalan
        if spec["walk"]:
            seg_s = max(0.01, (spec["keys"][segi + 1][0] - spec["keys"][segi][0]) * (f1 - f0) / FPS)
            speed = seg_len[segi] / seg_s
            # Kaki PENUH napak gait selama segmen travel (w lama =
            # speed/0,5 -> 0,26..0,93, kaki setengah pose statis = slide).
            # Fade pendek hanya di ujung shot saat root trapezoid pelan.
            w = 1.0 if seg_len[segi] > 0.05 else min(1.0, speed / 0.5)
            w *= smooth(0.0, 0.05, frac) * (1 - smooth(0.95, 1.0, frac))
            _plant_b = 0.0
            if spec.get("plant"):
                # v9 S30: kaki MENAPAK pose jongkok (telapak rata di
                # bawah pelvis), mocap lari fade-out selama turun —
                # tanpa lunge satu kaki menjulur (QC v8 f4042-4048).
                _plant_b = smooth(spec["plant"][0], spec["plant"][1], frac)
                w *= (1.0 - _plant_b)
            wseed = MOT.seed_of(spec["name"])
            ph = MOT.gait_phase(dist, cycle, wseed) + spec["phase0"]
            if seg_len[segi] > 0.15:
                # MOCAP jalan (CMU 08_04): fase dari jarak / cycle adaptif,
                # stride diskala cycle/cycle_mocap -> kaki tumpu tidak slide
                # di kecepatan indoor pelan, cadence tetap ~1,75/dtk.
                _tr = TRACKS[spec.get("track", "walk")]
                _smp = MC.sample_cycles(_tr, dist / cycle + spec["phase0"])
                _k = cycle / _tr["meta"]["cycle_m"]
                _sway = max(-0.010, min(0.010, _smp["sway"] * 0.65))  # total lat p2p <=55mm incl veer
                _off = Vector((_sway, 0.0, _smp["bob"] * 0.85))
                _dev, _bas = c["mr"].deviation(_tr, _smp, _off)
                mocap = (_smp, _k, _dev, _bas["hips"][0])
            for side, off in (("L", 0.0), ("R", 0.5)):
                phs = ph + off
                px, py = pose["foot" + side]
                if mocap:
                    mfx, mfy, mfz = MC.foot_local(mocap[0], side,
                                                  stride_k=mocap[1], lat_k=0.9)
                    mpitch = max(-0.30, min(0.45,
                                            MC.foot_pitch(mocap[0], side) * 0.55))
                    feet[side] = (lerp(px, mfx, w), lerp(py, mfy, w),
                                  lerp(pose["footZ"], mfz, w),
                                  lerp(pose["foot_pitch"], mpitch, w), 0.0)
                    continue
                rel, z, pitch = gait(phs)
                # step_scale index ph (bukan phs): kedua kaki satu indeks
                # langkah (audit 16 Des); var <=+-6% di smj_motion PARAMS.
                rel *= (cycle / CYCLE) * MOT.step_scale(int(math.floor(ph)), wseed)
                z = 0.100 + (z - 0.100) * math.sqrt(cycle / CYCLE)
                wid, fyaw = MOT.step_width_yaw(phs, wseed)
                base_x = (0.10 if side == "L" else -0.10) + wid
                fr_ph = phs % 1.0
                stance_w = 1.0 if fr_ph < 0.58 else 1.0 - (fr_ph - 0.58) / 0.42
                fx = lerp(px, base_x, w) - sinfo["veer_lat"] * stance_w * w
                feet[side] = (fx, lerp(py, rel, w),
                              lerp(pose["footZ"], z, w), pitch * w, fyaw * w)
            if mocap:
                # REPLACE overlay prosedural (mletre: sway/bob/ayun lengan
                # prosedural TIDAK ditumpuk di atas mocap); lean postur saja.
                wo = MOT.walk_overlay(0.0, 0.0, 0.0)
                wo["lean"] = 0.03 * w
            else:
                wo = MOT.walk_overlay(ph, speed,
                                      w * max(0.45, min(1.0, speed / 0.55)),
                                      seed=wseed)
        else:
            for side in "LR":
                px, py = pose["foot" + side]
                feet[side] = (px, py, pose["footZ"], pose["foot_pitch"], 0.0)
        if spec.get("plant") and _plant_b > 0.0:
            for side in "LR":
                px, py = pose["foot" + side]
                _pf = (px, py, pose["footZ"], pose["foot_pitch"], 0.0)
                feet[side] = tuple(lerp(feet[side][j], _pf[j], _plant_b)
                                   for j in range(5))
        feet_yaw = yaw
        if (not spec["walk"] or seg_len[segi] <= 0.15) and abs(sinfo["dyaw"]) > 20:
            tu, lift_l, lift_r = MOT.turn_step_u(sinfo["t"], sinfo["seg_dur"], sinfo["dyaw"])
            feet_yaw = lerp(sinfo["yaw0"], sinfo["yaw1"], tu)
            feet["L"] = (feet["L"][0], feet["L"][1], feet["L"][2] + lift_l, feet["L"][3], feet["L"][4])
            feet["R"] = (feet["R"][0], feet["R"][1], feet["R"][2] + lift_r, feet["R"][3], feet["R"][4])
        R_feet = Euler((math.radians(tilt), 0, math.radians(feet_yaw))).to_matrix()
        alive = spec.get("alive", 1.0)
        seed = MOT.seed_of(spec["name"])
        idle = MOT.idle_overlay(fr, seed, alive, seated=pose["dz"] < -0.15)
        if spec["walk"]:
            # mletre 16 Des: idle weight-shift mati diskala (1-w) saat jalan
            idle["hips_x"] *= (1.0 - w)
            idle["hips_roll"] *= (1.0 - 0.7 * w)
        if tilt < -50:
            # TIDUR HIDUP anak: napas asimetris terbaca + geser sesekali
            _t = fr / FPS
            _br = breath_value(_t)          # 0..1
            idle["cp"] += 0.045 * (_br - 0.45)
            idle["shoulder"] += 0.035 * _br
            idle["hp"] += 0.022 * (_br - 0.45)
            idle["arm_drift"] += 0.030 * math.sin(2 * math.pi * (_t / 5.1 + 0.3))
            _sp, _ph = 6.5, ((_t + 2.0) % 6.5) / 6.5
            _env = math.exp(-((_ph - 0.5) * 5.0) ** 2)
            idle["hips_x"] += _env * 0.022
            idle["hips_roll"] += _env * 0.040
            idle["cy"] += _env * 0.050
            idle["hy"] += _env * 0.09
            idle["croll"] += _env * 0.028
        if spec.get("beats") and pose["speaking"] > 0:
            env = MOT.beat_envelope(fr, [f0 + int(round(b * (f1 - f0))) for b in spec["beats"]])
            pose["uaRx"] -= 0.16 * env; pose["hp"] += 0.03 * env
        turn_arc = MOT.turn_arc_offset(sinfo["t"], sinfo["dyaw"]) if not spec["walk"] else 0.0
        weight_shift = (sinfo["ch"]["weight"] - sinfo["ch"]["yaw"]) * 0.03 * \
            (1 if sinfo["dyaw"] > 0 else -1 if sinfo["dyaw"] < 0 else 0)
        _hips_loc = Vector(((-wo["sway"] + idle["hips_x"] + turn_arc + weight_shift) / scale,
                            (pose["dz"] + wo["bob"]) / scale,
                            pose["hips_fwd"] / scale))
        if mocap:
            # hips bob/sway mocap (basis loc) menggantikan prosedural;
            # dz/hips_fwd pose tetap (jalan dz=0), blend w di ujung shot.
            _ml = mocap[3] / scale
            _hips_loc = Vector((lerp(_hips_loc.x, _ml.x + idle["hips_x"] / scale, w),
                                lerp(_hips_loc.y, _ml.y + pose["dz"] / scale, w),
                                _hips_loc.z))
        pb["hips"].location = _hips_loc
        pb["hips"].keyframe_insert("location", frame=fr)
        _proc = {"hips": (0.03 * w, wo["hips_yaw"],
                          wo["hips_roll"] + idle["hips_roll"])}
        hy = pose["hy"] + idle["hy"] + wo["head_yaw"] + sinfo["gaze"]
        _ka, _kb = spec["keys"][segi][4], spec["keys"][segi + 1][4]
        _sp = sinfo["ch"]["spine"]; _nk = sinfo["ch"]["neck"]
        spine_cp = lerp(_ka["cp"], _kb["cp"], _sp)
        spine_cy = lerp(_ka["cy"], _kb["cy"], _sp)
        neck_hy = lerp(_ka["hy"], _kb["hy"], _nk)
        _proc.update({
            "chest": (pose["cp"] + idle["cp"] + wo["lean"],
                      pose["cy"] + wo["chest_yaw"] + idle["cy"],
                      wo["chest_roll"] + idle["croll"]),
            "spine": (spine_cp * 0.5 + idle["cp"] * 0.5,
                      (spine_cy + wo["chest_yaw"]) * 0.5, wo["chest_roll"] * 0.5),
            "neck": (0.01, neck_hy * 0.22 + sinfo["gaze"] * 0.3, 0),
            "head": (pose["hp"] + idle["hp"] + wo.get("head_pitch", 0.0), hy * 0.78, 0)})
        uaLx, uaRx = pose["uaLx"], pose["uaRx"]
        fbL, fbR = pose["fbL"], pose["fbR"]
        if spec["walk"] and "uaLx" not in pose["_set"]:
            uaLx += wo["uaLx"]
        if spec["walk"] and "uaRx" not in pose["_set"]:
            uaRx += wo["uaRx"]
        if spec["walk"] and "fbL" not in pose["_set"]:
            fbL += wo["fbL"]
        if spec["walk"] and "fbR" not in pose["_set"]:
            fbR += wo["fbR"]
        _arcL = MOT.gesture_arc(sinfo["ch"]["armL"], _kb["uaLx"] - _ka["uaLx"])
        _arcR = MOT.gesture_arc(sinfo["ch"]["armR"], _kb["uaRx"] - _ka["uaRx"])
        # v9 ANTI-SEKALOR (vonis user 21 Des atas v4: "tangannya pada
        # sekalor semua" = tremor ayan): lapisan v4 osilasi 0,83-2,61 Hz
        # amp s.d. 0,15 rad x alive ditumpuk sefase upper+fore+hand
        # DIHAPUS. Pengganti drift SANGAT pelan sesuai DEFECT-CHECKLIST
        # kelas "Tangan sekalor/ayan": frekuensi <=0,2 Hz, amplitudo
        # pergelangan total <=0,024 rad, fase antar-sendi digeser
        # (upper 0 / forearm +1,1 / hand +2,2 rad) + faktor upper kecil
        # supaya tidak menumpuk sefase, alive di-cap 1,0 (S28 alive 1,5
        # hanya untuk napas/badan; takut terbaca pose key+napas+mundur,
        # bukan tremor). Gestur bicara tetap dari pose key + beats.
        _ht = fr / FPS; _hseed = (seed % 97) * 0.37
        _hamp = min(alive, 1.0) * (0.5 + 0.5 * max(pose["speaking"], 0.2))
        if spec["walk"] and seg_len[segi] > 0.15: _hamp *= 0.35
        def _hw(side, jph):
            f1, f2, ph = (0.11, 0.17, 0.0) if side == "L" else (0.13, 0.19, 2.1)
            return (_hamp * (0.016 * math.sin(6.283 * f1 * _ht + _hseed + ph + jph)
                             + 0.008 * math.sin(6.283 * f2 * _ht + _hseed * 1.7 + ph + jph)),
                    _hamp * 0.012 * math.sin(6.283 * (f1 * 0.8) * _ht + _hseed + ph + 1.3 + jph),
                    _hamp * 0.010 * math.sin(6.283 * (f2 * 0.75) * _ht + _hseed * 0.6 + ph + jph))
        _huL, _huR = _hw("L", 0.0), _hw("R", 0.0)
        _hfL, _hfR = _hw("L", 1.1), _hw("R", 1.1)
        _hhL, _hhR = _hw("L", 2.2), _hw("R", 2.2)
        _proc.update({
            "upper_arm_L": (uaLx + idle["arm_drift"] + _huL[0] * 0.2, _huL[1] * 0.3, pose["uaLz"] - idle["shoulder"] - idle["sh_asym"] - _arcL + _huL[2] * 0.3),
            "upper_arm_R": (uaRx - idle["arm_drift"] * 0.7 + _huR[0] * 0.2, _huR[1] * 0.3, pose["uaRz"] + idle["shoulder"] - idle["sh_asym"] + _arcR + _huR[2] * 0.3),
            "forearm_L": (-fbL + _hfL[0] * 0.45, _hfL[1] * 0.6, _hfL[2] * 0.45),
            "forearm_R": (-fbR + _hfR[0] * 0.45, _hfR[1] * 0.6, _hfR[2] * 0.45),
            "hand_L": (-fbL * 0.28 + _hhL[0], _hhL[1], _hhL[2]),
            "hand_R": (-fbR * 0.28 + _hhR[0], _hhR[1], _hhR[2])})
        # Mocap deviation di atas pose prosedural (maksud pose/look/prop
        # tetap; mocap = timing+asimetri). Kepala/dada diredam anti-mletre,
        # lengan hanya bila tidak di-pose & tidak pegang prop.
        _dev_f = {}
        if mocap:
            _arm_f = 0.85 * min(1.0, 0.55 + 0.5 * mocap[1]) * w
            _prop_side = None
            _dev_f = {"hips": 0.65 * w, "spine": 0.45 * w, "chest": 0.45 * w,
                      "neck": 0.35 * w, "head": 0.35 * w}
            for _side in "LR":
                _f = _arm_f if ("ua" + _side + "x" not in pose["_set"]
                                and _side != _prop_side) else 0.0
                _dev_f["upper_arm_" + _side] = _f
                _dev_f["forearm_" + _side] = _f * 0.85
                _dev_f["hand_" + _side] = _f * 0.7
        _prev = spec.setdefault("_prev_euler", {})
        for bone, rot in _proc.items():
            _q = Euler(rot).to_quaternion()
            if mocap and _dev_f.get(bone, 0) > 0:
                from mathutils import Quaternion as _Q
                _dq = _Q((1, 0, 0, 0)).slerp(mocap[2][bone], _dev_f[bone])
                _q = (_dq @ _q).normalized()
            _e = _q.to_euler('XYZ', _prev.get(bone, Euler(rot)))
            _prev[bone] = _e
            pb[bone].rotation_euler = _e
            pb[bone].keyframe_insert("rotation_euler", frame=fr)
        for side in "LR":
            fx, fy, fz, pitch, fyaw = feet[side]
            local = Vector((fx * scale, fy * scale, fz * scale))
            c["ft"][side].location = pos + R_feet @ local
            c["ft"][side].keyframe_insert("location", frame=fr)
            plocal = Vector(((0.10 if side == "L" else -0.10) * scale, -0.52 * scale, pose["poleZ"] * scale))
            c["pole"][side].location = pos + R_feet @ plocal
            c["pole"][side].keyframe_insert("location", frame=fr)
            pb[f"foot_{side}"].rotation_euler = (pitch, 0, fyaw)
            pb[f"foot_{side}"].keyframe_insert("rotation_euler", frame=fr)
            _blob = c["blobs"][side]
            _fw = pos + R_feet @ local
            _blob.location = (_fw.x, _fw.y, pos.z + 0.012)
            _bs = max(0.5, min(1.05, 1.18 - fz * 1.7)) * scale
            _blob.scale = (0.17 * _bs / 0.97, 0.23 * _bs / 0.97, 0.012)
            _blob.keyframe_insert("location", frame=fr)
            _blob.keyframe_insert("scale", frame=fr)
            _bhide = tilt < -50
            _blob.hide_render = _bhide; _blob.hide_viewport = _bhide
            _blob.keyframe_insert("hide_render", frame=fr)
            _blob.keyframe_insert("hide_viewport", frame=fr)
        kb = c["kb"]
        if "scared" in kb:
            kb["scared"].value = pose["scared"]; kb["scared"].keyframe_insert("value", frame=fr)
        if "speaking" in kb:
            kb["speaking"].value = MOT.speaking_value(fr, pose["speaking"], seed)
            kb["speaking"].keyframe_insert("value", frame=fr)

def set_vis(objs, vis, fr):
    for o in objs:
        o.hide_render = not vis; o.hide_viewport = not vis
        o.keyframe_insert("hide_render", frame=fr)
        o.keyframe_insert("hide_viewport", frame=fr)
def descendants(root):
    out = [root]
    for ch in root.children:
        out += descendants(ch)
    return out
assert len(SHOTS) == 33
def shot_frames(sh):
    return line_start[sh["line"] - 1], line_end[sh["line"] - 1]
# --------------------------------------------------------------- animation
PROP_GROUPS = {
    "credit": [o for o in bpy.data.objects if o.name.startswith("credit_")],
    "question": [o for o in bpy.data.objects if o.name.startswith("question_")],
    "lalu": [o for o in bpy.data.objects
             if o.name.startswith(("motor_lalu", "mobil_lalu"))],
    "ponsel": [o for o in bpy.data.objects
               if o.name.startswith("ponsel_")],
    "foto_fig": [o for o in bpy.data.objects
                 if o.name.startswith("foto_fig")],
    "laptop": [o for o in bpy.data.objects
               if o.name.startswith("laptop_")],
}
own_vis = {o.name for g in PROP_GROUPS.values() for o in g}

peak_frame = line_start[28] + int(round(0.45 * (line_end[28] - line_start[28] + 1)))
shot_rows = []
manifest = {"episode": 12, "contact_pairs": [], "subshots": [],
            "pose_probes": {
                "duduk_lantai_bersila": {"dz": -0.80, "pinggul_kontak_lantai": True,
                    "kaki_menyilang_di_depan": "footL(-0,26,-0,34) footR(0,26,-0,38)",
                    "pitch_torso_deg_max": 12, "kepala_di_atas_bahu": True,
                    "siluet_terbaca_duduk": "cek still S12/S14"},
                "jongkok_admin": {"dz": -0.52, "kaki_rata_lebar": True,
                    "lutut_menekuk_pole_depan": True, "pitch_torso_deg": 20,
                    "siluet_terbaca_jongkok": "cek still S30/S32"},
                "duduk_kursi_plastik": {"dz": -0.44, "pinggul_kontak_seat_z": 0.45,
                    "kaki_napak_lantai": True, "pitch_torso_deg_max": 12},
                "bayangan_diam_disengaja": {"alive": 0.04, "skala": 1.08,
                    "pose": "berdiri diam lengan turun kepala menunduk di rak roti",
                    "baris": [1, 24, 25, 27, 28, 29],
                    "melesat_tembok": "baris1+29 TRANSLASI cepat menembus rak roti ke tembok kanan skala tinggi TETAP + stretch searah gerak (QC19 anti menyusut); rak_roti tidak di-AABB shot itu",
                    "clearance_sosok": "raka-sosok S24-29 root >=1,26m clearance permukaan >=0,70m, tangan turun tidak menempel (QC19)"},
                "identitas_tokoh": "raka seragam merah+topi merah+nametag; teman kuning+lanyard idcard; tamu1 hijab magenta+rok ungu; tamu2 hijau; tamu3 biru; tamu4 oranye+topi; tamu5 teal+rok rambut panjang; bayangan siluet hitam tinggi",
                "mocap_tracks": {"raka": "walk / run_b fase 0,22",
                    "teman": "walk_slow", "tamu": "walk/walk_slow fase beda",
                    "lari_tamu": "run_a fase 0,13/0,71 + run_b fase 0,47 cycle 1,62-1,78",
                    "kredit": "Gerakan: CMU Graphics Lab Motion Capture Database"},
                "lampu_depan": "sign+canopy nyala baris2-8, dimatikan baris9, mati baris9-33",
                "kasir_meja_kursi": "kontak kerja/duduk disengaja, bukan AABB perabot",
                "pintu": "pintu kaca geser buka baris5/6/7/17/23, bergetar baris15-16 DI FRAME S16; pintu WC bukaan dinding nyata, buka baris13 (teman masuk) + terbuka penuh baris31 (teman keluar dari interior)"}}
for idx, sh in enumerate(SHOTS):
    f0, f1 = shot_frames(sh)
    sh["f0"], sh["f1"] = f0, f1
    visible = {c["name"] for c in sh["chars"]}
    for name, c in CH.items():
        objs = [c["rig"], c["body"]] + list(c["blobs"].values()) + \
               [p for p in c["props"] if p.name not in own_vis]
        set_vis(objs, name in visible, f0); set_vis(objs, name in visible, f1)
    for gname, objs in PROP_GROUPS.items():
        set_vis(objs, gname in sh["props"], f0); set_vis(objs, gname in sh["props"], f1)
    for spec in sh["chars"]:
        sample_char(spec, sh, f0, f1)
    var = VARIANTS[sh["lights"]]
    for lname, lo in LIGHTS.items():
        for fr in (f0, f1):
            lo.data.energy = var[lname]; lo.data.keyframe_insert("energy", frame=fr)
    # v8: jalur kamera multi-key (pan mengikuti dash S29, push
    # cepat S30) — interp smoother antar key (frac, cam, tgt).
    CAM_KEYS = {
        1: [(0.0, (0.10, 0.15, 1.62), (2.65, 2.90, 1.00)),
            (0.16, (0.14, 0.20, 1.62), (3.05, 1.90, 0.98)),
            (0.30, (0.20, 0.24, 1.62), (3.15, 1.55, 0.98)),
            (0.52, (0.38, 0.28, 1.60), (2.45, 3.55, 1.00)),
            (1.0, (0.55, 0.30, 1.58), (2.30, 4.20, 1.00))],
        # v9: kamera SW LEBAR diam-nyaris: raka (1,79,2,39) DAN
        # bidang tembok tembus (4,0,1,0) dua-duanya in-frame selama
        # dash+clipping; sesudah hilang target geser pelan ke raka
        # yang berbalik bertahap f3917-3965 — tak ada frame tembok
        # kosong, berbalik tidak di luar layar (QC v8).
        29: [(0.0, (0.15, 0.20, 1.66), (2.70, 2.40, 0.98)),
             (0.30, (0.08, 0.26, 1.66), (2.95, 1.90, 0.96)),
             (0.50, (0.05, 0.28, 1.66), (3.05, 1.60, 0.96)),
             (0.72, (0.45, 0.18, 1.62), (2.20, 2.20, 0.95)),
             (1.0, (0.85, 0.18, 1.60), (2.05, 2.35, 0.90))],
        30: [(0.0, (1.05, 0.45, 1.55), (-0.90, 1.90, 0.85)),
             (0.22, (-0.05, 1.02, 1.05), (-2.50, 1.96, 0.58)),
             (0.45, (-0.70, 1.08, 0.66), (-2.72, 1.94, 0.50)),
             (1.0, (-0.78, 1.14, 0.62), (-2.72, 1.94, 0.50))],
    }
    cam_frame_set = set(range(f0, f1 + 1, 2)) | {f0, f1}
    if sh["line"] == 29:
        cam_frame_set |= set(range(peak_frame - 4, peak_frame + 10))
    _static_cam = Vector(sh["cam"][0]) == Vector(sh["cam"][1])
    _drift_amp = 0.55 if sh["line"] == 28 else (0.0 if sh["line"] == 29 else (1.0 if _static_cam else 0.35))  # v5 S28 drift tipis anti freeze
    for fr in sorted(cam_frame_set):
        t = (fr - f0) / max(1, f1 - f0)
        if sh["line"] in CAM_KEYS:
            _ck = CAM_KEYS[sh["line"]]
            _i = max(0, min(len(_ck) - 2,
                            next((j for j in range(len(_ck) - 1)
                                  if _ck[j][0] <= t <= _ck[j + 1][0]),
                                 len(_ck) - 2)))
            _u = smoother((t - _ck[_i][0]) / max(1e-6, _ck[_i + 1][0] - _ck[_i][0]))
            cp = Vector(_ck[_i][1]).lerp(Vector(_ck[_i + 1][1]), _u)
            tp = Vector(_ck[_i][2]).lerp(Vector(_ck[_i + 1][2]), _u)
        else:
            cp = Vector(sh["cam"][0]).lerp(Vector(sh["cam"][1]), smoother(t))
            tp = Vector(sh["tgt"][0]).lerp(Vector(sh["tgt"][1]), smoother(t))
        _dr = MOT.camera_drift(fr, sh["line"] * 17, _drift_amp)
        cp += Vector(_dr); tp += Vector((_dr[0] * 0.5, _dr[1] * 0.5, _dr[2] * 0.5))
        if sh["line"] == 29 and peak_frame - 4 <= fr <= peak_frame + 9:
            # v5 jolt jumpscare HALUS: envelope sine 14 frame, puncak di
            # peak_frame, kecepatan naik/turun dari ~0 (QC v4 snap f3919-21)
            _u = (fr - (peak_frame - 4)) / 13.0
            _env = math.sin(math.pi * _u) ** 2
            _osc = math.sin(2 * math.pi * _u * 1.5)
            cp += Vector((0.026 * _env * _osc, -0.018 * _env, -0.032 * _env))
            tp += Vector((-0.018 * _env, 0, 0.024 * _env))
        cam.location = cp
        cam.rotation_euler = (tp - cp).to_track_quat('-Z', 'Y').to_euler()
        cam.keyframe_insert("location", frame=fr)
        cam.keyframe_insert("rotation_euler", frame=fr)
        focus_e.location = tp
        focus_e.keyframe_insert("location", frame=fr)
    cam_data.lens = sh["lens"]
    cam_data.keyframe_insert("lens", frame=f0)
    shot_rows.append((idx + 1, sh["line"], f0, f1, sh["lens"], sh["desc"]))
    mchars, mwalk = [], []
    for spec in sh["chars"]:
        kfs = []
        nseg = 14
        for j in range(nseg + 1):
            frac = j / nseg
            pos, yaw, _t, _p, _d, _sl, _si, _inf = spec_state(spec, frac, (f1 - f0) / FPS)
            kfs.append([f0 + int(round(frac * (f1 - f0))), round(pos.x, 3), round(pos.y, 3)])
        mchars.append({"name": spec["name"], "radius": RADIUS[spec["name"]], "keyframes": kfs})
        if spec["walk"]:
            for a, b in zip(spec["keys"], spec["keys"][1:]):
                dx, dy = b[1][0] - a[1][0], b[1][1] - a[1][1]
                if math.hypot(dx, dy) > 0.15:
                    _trav = math.degrees(math.atan2(dx, -dy))
                    _diff = ((a[2] + b[2]) / 2 - _trav + 180.0) % 360.0 - 180.0
                    mwalk.append({"name": spec["name"], "track": spec.get("track", "walk"),
                                  "phase0": spec.get("phase0", 0.0),
                                  "facing_deg": round(_trav + max(-12.0, min(12.0, _diff)), 1),
                                  "travel_deg": round(_trav, 1)})
    manifest["subshots"].append({
        "id": f"S{idx+1:02d}_L{sh['line']:02d}", "frames": [f0, f1],
        "characters": mchars,
        "furniture": [{"name": n, "aabb": list(a)} for n, a in sh["furn"]],
        "walk": mwalk,
        "still": f"stills/shot_{idx+1:02d}_line{sh['line']:02d}.png"})

def line_frames(n):
    return line_start[n - 1], line_end[n - 1]

# --- pintu kaca geser: terbuka saat tokoh lewat, tertutup selain
# itu; jitter kecil baris15-16 (ledakan). Hold f0+f1 tiap baris.
DOOR_OPEN = {5: 0.55, 6: 0.35, 13: 0.0, 17: 0.45, 23: 0.85, 30: 0.0}
for ln in range(1, 34):
    a, b = line_frames(ln)
    open_amt = 0.62 if ln in (5, 23) else (0.45 if ln in (6, 7, 17) else 0.0)
    for fr, amt in ((a, 0.0 if ln in (5, 23) else open_amt),
                    (a + int(0.35 * (b - a)), open_amt),
                    (a + int(0.75 * (b - a)), open_amt),
                    (b, open_amt if ln in (5, 6, 7, 17) else 0.0)):
        door_l.location.x = -0.36 - amt; door_r.location.x = 0.36 + amt
        door_l.keyframe_insert("location", frame=fr)
        door_r.keyframe_insert("location", frame=fr)
for ln in (15, 16):  # pintu kaca ikut bergetar ledakan
    a, b = line_frames(ln)
    for fr in range(a, b + 1, 2):
        t = (fr - a) / FPS
        jx = 0.040 * math.sin(t * 55) * math.exp(-t * 0.9)  # getar pintu kaca TERBACA di frame S16 (QC19)
        door_l.location.x = -0.36 + jx; door_r.location.x = 0.36 - jx
        door_l.keyframe_insert("location", frame=fr)
        door_r.keyframe_insert("location", frame=fr)
# --- almari besi bergetar baris15-16, diam selain itu (hold)
_almari_x0 = {o.name: o.location.x for o in almari_parts}
for ln in range(1, 34):
    a, b = line_frames(ln)
    if ln in (15, 16):
        for fr in range(a, b + 1, 2):
            t = (fr - a) / FPS
            jx = 0.032 * math.sin(t * 48) * math.exp(-t * 0.9)
            for o in almari_parts:
                o.location.x = _almari_x0[o.name] + jx
                o.keyframe_insert("location", frame=fr)
    else:
        for fr in (a, b):
            for o in almari_parts:
                o.location.x = _almari_x0[o.name]
                o.keyframe_insert("location", frame=fr)
# --- pintu WC: engsel kusen barat (2,24,7,0), buka +82deg ke dalam;
# baris13 teman mendorong masuk, baris31 TERBUKA PENUH sepanjang shot
# (teman keluar dari interior nyata; pintu tidak menutup sendiri QC19)
for ln in range(1, 34):
    a, b = line_frames(ln)
    if ln == 13:
        keys = ((a, 0), (a + int(0.52 * (b - a)), 0),
                (a + int(0.74 * (b - a)), 82), (b, 82))
    elif ln == 31:
        keys = ((a, 82), (b, 82))
    else:
        keys = ((a, 0), (b, 0))
    for fr, deg in keys:
        _a = math.radians(deg)
        wc_door.rotation_euler = (0, 0, _a)
        wc_door.location = (2.24 + 0.38 * math.cos(_a),
                            7.0 + 0.38 * math.sin(_a), 1.05)
        wc_door.keyframe_insert("rotation_euler", frame=fr)
        wc_door.keyframe_insert("location", frame=fr)
# --- lampu depan sign+canopy: nyala s.d. baris8, padam baris9+
_sign_mat = M["sign_lamp"].node_tree.nodes["Principled BSDF"]
for ln in range(1, 34):
    a, b = line_frames(ln)
    if ln < 9:
        seq = ((a, 2.6), (b, 2.6))
    elif ln == 9:
        seq = ((a, 2.6), (a + int(0.42 * (b - a)), 2.6),
               (a + int(0.48 * (b - a)), 0.0), (b, 0.0))
    else:
        seq = ((a, 0.0), (b, 0.0))
    for fr, es in seq:
        _sign_mat.inputs["Emission Strength"].default_value = es
        _sign_mat.inputs["Emission Strength"].keyframe_insert("default_value", frame=fr)
# --- kendaraan: mobil tamu parkir diam (hold tiap baris, anti
# meluncur sendiri), pergi baris19; lalu-lalang hanya baris11
for ln in range(1, 34):
    a, b = line_frames(ln)
    if ln == 19:
        seq = ((a, (-4.30, -4.35), 90), (a + int(0.35 * (b - a)), (-5.4, -5.1), 82),
               (a + int(0.72 * (b - a)), (-7.8, -7.30), 90),
               (b, (-10.8, -7.55), 90))
    elif ln > 19:
        seq = ((a, (-10.8, -7.55), 90), (b, (-10.8, -7.55), 90))
    else:
        seq = ((a, (-4.30, -4.35), 90), (b, (-4.30, -4.35), 90))
    for fr, (vx, vy), vyaw in seq:
        mobil_tamu.location = (vx, vy, 0)
        mobil_tamu.rotation_euler = (0, 0, math.radians(vyaw))
        mobil_tamu.keyframe_insert("location", frame=fr)
        mobil_tamu.keyframe_insert("rotation_euler", frame=fr)
for ln in range(1, 34):
    a, b = line_frames(ln)
    if ln == 11:
        mseq = ((a, (-13, -7.45)), (b, (13, -7.45)))
        cseq = ((a, (14, -8.95)), (b, (-14, -8.95)))
    else:
        mseq = ((a, (-13, -7.45)), (b, (-13, -7.45)))
        cseq = ((a, (14, -8.95)), (b, (14, -8.95)))
    for fr, (vx, vy) in mseq:
        motor_lalu.location = (vx, vy, 0)
        motor_lalu.keyframe_insert("location", frame=fr)
    for fr, (vx, vy) in cseq:
        mobil_lalu.location = (vx, vy, 0)
        mobil_lalu.keyframe_insert("location", frame=fr)
# --- anjing HIDUP v6 (QC v5 napas/bob/flop tak terbaca): badan +
# dada mengembang napas besar, bob badan, kepala pitch/yaw lolong,
# rahang, telinga flop besar berfase, ekor wag, kaki step gelisah
# bergantian, geser berat; meredup baris22.
for ln in range(1, 34):
    a, b = line_frames(ln)
    for fr in sorted(set(range(a, b + 1, 2)) | ({b} if ln in (20, 21) else set())):
        # v9: key di frame TERAKHIR S20/S21 — tanpa ini f2918 hasil
        # interp ke key baris22 (t reset, dada kempis pop 1 frame,
        # QC v8 ringan). Napas halus sampai cut.
        t = (fr - a) / FPS
        if ln in (20, 21):
            k = 1.0
            pitch = -0.52 + 0.18 * math.sin(t * 2.6) + 0.06 * math.sin(t * 5.3)
            yaw = 0.18 * math.sin(t * 1.7)
            jaw = 0.38 + 0.24 * (0.5 + 0.5 * math.sin(t * 2.6 - 0.6))
        elif ln == 22:
            k = max(0.0, 1.0 - (fr - a) / max(1, b - a))
            pitch = -0.50 * k - 0.05; yaw = 0.12 * math.sin(t * 1.4) * k
            jaw = 0.30 * k
        else:
            k = 0.25; pitch = 0.06 * math.sin(t * 0.9); yaw = 0.18 * math.sin(t * 0.6)
            jaw = 0.05 + 0.03 * math.sin(t * 1.1)
        dog_head.rotation_euler = (pitch, 0, yaw)
        dog_head.keyframe_insert("rotation_euler", frame=fr)
        dog_jaw.rotation_euler = (jaw, 0, 0)
        dog_jaw.keyframe_insert("rotation_euler", frame=fr)
        dog_tail.rotation_euler = (0.10 * math.sin(t * 3.1), 0,
                                   (0.55 if ln in (20, 21) else 0.35) * math.sin(t * (5.2 if ln in (20, 21) else 3.4)))
        dog_tail.keyframe_insert("rotation_euler", frame=fr)
        for _i, _eg in enumerate(dog_ears):  # v7 flop TERBACA (QC v6 sangat lemah)
            _eg.rotation_euler = (0.72 * math.sin(t * 2.6 - _i * 1.1) * (0.35 + k),
                                  0, (0.42 if _i == 0 else -0.42) * math.sin(t * 1.9 + _i * 1.4) * (0.4 + k))
            _eg.keyframe_insert("rotation_euler", frame=fr)
        # napas v8 QC v7: frekuensi NAPAS 3,9 rad/dtk BEDA dari
        # bob/step lolong 2,6 -> dada terbaca terpisah dari bob.
        # Dada putih menonjol mengembang +-30% lebar + maju 2,5cm;
        # badan ikut +-10%/+-13% (bukan telur skala tetap).
        _br = math.sin(t * 2.6 - 0.4) * (0.35 + 0.65 * k)
        _br2 = math.sin(t * 3.9 - 0.4) * (0.35 + 0.65 * k)
        dog_body.scale = (1.0 + 0.10 * _br2, 1.0 + 0.04 * _br2, 1.0 + 0.13 * _br2)
        dog_body.keyframe_insert("scale", frame=fr)
        dog_chest.scale = (1.0 + 0.30 * _br2, 1.0 + 0.18 * _br2, 1.0 + 0.20 * _br2)
        dog_chest.keyframe_insert("scale", frame=fr)
        dog_chest.location = (0, -0.315 - 0.022 * _br2, 0.54 + 0.008 * _br2)
        dog_chest.keyframe_insert("location", frame=fr)
        # kaki step gelisah bergantian (depan dominan, belakang kecil)
        for _i, _lg in enumerate(dog_legs):
            _ph = (0.0, math.pi, math.pi * 0.8, math.pi * 1.8)[_i]
            _amp = (0.34 if _i < 2 else 0.20) * k  # v7 langkah/tumpuan terbaca
            _sw = math.sin(t * 2.6 + _ph)
            _lg.rotation_euler = (_amp * _sw, 0, 0)
            _lg.keyframe_insert("rotation_euler", frame=fr)
            _bx, _by, _bz = DOG_LEG_BASE[_i]
            _lg.location = (_bx, _by + 0.025 * _sw * k,
                            _bz + 0.045 * max(0.0, _sw) * k)  # paw terangkat bergantian
            _lg.keyframe_insert("location", frame=fr)
        # v7 bob badan TERBACA: z +-6cm + sway x8cm sinkron lolong
        dog.location = (-2.35 + 0.08 * math.sin(t * 1.3), -11.70 + 0.05 * math.sin(t * 1.7),
                        0.060 * abs(math.sin(t * 2.6)) * k + 0.020 * _br)
        dog.rotation_euler = (0.075 * math.sin(t * 2.6) * k, 0.05 * math.sin(t * 1.7) * k,
                              math.pi - 0.92 + 0.10 * math.sin(t * 1.3))
        dog.keyframe_insert("location", frame=fr)
        dog.keyframe_insert("rotation_euler", frame=fr)
# --- bayangan MELESAT baris1+29 v13: kompensasi skala k=(jarak/
# jarak_ref)^EXP supaya tinggi sosok di layar KONSTAN selama dash+
# clipping tembok (diukur piksel strip lokal, EXP dituning stills).
_bay_rig = CH["bayangan"]["rig"]; _bay_s = CH["bayangan"]["scale"]
_DASH_PATHS = {
    1: ([(1, (2.76, 3.31)), (24, (2.80, 3.28)), (32, (3.08, 1.72)),
         (36, (3.42, 1.14)), (47, (4.28, 1.02)), (53, (4.62, 1.00))], 32,
        [(0.0, (0.10, 0.15)), (0.22, (0.16, 0.20)), (0.42, (0.32, 0.26)),
         (1.0, (0.55, 0.30))]),
    29: ([(3855, (2.76, 3.31)), (3897, (2.80, 3.28)), (3905, (3.08, 1.72)),
          (3909, (3.42, 1.14)), (3920, (4.28, 1.02)), (3926, (4.62, 1.00))], 3905,
         [(0.0, (0.15, 0.20)), (0.30, (0.08, 0.26)), (0.50, (0.05, 0.28)),
          (0.72, (0.45, 0.18)), (1.0, (0.85, 0.18))]),
}
_DASH_EXP = 0.80
for ln in range(1, 34):
    a, b = line_frames(ln)
    if ln not in _DASH_PATHS:
        for fr in (a, b):
            _bay_rig.scale = (_bay_s, _bay_s, _bay_s)
            _bay_rig.keyframe_insert("scale", frame=fr)
        continue
    _path, _fref, _camk = _DASH_PATHS[ln]
    def _pos_at(fr, _path=_path):
        if fr <= _path[0][0]: return _path[0][1]
        for (f0p, p0), (f1p, p1) in zip(_path, _path[1:]):
            if fr <= f1p:
                u = (fr - f0p) / (f1p - f0p)
                return (p0[0] + u * (p1[0] - p0[0]), p0[1] + u * (p1[1] - p0[1]))
        return _path[-1][1]
    def _cam_at(fr, _camk=_camk, a=a, b=b):
        t = (fr - a) / max(1, b - a)
        for (t0, c0), (t1, c1) in zip(_camk, _camk[1:]):
            if t <= t1:
                u = smoother((t - t0) / max(1e-6, t1 - t0))
                return (c0[0] + u * (c1[0] - c0[0]), c0[1] + u * (c1[1] - c0[1]))
        return _camk[-1][1]
    def _dist(fr):
        px, py = _pos_at(fr); cx, cy = _cam_at(fr)
        return math.hypot(px - cx, py - cy)
    _dref = _dist(_fref)
    _fstart = _path[1][0]
    for fr in range(a, b + 1):
        k = (_dist(fr) / _dref) ** _DASH_EXP if fr >= _fstart else 1.0
        _bay_rig.scale = (_bay_s * k, _bay_s * k, _bay_s * k)
        _bay_rig.keyframe_insert("scale", frame=fr)
    print(f"S{ln} scale-comp k:", [round((_dist(f) / _dref) ** _DASH_EXP, 3)
          for f in (_fref, _path[-2][0], _path[-1][0] - 2, _path[-1][0])])
# --- bayangan tembus tembok v13b: dissolve alpha progresif
# 10 frame sambil meluncur mundur masuk bidang tembok (badan utuh,
# tanpa sliver/kepala terlepas clipping fisik QC v12/v13-strip).
# Hilang penuh S01 f50, S29 f3921 (sinkron peak f3919-3922).
_BAY_ALPHA_KEYS = [(1, 1.0), (38, 1.0), (50, 0.0), (3190, 0.0),
                   (3191, 1.0), (3910, 1.0), (3921, 0.0), (4655, 0.0)]
_bay_mats = []
for _o in [CH["bayangan"]["body"]] + list(CH["bayangan"]["blobs"].values()):
    for _m in _o.data.materials:
        if _m and _m not in _bay_mats:
            _bay_mats.append(_m)
for _m in _bay_mats:
    _m.blend_method = "BLEND"
    _base_a = 0.38 if _m.name.startswith("blob_") else 1.0
    for _n in _m.node_tree.nodes:
        if _n.type == "BSDF_PRINCIPLED":
            _inp = _n.inputs["Alpha"]
            for _fr, _a in _BAY_ALPHA_KEYS:
                _inp.default_value = _a * _base_a
                _inp.keyframe_insert("default_value", frame=_fr)
print("bayangan alpha dissolve keys", _BAY_ALPHA_KEYS, "mats", len(_bay_mats))
# --- ponsel v13 (QC v12 bilah putih edge-on S12/S15/S26, slab S14):
# pusat di titik tengah tangan dunia TERUKUR (offset kecil), bidang
# HP diputar 0,55 rad thd sumbu badan (3/4 ke kamera, tak pernah
# edge-on), tepi HP kontak kedua tangan. S15 tangan kiri saja
# (kanan flail kaget). Sinus prop <=0,2 Hz anti-sekalor.
_PHONE_STATS = []
_PHONE_ROT = {12: -0.55, 14: 0.55, 15: -0.55, 26: 0.55}
for ln in range(1, 34):
    a, b = line_frames(ln)
    for fr in sorted(set(range(a, b + 1, 2)) | {b}):
        t = (fr - a) / FPS
        if ln in (12, 14, 15, 26):
            scene.frame_set(fr); bpy.context.view_layer.update()
            _rig = CH["raka"]["rig"]
            _hl = _rig.matrix_world @ _rig.pose.bones["hand_L"].head
            _hr = _rig.matrix_world @ _rig.pose.bones["hand_R"].head
            _f = (_rig.matrix_world.to_3x3() @ Vector((0, -1, 0)))
            _f.z = 0; _f.normalize()
            _up = Vector((0, 0, 1))
            _tilt = (0.50 if ln in (12, 14, 15) else 0.42) + 0.03 * math.sin(t * 1.1)
            _pz = (_up * math.cos(_tilt) + _f * math.sin(_tilt)).normalized()
            _px = Vector((_f.y, -_f.x, 0)).normalized()
            _py = _pz.cross(_px).normalized()
            _px = _py.cross(_pz).normalized()
            _ca, _sa = math.cos(_PHONE_ROT[ln]), math.sin(_PHONE_ROT[ln])
            _px, _py = _px * _ca + _py * _sa, _py * _ca - _px * _sa
            if ln == 15:
                _ctr = _hl + _px * 0.045 + _pz * 0.030 + _py * 0.010
            else:
                _ctr = (_hl + _hr) / 2 + _pz * 0.020 + _py * 0.010
            loc = tuple(_ctr)
            _m = Matrix((_px, _py, _pz)).transposed().to_4x4()
            rot = tuple(_m.to_euler())
            _PHONE_STATS.append((ln, fr, round((_hl - _hr).length, 3),
                                 round((_ctr - _hl).length, 3),
                                 round((_ctr - _hr).length, 3), round(_ctr.z, 2)))
        else:
            loc, rot = (-2.845, 2.20, 0.40), (math.radians(-28), 0, math.radians(180))
        phone.location = loc; phone.rotation_euler = rot
        phone.keyframe_insert("location", frame=fr)
        phone.keyframe_insert("rotation_euler", frame=fr)
for _ln in (12, 14, 15, 26):
    _rows = [r for r in _PHONE_STATS if r[0] == _ln]
    print(f"PHONE S{_ln} handgap/ctrL/ctrR/z sampel:", _rows[::max(1, len(_rows)//5)][:6])
# --- jam dinding dikunci timeline cerita: sore 19:00 -> shift
# 22:55 -> ramai 23:05 -> sepi 00:20 -> jam satu 01:00 persis
# baris8 -> ledakan 01:09 -> puncak 01:18 -> penutup 01:22.
# Di dalam shot jarum maju waktu riil saja.
CLOCK = {1: (1, 18), 2: (1, 0), 3: (19, 0), 4: (19, 5),
         5: (22, 55), 6: (23, 5), 7: (0, 20), 8: (1, 0),
         9: (1, 2), 10: (1, 3), 11: (1, 4), 12: (1, 6),
         13: (1, 7), 14: (1, 8), 15: (1, 9), 16: (1, 9),
         17: (1, 9), 18: (1, 10), 19: (1, 11), 20: (1, 12),
         21: (1, 13), 22: (1, 14), 23: (1, 15), 24: (1, 16),
         25: (1, 16), 26: (1, 17), 27: (1, 17), 28: (1, 18),
         29: (1, 18), 30: (1, 19), 31: (1, 20), 32: (1, 21),
         33: (1, 22)}
manifest["clock_timeline"] = {str(k): f"{v[0]:02d}:{v[1]:02d}" for k, v in CLOCK.items()}
for ln, (hh, mm) in CLOCK.items():
    a, b = line_frames(ln)
    for fr, m2 in ((a, mm), (b, mm + (b - a) / FPS / 60.0)):
        clock1_h.rotation_euler = (0, -math.radians(((hh % 12) + m2 / 60) * 30), 0)
        clock1_h.keyframe_insert("rotation_euler", frame=fr)
        clock1_m.rotation_euler = (0, -math.radians(m2 * 6), 0)
        clock1_m.keyframe_insert("rotation_euler", frame=fr)
# kedip tiap frame sine (bayangan mata terbuka diam: kedip sangat jarang)
for i, (name, c) in enumerate(CH.items()):
    kb = c["kb"]
    if "blink" not in kb: continue
    period = 240 if name == "bayangan" else 78 + (i * 29) % 48
    for fr in range(1, FEND + 1):
        kb["blink"].value = MOT.blink_value(fr, period, 40 + i * 23)
        kb["blink"].keyframe_insert("value", frame=fr)
_shot_ends = {sh["f1"] for sh in SHOTS}
_linear_owners = {"cam", "focus"}
for _c in CH.values():
    _linear_owners |= {_c["rig"].name, _c["body"].name}
    _linear_owners |= {o.name for o in _c["ft"].values()}
    _linear_owners |= {o.name for o in _c["pole"].values()}
    _linear_owners |= {o.name for o in _c["blobs"].values()}
_owner_actions = []
for _o in bpy.data.objects:
    if _o.animation_data and _o.animation_data.action:
        _owner_actions.append((_o.name, _o.animation_data.action))
for _c in CH.values():
    _sk = _c["body"].data.shape_keys
    if _sk and _sk.animation_data and _sk.animation_data.action:
        _owner_actions.append((_c["body"].name, _sk.animation_data.action))
_seen_actions = set()
for _owner, act in _owner_actions:
    if (act.name, _owner) in _seen_actions:
        continue
    _seen_actions.add((act.name, _owner))
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            if ('hide_' in fc.data_path or fc.data_path == 'lens'
                    or fc.data_path == 'energy'
                    or round(kp.co.x) in _shot_ends):
                kp.interpolation = 'CONSTANT'
            elif _owner in _linear_owners or fc.data_path.startswith('pose.bones') \
                    or 'key_blocks' in fc.data_path:
                kp.interpolation = 'LINEAR'
            else:
                kp.interpolation = 'BEZIER'
            kp.handle_left_type = 'AUTO_CLAMPED'; kp.handle_right_type = 'AUTO_CLAMPED'
for act in bpy.data.actions:
    if any(act.name == a.name for _o2, a in _owner_actions):
        continue
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            if ('hide_' in fc.data_path or fc.data_path == 'lens'
                    or fc.data_path == 'energy'
                    or round(kp.co.x) in _shot_ends):
                kp.interpolation = 'CONSTANT'
            else:
                kp.interpolation = 'BEZIER'
            kp.handle_left_type = 'AUTO_CLAMPED'; kp.handle_right_type = 'AUTO_CLAMPED'

# --------------------------------------------------------------- render cfg
scene.frame_start, scene.frame_end = 1, FEND
scene.render.fps = FPS
scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.eevee.taa_render_samples = 16
scene.eevee.use_raytracing = False
try: scene.eevee.shadow_pool_size = '1024'
except Exception: pass
scene.render.use_motion_blur = False
scene.render.motion_blur_shutter = 0.25
scene.view_settings.view_transform = 'AgX'
try: scene.view_settings.look = 'Medium Contrast'
except Exception: pass
EXPOSURE = -0.02  # luma master QC19 (still target 55-78, malam terbaca)
scene.view_settings.exposure = EXPOSURE
scene.render.filepath = os.path.join(OUT, "frames", "f_")
os.makedirs(OUT, exist_ok=True)
try: bpy.ops.file.pack_all()
except Exception as e: print("pack_all:", e)
blend_path = os.path.join(OUT, "episode.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_path, compress=True)
print("SAVED", blend_path, "frames", FEND, "peak_frame", peak_frame)

with open(os.path.join(OUT, "timing-estimate.json"), "w") as fh:
    json.dump({"source": timing_src, "fps": FPS, "total_seconds": round(sum(durations), 2),
               "total_frames": FEND, "peak_frame_line29": peak_frame,
               "lines": [{"line": i + 1, "seconds": round(durations[i], 3),
                          "start_frame": line_start[i], "end_frame": line_end[i],
                          "text": LINES[i]} for i in range(33)]}, fh, indent=1, ensure_ascii=False)
with open(os.path.join(OUT, "staging-manifest.json"), "w") as fh:
    json.dump(manifest, fh, indent=1)
print("MANIFEST subshots", len(manifest["subshots"]))

notes_path = os.path.join(OUT, "BUILD-NOTES.md")
defects = "QC pending."
if os.path.exists(notes_path):
    old = open(notes_path).read()
    if "<!-- DEFECTS -->" in old:
        defects = old.split("<!-- DEFECTS -->")[1].split("<!-- /DEFECTS -->")[0].strip()
rows = "\n".join(f"| {i} | {ln} | {a}–{b} | {lens}mm | {d} |" for i, ln, a, b, lens, d in shot_rows)
with open(notes_path, "w") as fh:
    fh.write(f"""# BUILD NOTES — SMJ Kiriman 12 "Bayangan Hitam di Rak Roti"

- Build: `~/workspace/tools/blender-4.2.3/blender -b --factory-startup --python build_episode.py -- [--timing narasi/timing.json] [--stills]`
- Timing: {timing_src}; total {sum(durations):.1f}s, {FEND} frame @30fps, 1080x1920 Eevee, DOF f/6, motion blur OFF, exposure {EXPOSURE}.
- Framing Profesi Malam: papan baris2 PEKERJA MALAM / minimarket 24 jam, baris33 JAGA MALAM? / cerita di komentar — TANPA nama sumber/jaringan di teks mana pun (disamarkan). HENING baris28 (+0,6 dtk, drift kamera nol), puncak baris29 bayangan melesat masuk tembok + jolt kamera di frame **{peak_frame}** (sting audio sinkron di frame ini), satu close-up baris25 bayangan 44mm diam total (alive 0,04, sosok diam disengaja). Hook baris1 = kilas-maju melesat yang sama.
- Set utuh dua sisi+kedalaman: interior minimarket (rak gondola snack/minuman dua sisi lorong, rak ROTI dinding kanan + papan ROTI, chiller minuman menyala, kasir + register + papan KASIR, meja komputer admin + monitor, almari besi, kalender OKTOBER, jam dinding, CCTV, WC belakang kanan interior nyata tile/closet/wastafel/cermin, gudang + kardus), fasad kaca + pintu geser + sign TOKO 24 JAM + canopy, teras meja/kursi plastik + wifi, parkiran 2 motor + 1 mobil, jalan raya marka + lampu, rumah seberang 3 + pagar + anjing, pohon, bulan/bintang. Lampu depan nyala s.d. baris8, dimatikan baris9, mati seterusnya. Almari + pintu kaca bergetar baris15-16; mobil tamu pergi baris19; anjing melolong baris20-21.
- Tokoh identitas terbaca sekilas, tidak kloning: raka seragam merah + topi merah + nametag; teman seragam kuning + lanyard idcard; tamu1 perempuan hijab magenta + rok ungu; tamu2 kemeja hijau; tamu3 kaos biru; tamu4 hoodie oranye + topi; tamu5 perempuan blus teal + rok; bayangan siluet hitam tinggi skala 1,08. Skala 0,95-1,08.
- Gerak: motion v3 luwes + mocap CMU (raka walk/run_b, teman walk_slow, tamu walk/walk_slow fase beda, lari tamu run_a/run_b fase+cycle beda — anti seragam; mocap mengganti sway/bob/idle prosedural anti-mletre lateral <=55mm). Kredit deskripsi wajib: Gerakan: CMU Graphics Lab Motion Capture Database. Duduk lantai bersila dz-0,80 kaki menyilang di depan, jongkok dz-0,52 kaki rata, duduk kursi plastik dz-0,44 kontak seat. Jalan/lari searah hadap (yaw dikunci <=12deg), tolehan <=40deg.
- Palet ROTASI beda ep11 bus hijau botol/krem/marun: minimarket merah cabai + kuning kunyit + putih susu + fluorescent putih dingin, luar malam indigo + sodium; grade kaya anti-pucat.
- Jam dinding besar di fascia interior di atas pintu kaca (S08 01:00 terbaca dominan) dikunci timeline: 19:00 -> shift 22:55 -> ramai 23:05 -> sepi 00:20 -> jam satu 01:00 persis baris8 -> ledakan 01:09 -> puncak 01:18 -> penutup 01:22; hook 01:18. Di dalam shot jarum maju waktu riil saja. Tabel CLOCK di builder + manifest clock_timeline.
- IZIN: izin penulis thread Ceriwis t=3144529 WAJIB sebelum upload (sumber.md antrean ep12); builder tidak menghubungi siapa pun. Preview user + kata user tetap gerbang upload.
- Clearance terukur via staging-manifest.json + pipeline/gates/staging_gate.py (badan >=0,5m, perabot >=0,25m; kasir/meja admin/meja+kursi teras = kontak kerja/duduk disengaja bukan AABB, rak roti tidak di-AABB shot melesat baris1/29 karena sosok menembus tembok = beat supernatural). Stills konfigurasi SAMA dengan farm (shadow_off=true: use_shadow=False di stills).
- episode.blend self-contained terkompres (material prosedural). Timing di atas adalah sumber yang dipakai build ini; farm TIDAK didispatch oleh builder — dispatch hanya sesudah rebuild timing asli + gerbang staging timing itu pass + farm bebas (satu render sekali jalan).

## Sub-shot list
| # | Baris | Frame | Lensa | Kamera/aksi |
|---|---|---|---|---|
{rows}

## Known defects / QC
<!-- DEFECTS -->
{defects}
<!-- /DEFECTS -->
""")
print("NOTES + timing-estimate.json written")

if STILLS:
    sdir = os.path.join(OUT, "stills"); os.makedirs(sdir, exist_ok=True)
    scene.render.resolution_percentage = 33
    scene.eevee.taa_render_samples = 1
    scene.render.use_motion_blur = False
    for o in bpy.data.objects:
        if o.type == 'LIGHT': o.data.use_shadow = False
    try: scene.eevee.shadow_pool_size = '256'
    except Exception: pass
    _a = int(argval("--stills-from", "1")); _b = int(argval("--stills-to", "99"))
    _orig = {o.name: (o.hide_render, o.hide_viewport) for o in bpy.data.objects}
    _pick = {1: 0.08, 5: 0.55, 7: 0.45, 13: 0.85, 17: 0.85, 18: 0.45,
             19: 0.40, 23: 0.45, 29: 0.28, 30: 0.62, 31: 0.55}
    for idx, sh in enumerate(SHOTS):
        if not (_a <= idx + 1 <= _b): continue
        fr = sh["f0"] + int(_pick.get(sh["line"], 0.5) * (sh["f1"] - sh["f0"]))
        scene.frame_set(fr); bpy.context.view_layer.update()
        scene.render.filepath = os.path.join(sdir, f"shot_{idx+1:02d}_line{sh['line']:02d}.png")
        bpy.ops.render.render(write_still=True)
        print("STILL", idx + 1, "line", sh["line"], "frame", fr, flush=True)
        for o in bpy.data.objects:
            o.hide_render, o.hide_viewport = _orig[o.name]
print("BUILD DONE")
