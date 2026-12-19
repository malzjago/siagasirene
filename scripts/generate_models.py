"""
Generator Model 3D Low-Poly (.glb / glTF 2.0 Biner)
Aplikasi: "Minggir, Ada Sirene!"
Lisensi Aset Hasil: CC0 1.0 Universal (Karya Asli Tim Pengembang)

Menghasilkan 5 file .glb low-poly yang ringan untuk HP Android kelas menengah ke bawah:
1. assets/models/ambulans.glb
2. assets/models/damkar.glb
3. assets/models/polisi.glb
4. assets/models/jenazah.glb
5. assets/models/mobil-pemain.glb
"""

import json
import math
import os
import struct


class GLBBuilder:
    """Pembangun file glTF 2.0 biner (.glb) tanpa dependensi eksternal."""

    def __init__(self):
        self.materials = []
        self.material_map = {}
        self.meshes = []
        self.nodes = []
        self.buffer_views = []
        self.accessors = []
        self.bin_data = bytearray()

    def _pad4(self, data: bytes, pad_byte: bytes = b"\x00") -> bytes:
        rem = len(data) % 4
        if rem:
            return data + pad_byte * (4 - rem)
        return data

    def add_material(self, name, rgba, roughness=0.55, metallic=0.1, emissive=None):
        key = (name, tuple(rgba), roughness, metallic, tuple(emissive) if emissive else None)
        if key in self.material_map:
            return self.material_map[key]
        mat = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": list(rgba),
                "roughnessFactor": roughness,
                "metallicFactor": metallic,
            },
        }
        if emissive:
            mat["emissiveFactor"] = list(emissive)
        idx = len(self.materials)
        self.materials.append(mat)
        self.material_map[key] = idx
        return idx

    def _append_buffer(self, raw: bytes, target: int) -> int:
        # Pastikan offset 4-byte aligned
        while len(self.bin_data) % 4 != 0:
            self.bin_data.append(0)
        offset = len(self.bin_data)
        self.bin_data.extend(raw)
        bv_idx = len(self.buffer_views)
        self.buffer_views.append({
            "buffer": 0,
            "byteOffset": offset,
            "byteLength": len(raw),
            "target": target,
        })
        return bv_idx

    def add_mesh_node(self, name, positions, normals, indices, mat_idx, translation=None, rotation=None):
        pos_bytes = struct.pack(f"<{len(positions)}f", *positions)
        norm_bytes = struct.pack(f"<{len(normals)}f", *normals)
        idx_bytes = struct.pack(f"<{len(indices)}H", *indices)

        pos_bv = self._append_buffer(pos_bytes, 34962)   # ARRAY_BUFFER
        norm_bv = self._append_buffer(norm_bytes, 34962) # ARRAY_BUFFER
        idx_bv = self._append_buffer(idx_bytes, 34963)   # ELEMENT_ARRAY_BUFFER

        xs = positions[0::3]
        ys = positions[1::3]
        zs = positions[2::3]
        pos_acc = len(self.accessors)
        self.accessors.append({
            "bufferView": pos_bv,
            "componentType": 5126,  # FLOAT
            "count": len(positions) // 3,
            "type": "VEC3",
            "min": [min(xs), min(ys), min(zs)],
            "max": [max(xs), max(ys), max(zs)],
        })

        norm_acc = len(self.accessors)
        self.accessors.append({
            "bufferView": norm_bv,
            "componentType": 5126,
            "count": len(normals) // 3,
            "type": "VEC3",
        })

        idx_acc = len(self.accessors)
        self.accessors.append({
            "bufferView": idx_bv,
            "componentType": 5123,  # UNSIGNED_SHORT
            "count": len(indices),
            "type": "SCALAR",
            "min": [min(indices)],
            "max": [max(indices)],
        })

        mesh_idx = len(self.meshes)
        self.meshes.append({
            "name": name,
            "primitives": [{
                "attributes": {
                    "POSITION": pos_acc,
                    "NORMAL": norm_acc,
                },
                "indices": idx_acc,
                "material": mat_idx,
            }],
        })

        node = {"name": name, "mesh": mesh_idx}
        if translation:
            node["translation"] = list(translation)
        if rotation:
            node["rotation"] = list(rotation)
        node_idx = len(self.nodes)
        self.nodes.append(node)
        return node_idx

    def add_box(self, name, size, pos, mat_idx):
        """Membuat kotak 3D ber-normal rata."""
        sx, sy, sz = size[0] / 2.0, size[1] / 2.0, size[2] / 2.0
        faces = [
            # (+X) kanan
            ((sx, -sy, sz), (sx, -sy, -sz), (sx, sy, -sz), (sx, sy, sz), (1, 0, 0)),
            # (-X) kiri
            ((-sx, -sy, -sz), (-sx, -sy, sz), (-sx, sy, sz), (-sx, sy, -sz), (-1, 0, 0)),
            # (+Y) atas
            ((-sx, sy, sz), (sx, sy, sz), (sx, sy, -sz), (-sx, sy, -sz), (0, 1, 0)),
            # (-Y) bawah
            ((-sx, -sy, -sz), (sx, -sy, -sz), (sx, -sy, sz), (-sx, -sy, sz), (0, -1, 0)),
            # (+Z) depan
            ((-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz), (0, 0, 1)),
            # (-Z) belakang
            ((sx, -sy, -sz), (-sx, -sy, -sz), (-sx, sy, -sz), (sx, sy, -sz), (0, 0, -1)),
        ]
        positions, normals, indices = [], [], []
        for i, (v0, v1, v2, v3, n) in enumerate(faces):
            base = i * 4
            for v in (v0, v1, v2, v3):
                positions.extend(v)
                normals.extend(n)
            indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])
        return self.add_mesh_node(name, positions, normals, indices, mat_idx, translation=pos)

    def add_cylinder(self, name, radius, height, pos, mat_idx, segments=14, axis="x"):
        """Membuat silinder low-poly (cocok untuk roda, lampu rotator, dan tangki)."""
        half = height / 2.0
        positions, normals, indices = [], [], []

        def to_axis(x, y, z):
            # Default sumbu silinder adalah Y (tinggi sepanjang Y, lingkaran di XZ)
            if axis == "x":
                return (y, x, z)
            if axis == "z":
                return (x, z, y)
            return (x, y, z)

        # Dinding samping
        for i in range(segments):
            a0 = 2.0 * math.pi * i / segments
            a1 = 2.0 * math.pi * (i + 1) / segments
            c0, s0 = math.cos(a0), math.sin(a0)
            c1, s1 = math.cos(a1), math.sin(a1)
            base = len(positions) // 3
            pts = [
                (radius * c0, -half, radius * s0),
                (radius * c1, -half, radius * s1),
                (radius * c1, half, radius * s1),
                (radius * c0, half, radius * s0),
            ]
            nrms = [
                (c0, 0.0, s0),
                (c1, 0.0, s1),
                (c1, 0.0, s1),
                (c0, 0.0, s0),
            ]
            for p, n in zip(pts, nrms):
                positions.extend(to_axis(*p))
                normals.extend(to_axis(*n))
            indices.extend([base, base + 2, base + 1, base, base + 3, base + 2])

        # Tutup atas (+half) dan tutup bawah (-half)
        for sign in (1.0, -1.0):
            center_idx = len(positions) // 3
            positions.extend(to_axis(0.0, sign * half, 0.0))
            normals.extend(to_axis(0.0, sign, 0.0))
            ring_start = len(positions) // 3
            for i in range(segments):
                a = 2.0 * math.pi * i / segments
                positions.extend(to_axis(radius * math.cos(a), sign * half, radius * math.sin(a)))
                normals.extend(to_axis(0.0, sign, 0.0))
            for i in range(segments):
                nxt = (i + 1) % segments
                if sign > 0:
                    indices.extend([center_idx, ring_start + nxt, ring_start + i])
                else:
                    indices.extend([center_idx, ring_start + i, ring_start + nxt])

        return self.add_mesh_node(name, positions, normals, indices, mat_idx, translation=pos)

    def save(self, filepath):
        while len(self.bin_data) % 4 != 0:
            self.bin_data.append(0)

        root_node = {
            "name": "kendaraan_root",
            "children": list(range(len(self.nodes))),
        }
        root_idx = len(self.nodes)
        all_nodes = self.nodes + [root_node]

        gltf = {
            "asset": {
                "version": "2.0",
                "generator": "Minggir Ada Sirene! Low-Poly GLB Builder (CC0)",
            },
            "scene": 0,
            "scenes": [{"name": "Scene", "nodes": [root_idx]}],
            "nodes": all_nodes,
            "meshes": self.meshes,
            "materials": self.materials,
            "bufferViews": self.buffer_views,
            "accessors": self.accessors,
            "buffers": [{"byteLength": len(self.bin_data)}],
        }

        json_bytes = self._pad4(json.dumps(gltf, separators=(",", ":")).encode("utf-8"), b" ")
        bin_bytes = bytes(self.bin_data)

        total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_bytes)
        header = struct.pack("<4sII", b"glTF", 2, total_len)
        json_chunk = struct.pack("<I4s", len(json_bytes), b"JSON") + json_bytes
        bin_chunk = struct.pack("<I4s", len(bin_bytes), b"BIN\x00") + bin_bytes

        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "wb") as f:
            f.write(header + json_chunk + bin_chunk)
        return total_len


def add_wheels(b, mat_tire, mat_rim, z_positions, x_offset=0.96, radius=0.38, width=0.26):
    """Menambahkan 4 roda bervelg perak rapi."""
    idx = 1
    for z in z_positions:
        for side, sx in (("kiri", -x_offset), ("kanan", x_offset)):
            b.add_cylinder(f"roda_{idx}_{side}", radius, width, (sx, radius, z), mat_tire, segments=14, axis="x")
            b.add_cylinder(f"velg_{idx}_{side}", radius * 0.54, width + 0.03, (sx, radius, z), mat_rim, segments=10, axis="x")
            idx += 1


def add_standard_lights_and_bumpers(b, width, z_front, z_back, y_bumper=0.38):
    mat_bumper = b.add_material("bumper_gelap", [0.16, 0.19, 0.24, 1.0], roughness=0.75)
    mat_headlight = b.add_material("lampu_depan", [1.0, 0.96, 0.72, 1.0], roughness=0.2, emissive=[0.75, 0.70, 0.35])
    mat_taillight = b.add_material("lampu_belakang", [0.92, 0.14, 0.16, 1.0], roughness=0.25, emissive=[0.5, 0.05, 0.05])
    mat_grille = b.add_material("grille", [0.11, 0.13, 0.17, 1.0], roughness=0.8)

    b.add_box("bumper_depan", (width + 0.08, 0.24, 0.18), (0, y_bumper, z_front + 0.05), mat_bumper)
    b.add_box("bumper_belakang", (width + 0.08, 0.24, 0.18), (0, y_bumper, z_back - 0.05), mat_bumper)
    b.add_box("grille_depan", (width * 0.48, 0.22, 0.06), (0, y_bumper + 0.28, z_front + 0.02), mat_grille)

    hx = width * 0.36
    b.add_box("lampu_depan_kiri", (0.32, 0.18, 0.08), (-hx, y_bumper + 0.28, z_front + 0.03), mat_headlight)
    b.add_box("lampu_depan_kanan", (0.32, 0.18, 0.08), (hx, y_bumper + 0.28, z_front + 0.03), mat_headlight)
    b.add_box("lampu_belakang_kiri", (0.30, 0.20, 0.08), (-hx, y_bumper + 0.30, z_back - 0.03), mat_taillight)
    b.add_box("lampu_belakang_kanan", (0.30, 0.20, 0.08), (hx, y_bumper + 0.30, z_back - 0.03), mat_taillight)


def build_ambulans(path):
    b = GLBBuilder()
    white = b.add_material("putih_ambulans", [0.97, 0.98, 1.0, 1.0], roughness=0.38)
    red = b.add_material("merah_medis", [0.89, 0.15, 0.18, 1.0], roughness=0.35)
    glass = b.add_material("kaca_biru", [0.55, 0.80, 0.95, 1.0], roughness=0.15, metallic=0.25)
    dark = b.add_material("abu_gelap", [0.16, 0.18, 0.22, 1.0], roughness=0.8)
    rim = b.add_material("velg_perak", [0.82, 0.86, 0.90, 1.0], roughness=0.3, metallic=0.6)
    rot_red = b.add_material("rotator_merah", [1.0, 0.12, 0.12, 1.0], roughness=0.15, emissive=[0.95, 0.08, 0.08])
    sirene_mat = b.add_material("speaker_sirene", [0.28, 0.32, 0.38, 1.0], roughness=0.45, metallic=0.45)

    # Bodi van ambulans + moncong depan aerodinamis
    b.add_box("bodi_utama", (1.92, 1.56, 3.65), (0, 1.24, -0.25), white)
    b.add_box("kap_depan", (1.88, 0.86, 0.92), (0, 0.88, 1.98), white)
    b.add_box("kabin_atas", (1.84, 0.72, 0.55), (0, 1.62, 1.72), white)

    # Garis sabuk merah melingkar (identitas ambulans)
    b.add_box("strip_merah_kiri", (0.04, 0.22, 3.60), (-0.97, 0.92, -0.25), red)
    b.add_box("strip_merah_kanan", (0.04, 0.22, 3.60), (0.97, 0.92, -0.25), red)
    b.add_box("strip_merah_belakang", (1.90, 0.22, 0.04), (0, 0.92, -2.09), red)
    b.add_box("strip_merah_depan", (1.86, 0.16, 0.04), (0, 1.15, 2.45), red)

    # Simbol tanda tambah medis (Palang Merah generik) di kiri, kanan, belakang
    for sx in (-0.98, 0.98):
        b.add_box(f"palang_v_{sx}", (0.05, 0.62, 0.20), (sx, 1.48, -0.45), red)
        b.add_box(f"palang_h_{sx}", (0.05, 0.20, 0.62), (sx, 1.48, -0.45), red)
    b.add_box("palang_belakang_v", (0.20, 0.56, 0.05), (0, 1.48, -2.09), red)
    b.add_box("palang_belakang_h", (0.56, 0.20, 0.05), (0, 1.48, -2.09), red)

    # Kaca depan, samping, dan belakang
    b.add_box("kaca_depan", (1.68, 0.58, 0.08), (0, 1.62, 2.00), glass)
    b.add_box("kaca_samping_kiri", (0.05, 0.52, 1.05), (-0.96, 1.60, 1.05), glass)
    b.add_box("kaca_samping_kanan", (0.05, 0.52, 1.05), (0.96, 1.60, 1.05), glass)
    b.add_box("kaca_belakang_kiri", (0.64, 0.46, 0.05), (-0.42, 1.60, -2.08), glass)
    b.add_box("kaca_belakang_kanan", (0.64, 0.46, 0.05), (0.42, 1.60, -2.08), glass)

    # Spion samping
    b.add_box("spion_kiri", (0.18, 0.24, 0.10), (-1.06, 1.46, 1.65), dark)
    b.add_box("spion_kanan", (0.18, 0.24, 0.10), (1.06, 1.46, 1.65), dark)

    # Dudukan rotator + Lampu Rotator MERAH (Pasal 59 UU 22/2009) + Speaker Sirene
    b.add_box("dudukan_rotator", (1.28, 0.09, 0.34), (0, 2.06, 1.28), dark)
    b.add_box("rotator_a", (0.42, 0.20, 0.26), (-0.38, 2.20, 1.28), rot_red)
    b.add_box("rotator_b", (0.42, 0.20, 0.26), (0.38, 2.20, 1.28), rot_red)
    b.add_box("speaker_sirene", (0.26, 0.18, 0.24), (0, 2.18, 1.28), sirene_mat)

    add_standard_lights_and_bumpers(b, 1.92, 2.44, -2.08, y_bumper=0.38)
    add_wheels(b, dark, rim, [1.45, -1.25], x_offset=0.95, radius=0.38, width=0.26)
    return b.save(path)


def build_damkar(path):
    b = GLBBuilder()
    red = b.add_material("merah_damkar", [0.88, 0.11, 0.14, 1.0], roughness=0.35)
    red_dark = b.add_material("merah_tua", [0.68, 0.08, 0.11, 1.0], roughness=0.45)
    silver = b.add_material("perak_panel", [0.80, 0.84, 0.89, 1.0], roughness=0.35, metallic=0.55)
    yellow = b.add_material("kuning_reflektor", [1.0, 0.82, 0.12, 1.0], roughness=0.3, emissive=[0.2, 0.15, 0.0])
    glass = b.add_material("kaca_kabin", [0.50, 0.78, 0.94, 1.0], roughness=0.15, metallic=0.25)
    dark = b.add_material("ban_gelap", [0.15, 0.17, 0.20, 1.0], roughness=0.8)
    rot_red = b.add_material("rotator_merah", [1.0, 0.12, 0.10, 1.0], roughness=0.15, emissive=[0.98, 0.08, 0.08])
    white = b.add_material("putih_strip", [0.96, 0.97, 0.99, 1.0], roughness=0.4)

    # Kabin depan truk damkar + bodi tangki air belakang
    b.add_box("kabin_depan", (2.06, 1.72, 1.56), (0, 1.38, 1.62), red)
    b.add_box("bodi_tangki", (2.08, 1.62, 3.05), (0, 1.34, -0.78), red_dark)

    # Panel kompartemen selang perak di sisi kiri & kanan
    for sx in (-1.06, 1.06):
        b.add_box(f"panel_selang_1_{sx}", (0.05, 0.92, 1.15), (sx, 1.24, -0.05), silver)
        b.add_box(f"panel_selang_2_{sx}", (0.05, 0.92, 1.15), (sx, 1.24, -1.42), silver)
        b.add_box(f"strip_kuning_{sx}", (0.06, 0.15, 4.55), (sx, 0.72, 0.08), yellow)

    # Strip putih depan
    b.add_box("strip_putih_depan", (2.04, 0.18, 0.05), (0, 1.12, 2.41), white)

    # Tangga pemadam di atap
    b.add_box("tangga_rel_kiri", (0.10, 0.12, 3.35), (-0.40, 2.24, -0.72), silver)
    b.add_box("tangga_rel_kanan", (0.10, 0.12, 3.35), (0.40, 2.24, -0.72), silver)
    for i in range(7):
        z_rung = -2.15 + i * 0.48
        b.add_box(f"anak_tangga_{i}", (0.76, 0.07, 0.08), (0, 2.24, z_rung), silver)

    # Tangki air silinder kecil/nosel di belakang atas
    b.add_cylinder("nosel_air", 0.16, 0.55, (0, 2.34, 0.85), silver, segments=10, axis="z")

    # Kaca depan & samping kabin
    b.add_box("kaca_depan", (1.84, 0.72, 0.07), (0, 1.72, 2.41), glass)
    b.add_box("kaca_samping_kiri", (0.05, 0.62, 1.02), (-1.04, 1.72, 1.65), glass)
    b.add_box("kaca_samping_kanan", (0.05, 0.62, 1.02), (1.04, 1.72, 1.65), glass)

    # Spion truk
    b.add_box("spion_kiri", (0.14, 0.34, 0.10), (-1.18, 1.68, 2.10), dark)
    b.add_box("spion_kanan", (0.14, 0.34, 0.10), (1.18, 1.68, 2.10), dark)

    # Rotator MERAH ganda (Pasal 59 UU 22/2009) + Terompet Sirene/Air Horn
    b.add_box("dudukan_rotator", (1.56, 0.10, 0.34), (0, 2.29, 1.98), dark)
    b.add_box("rotator_a", (0.46, 0.22, 0.28), (-0.48, 2.44, 1.98), rot_red)
    b.add_box("rotator_b", (0.46, 0.22, 0.28), (0.48, 2.44, 1.98), rot_red)
    b.add_cylinder("speaker_sirene", 0.13, 0.42, (0, 2.40, 2.02), silver, segments=10, axis="z")

    add_standard_lights_and_bumpers(b, 2.08, 2.40, -2.30, y_bumper=0.44)
    add_wheels(b, dark, silver, [1.55, -1.42], x_offset=1.02, radius=0.44, width=0.30)
    return b.save(path)


def build_polisi(path):
    b = GLBBuilder()
    white = b.add_material("putih_patroli", [0.96, 0.98, 1.0, 1.0], roughness=0.35)
    blue = b.add_material("biru_patroli", [0.10, 0.32, 0.72, 1.0], roughness=0.35)
    sky = b.add_material("biru_muda_strip", [0.22, 0.62, 0.96, 1.0], roughness=0.35)
    glass = b.add_material("kaca_sedan", [0.35, 0.56, 0.78, 1.0], roughness=0.14, metallic=0.3)
    dark = b.add_material("ban_gelap", [0.15, 0.17, 0.21, 1.0], roughness=0.8)
    rim = b.add_material("velg_perak", [0.84, 0.87, 0.92, 1.0], roughness=0.28, metallic=0.65)
    rot_blue = b.add_material("rotator_biru", [0.08, 0.45, 1.0, 1.0], roughness=0.14, emissive=[0.08, 0.42, 1.0])
    rot_cyan = b.add_material("rotator_biru_terang", [0.25, 0.72, 1.0, 1.0], roughness=0.14, emissive=[0.18, 0.65, 1.0])
    sirene_mat = b.add_material("speaker_sirene", [0.26, 0.30, 0.36, 1.0], roughness=0.45, metallic=0.45)

    # Bodi sedan patroli generik (tanpa logo instansi berhak cipta)
    b.add_box("bodi_bawah", (1.88, 0.76, 4.18), (0, 0.76, 0.0), white)
    b.add_box("kabin_sedan", (1.68, 0.68, 2.08), (0, 1.44, -0.10), white)

    # Strip biru khas kendaraan patroli
    b.add_box("strip_biru_kiri", (0.04, 0.24, 4.12), (-0.95, 0.82, 0.0), blue)
    b.add_box("strip_biru_kanan", (0.04, 0.24, 4.12), (0.95, 0.82, 0.0), blue)
    b.add_box("strip_muda_kiri", (0.05, 0.09, 4.10), (-0.95, 0.66, 0.0), sky)
    b.add_box("strip_muda_kanan", (0.05, 0.09, 4.10), (0.95, 0.66, 0.0), sky)
    b.add_box("aksen_kap_depan", (1.20, 0.04, 0.78), (0, 1.15, 1.48), blue)
    b.add_box("strip_belakang", (1.84, 0.18, 0.04), (0, 0.84, -2.10), blue)

    # Kaca depan, belakang, dan samping
    b.add_box("kaca_depan", (1.54, 0.56, 0.07), (0, 1.44, 0.95), glass)
    b.add_box("kaca_belakang", (1.54, 0.52, 0.07), (0, 1.44, -1.15), glass)
    b.add_box("kaca_samping_kiri", (0.05, 0.50, 1.78), (-0.85, 1.44, -0.10), glass)
    b.add_box("kaca_samping_kanan", (0.05, 0.50, 1.78), (0.85, 1.44, -0.10), glass)

    # Spion
    b.add_box("spion_kiri", (0.18, 0.16, 0.10), (-1.00, 1.24, 0.72), blue)
    b.add_box("spion_kanan", (0.18, 0.16, 0.10), (1.00, 1.24, 0.72), blue)

    # Lampu Rotator BIRU (Pasal 59 UU 22/2009: biru dan sirene khusus Kepolisian!)
    b.add_box("dudukan_rotator", (1.28, 0.08, 0.30), (0, 1.82, -0.02), dark)
    b.add_box("rotator_a", (0.44, 0.19, 0.24), (-0.38, 1.95, -0.02), rot_blue)
    b.add_box("rotator_b", (0.44, 0.19, 0.24), (0.38, 1.95, -0.02), rot_cyan)
    b.add_box("speaker_sirene", (0.24, 0.16, 0.22), (0, 1.93, -0.02), sirene_mat)

    add_standard_lights_and_bumpers(b, 1.88, 2.09, -2.09, y_bumper=0.36)
    add_wheels(b, dark, rim, [1.30, -1.30], x_offset=0.92, radius=0.36, width=0.24)
    return b.save(path)


def build_jenazah(path):
    b = GLBBuilder()
    silver_body = b.add_material("perak_sopan", [0.89, 0.92, 0.94, 1.0], roughness=0.40, metallic=0.15)
    green = b.add_material("hijau_tenang", [0.13, 0.48, 0.34, 1.0], roughness=0.42)
    yellow_flag = b.add_material("bendera_kuning", [0.98, 0.80, 0.10, 1.0], roughness=0.5, emissive=[0.18, 0.14, 0.0])
    glass = b.add_material("kaca_gelap", [0.36, 0.50, 0.62, 1.0], roughness=0.15, metallic=0.25)
    dark = b.add_material("ban_gelap", [0.15, 0.17, 0.20, 1.0], roughness=0.8)
    rim = b.add_material("velg_perak", [0.82, 0.86, 0.90, 1.0], roughness=0.3, metallic=0.6)
    rot_red = b.add_material("rotator_merah", [0.96, 0.15, 0.15, 1.0], roughness=0.15, emissive=[0.90, 0.08, 0.08])
    sirene_mat = b.add_material("speaker_sirene", [0.28, 0.32, 0.38, 1.0], roughness=0.45, metallic=0.45)

    # Bodi minibus/van mobil jenazah yang panjang dan tenang
    b.add_box("bodi_van", (1.90, 1.48, 3.85), (0, 1.18, -0.18), silver_body)
    b.add_box("kap_depan", (1.86, 0.82, 0.78), (0, 0.84, 2.02), silver_body)

    # Strip hijau tenang di sisi & belakang
    b.add_box("strip_hijau_kiri", (0.04, 0.22, 3.80), (-0.96, 0.92, -0.18), green)
    b.add_box("strip_hijau_kanan", (0.04, 0.22, 3.80), (0.96, 0.92, -0.18), green)
    b.add_box("strip_hijau_belakang", (1.88, 0.22, 0.04), (0, 0.92, -2.11), green)

    # Kaca depan & kaca panjang samping
    b.add_box("kaca_depan", (1.66, 0.56, 0.08), (0, 1.56, 1.76), glass)
    b.add_box("kaca_samping_kiri", (0.05, 0.50, 2.80), (-0.96, 1.54, -0.25), glass)
    b.add_box("kaca_samping_kanan", (0.05, 0.50, 2.80), (0.96, 1.54, -0.25), glass)
    b.add_box("kaca_belakang", (1.56, 0.50, 0.06), (0, 1.54, -2.11), glass)

    # Ciri khas Indonesia: Bendera kuning kecil di sudut depan kiri & kanan
    for side, sx in (("kiri", -0.86), ("kanan", 0.86)):
        b.add_cylinder(f"tiang_bendera_{side}", 0.025, 0.62, (sx, 1.48, 2.24), dark, segments=8, axis="y")
        b.add_box(f"bendera_kuning_{side}", (0.03, 0.26, 0.34), (sx, 1.66, 2.08), yellow_flag)

    # Lampu rotator MERAH sesuai Pasal 59 UU 22/2009 + Speaker Sirene
    b.add_box("dudukan_rotator", (1.16, 0.08, 0.30), (0, 1.96, 1.05), dark)
    b.add_box("rotator_a", (0.38, 0.18, 0.24), (-0.34, 2.09, 1.05), rot_red)
    b.add_box("rotator_b", (0.38, 0.18, 0.24), (0.34, 2.09, 1.05), rot_red)
    b.add_box("speaker_sirene", (0.24, 0.16, 0.22), (0, 2.07, 1.05), sirene_mat)

    add_standard_lights_and_bumpers(b, 1.90, 2.41, -2.11, y_bumper=0.37)
    add_wheels(b, dark, rim, [1.45, -1.25], x_offset=0.94, radius=0.37, width=0.25)
    return b.save(path)


def build_mobil_pemain(path):
    b = GLBBuilder()
    teal = b.add_material("toska_ceria", [0.12, 0.70, 0.68, 1.0], roughness=0.38)
    cream = b.add_material("atap_krem", [0.99, 0.96, 0.86, 1.0], roughness=0.45)
    glass = b.add_material("kaca_cerah", [0.58, 0.84, 0.96, 1.0], roughness=0.14, metallic=0.25)
    dark = b.add_material("ban_gelap", [0.15, 0.17, 0.21, 1.0], roughness=0.8)
    rim = b.add_material("velg_perak", [0.85, 0.88, 0.92, 1.0], roughness=0.3, metallic=0.6)

    # Mobil keluarga hatchback ramah anak
    b.add_box("bodi_bawah", (1.84, 0.78, 3.65), (0, 0.76, 0.0), teal)
    b.add_box("kabin_mobil", (1.64, 0.66, 2.02), (0, 1.44, -0.18), cream)
    b.add_box("kaca_depan", (1.50, 0.52, 0.07), (0, 1.44, 0.84), glass)
    b.add_box("kaca_belakang", (1.50, 0.50, 0.07), (0, 1.44, -1.20), glass)
    b.add_box("kaca_samping_kiri", (0.05, 0.48, 1.74), (-0.83, 1.44, -0.18), glass)
    b.add_box("kaca_samping_kanan", (0.05, 0.48, 1.74), (0.83, 1.44, -0.18), glass)

    add_standard_lights_and_bumpers(b, 1.84, 1.83, -1.83, y_bumper=0.36)
    add_wheels(b, dark, rim, [1.14, -1.14], x_offset=0.90, radius=0.36, width=0.24)
    return b.save(path)


def build_motor_pemain(path):
    """Model 3D low-poly sepeda motor matic + pengendara berhelm SNI ramah anak."""
    b = GLBBuilder()
    body = b.add_material("motor_oranye", [0.96, 0.45, 0.12, 1.0], roughness=0.35)
    body_dark = b.add_material("rangka_gelap", [0.16, 0.18, 0.22, 1.0], roughness=0.75)
    rim = b.add_material("velg_perak", [0.84, 0.87, 0.91, 1.0], roughness=0.3, metallic=0.6)
    headlight = b.add_material("lampu_depan", [1.0, 0.96, 0.72, 1.0], roughness=0.2, emissive=[0.8, 0.75, 0.35])
    taillight = b.add_material("lampu_belakang", [0.92, 0.14, 0.16, 1.0], roughness=0.25, emissive=[0.55, 0.06, 0.06])
    jacket = b.add_material("jaket_biru", [0.15, 0.45, 0.86, 1.0], roughness=0.55)
    pants = b.add_material("celana_gelap", [0.22, 0.27, 0.36, 1.0], roughness=0.75)
    helmet = b.add_material("helm_kuning", [0.98, 0.82, 0.16, 1.0], roughness=0.28)
    visor = b.add_material("kaca_helm", [0.22, 0.34, 0.48, 1.0], roughness=0.15, metallic=0.3)

    # 2 roda motor (depan & belakang)
    b.add_cylinder("roda_depan", 0.31, 0.16, (0, 0.31, 0.82), body_dark, segments=14, axis="x")
    b.add_cylinder("velg_depan", 0.17, 0.18, (0, 0.31, 0.82), rim, segments=10, axis="x")
    b.add_cylinder("roda_belakang", 0.31, 0.18, (0, 0.31, -0.78), body_dark, segments=14, axis="x")
    b.add_cylinder("velg_belakang", 0.17, 0.20, (0, 0.31, -0.78), rim, segments=10, axis="x")

    # Bodi motor matic ramping + dek kaki + jok + setang + spion
    b.add_box("dek_bawah", (0.48, 0.16, 1.28), (0, 0.40, 0.02), body_dark)
    b.add_box("bodi_belakang", (0.52, 0.38, 0.96), (0, 0.68, -0.44), body)
    b.add_box("jok_motor", (0.44, 0.14, 0.86), (0, 0.90, -0.34), body_dark)
    b.add_box("tameng_depan", (0.48, 0.68, 0.24), (0, 0.78, 0.68), body)
    b.add_box("setang", (0.86, 0.08, 0.10), (0, 1.15, 0.60), body_dark)
    b.add_box("spion_kiri", (0.14, 0.10, 0.05), (-0.42, 1.28, 0.62), body_dark)
    b.add_box("spion_kanan", (0.14, 0.10, 0.05), (0.42, 1.28, 0.62), body_dark)
    b.add_box("lampu_depan", (0.24, 0.16, 0.08), (0, 0.92, 0.81), headlight)
    b.add_box("lampu_belakang", (0.24, 0.14, 0.08), (0, 0.78, -0.94), taillight)

    # Pengendara berjaket biru & helm SNI kuning ceria
    b.add_box("badan_pemotor", (0.46, 0.56, 0.30), (0, 1.24, -0.10), jacket)
    b.add_box("kaki_kiri", (0.14, 0.44, 0.18), (-0.22, 0.68, 0.08), pants)
    b.add_box("kaki_kanan", (0.14, 0.44, 0.18), (0.22, 0.68, 0.08), pants)
    b.add_box("lengan_kiri", (0.12, 0.14, 0.52), (-0.30, 1.24, 0.24), jacket)
    b.add_box("lengan_kanan", (0.12, 0.14, 0.52), (0.30, 1.24, 0.24), jacket)
    b.add_box("helm_kepala", (0.38, 0.36, 0.40), (0, 1.72, -0.04), helmet)
    b.add_box("visor_helm", (0.34, 0.14, 0.08), (0, 1.72, 0.17), visor)
    return b.save(path)


def build_pejalan_kaki(path):
    """Model 3D low-poly anak SD pejalan kaki membawa tas sekolah (siap menyeberang di zebra cross)."""
    b = GLBBuilder()
    skin = b.add_material("kulit_hangat", [0.95, 0.76, 0.60, 1.0], roughness=0.65)
    hair = b.add_material("rambut_gelap", [0.16, 0.13, 0.11, 1.0], roughness=0.8)
    shirt = b.add_material("baju_putih_sd", [0.98, 0.99, 1.0, 1.0], roughness=0.55)
    shorts = b.add_material("celana_merah_sd", [0.82, 0.16, 0.18, 1.0], roughness=0.65)
    shoes = b.add_material("sepatu_hitam", [0.15, 0.17, 0.21, 1.0], roughness=0.7)
    bag = b.add_material("ransel_biru", [0.14, 0.48, 0.88, 1.0], roughness=0.55)
    hat = b.add_material("topi_merah", [0.85, 0.15, 0.18, 1.0], roughness=0.55)

    # Kaki kiri & kanan (bernama khusus agar bisa dianimasikan melangkah saat menyeberang!)
    b.add_box("kaki_kiri", (0.16, 0.52, 0.18), (-0.13, 0.32, 0), shorts)
    b.add_box("sepatu_kiri", (0.17, 0.12, 0.28), (-0.13, 0.06, 0.04), shoes)
    b.add_box("kaki_kanan", (0.16, 0.52, 0.18), (0.13, 0.32, 0), shorts)
    b.add_box("sepatu_kanan", (0.17, 0.12, 0.28), (0.13, 0.06, 0.04), shoes)

    # Tubuh seragam SD putih-merah + tas ransel biru di punggung
    b.add_box("celana_pinggang", (0.46, 0.24, 0.26), (0, 0.64, 0), shorts)
    b.add_box("baju_badan", (0.48, 0.50, 0.28), (0, 1.01, 0), shirt)
    b.add_box("ransel_sekolah", (0.38, 0.42, 0.18), (0, 1.02, -0.22), bag)

    # Lengan kiri & kanan (bernama khusus untuk animasi mengayun saat berjalan)
    b.add_box("tangan_kiri", (0.13, 0.44, 0.14), (-0.33, 0.98, 0), skin)
    b.add_box("tangan_kanan", (0.13, 0.44, 0.14), (0.33, 0.98, 0), skin)

    # Kepala + rambut + topi sekolah merah
    b.add_box("kepala", (0.36, 0.36, 0.36), (0, 1.46, 0.02), skin)
    b.add_box("rambut_belakang", (0.38, 0.26, 0.16), (0, 1.50, -0.12), hair)
    b.add_box("topi_atas", (0.40, 0.12, 0.40), (0, 1.66, 0.02), hat)
    b.add_box("topi_lidah", (0.36, 0.05, 0.18), (0, 1.61, 0.26), hat)
    return b.save(path)


if __name__ == "__main__":
    out_dir = os.path.join("public", "assets", "models")
    results = [
        ("ambulans.glb", build_ambulans(os.path.join(out_dir, "ambulans.glb"))),
        ("damkar.glb", build_damkar(os.path.join(out_dir, "damkar.glb"))),
        ("polisi.glb", build_polisi(os.path.join(out_dir, "polisi.glb"))),
        ("jenazah.glb", build_jenazah(os.path.join(out_dir, "jenazah.glb"))),
        ("mobil-pemain.glb", build_mobil_pemain(os.path.join(out_dir, "mobil-pemain.glb"))),
        ("motor-pemain.glb", build_motor_pemain(os.path.join(out_dir, "motor-pemain.glb"))),
        ("pejalan-kaki.glb", build_pejalan_kaki(os.path.join(out_dir, "pejalan-kaki.glb"))),
    ]
    for name, size in results:
        print(f"Generated {name}: {size:,} bytes ({size/1024:.1f} KB)")
