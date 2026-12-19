"""
Generator Aset Grafis SVG & Open Graph PNG
Aplikasi: "Minggir, Ada Sirene!"
Lisensi Aset Hasil: CC0 1.0 Universal (Karya Asli Tim Pengembang)
"""

import os
import struct
import zlib

IMG_DIR = os.path.join("public", "assets", "img")
os.makedirs(IMG_DIR, exist_ok=True)


def write_text(name, content):
    path = os.path.join(IMG_DIR, name)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content.strip() + "\n")
    print(f"Generated {name}: {os.path.getsize(path):,} bytes")


# 1. Favicon SVG ceria (lampu sirene berkilau)
write_text(
    "favicon.svg",
    """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Ikon Minggir, Ada Sirene!">
  <rect width="64" height="64" rx="16" fill="#0F4C81"/>
  <path d="M12 16 L18 22 M52 16 L46 22 M32 7 L32 14" stroke="#FFD43B" stroke-width="4" stroke-linecap="round"/>
  <path d="M18 42 C18 28 24 20 32 20 C40 20 46 28 46 42 Z" fill="#FF4D4F"/>
  <path d="M24 38 C24 30 27 25 31 24" stroke="#FFE3E3" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  <rect x="13" y="42" width="38" height="10" rx="5" fill="#FFFFFF"/>
  <rect x="19" y="45" width="26" height="4" rx="2" fill="#1E293B"/>
</svg>
""",
)

# 2. Ikon Kendaraan SVG Ramah Anak (4 kendaraan utama)
write_text(
    "icon-ambulans.svg",
    """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" role="img" aria-label="Ilustrasi Ambulans">
  <rect x="48" y="8" width="18" height="10" rx="4" fill="#EF4444"/>
  <rect x="14" y="18" width="82" height="42" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <path d="M76 24 H92 L104 38 V56 H76 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <polygon points="80,28 91,28 99,38 80,38" fill="#7DD3FC"/>
  <rect x="16" y="44" width="88" height="7" fill="#EF4444"/>
  <rect x="42" y="23" width="8" height="20" rx="2" fill="#EF4444"/>
  <rect x="36" y="29" width="20" height="8" rx="2" fill="#EF4444"/>
  <circle cx="34" cy="62" r="11" fill="#1E293B"/><circle cx="34" cy="62" r="5" fill="#E2E8F0"/>
  <circle cx="84" cy="62" r="11" fill="#1E293B"/><circle cx="84" cy="62" r="5" fill="#E2E8F0"/>
</svg>
""",
)

write_text(
    "icon-damkar.svg",
    """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" role="img" aria-label="Ilustrasi Mobil Pemadam Kebakaran">
  <rect x="82" y="10" width="14" height="9" rx="3" fill="#FF3B30"/>
  <rect x="12" y="14" width="60" height="6" rx="2" fill="#CBD5E1"/>
  <rect x="14" y="20" width="64" height="40" rx="6" fill="#DC2626"/>
  <path d="M78 19 H98 L106 36 V60 H78 Z" fill="#EF4444"/>
  <polygon points="82,24 95,24 101,36 82,36" fill="#BAE6FD"/>
  <rect x="22" y="28" width="20" height="18" rx="3" fill="#E2E8F0"/>
  <rect x="48" y="28" width="20" height="18" rx="3" fill="#E2E8F0"/>
  <rect x="14" y="49" width="92" height="5" fill="#FACC15"/>
  <circle cx="34" cy="62" r="11" fill="#1E293B"/><circle cx="34" cy="62" r="5" fill="#E2E8F0"/>
  <circle cx="88" cy="62" r="11" fill="#1E293B"/><circle cx="88" cy="62" r="5" fill="#E2E8F0"/>
</svg>
""",
)

write_text(
    "icon-polisi.svg",
    """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" role="img" aria-label="Ilustrasi Mobil Polisi Patroli">
  <rect x="50" y="13" width="20" height="9" rx="4" fill="#2563EB"/>
  <path d="M30 40 L40 22 H80 L92 40 Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.5"/>
  <polygon points="43,26 58,26 58,38 35,38" fill="#7DD3FC"/>
  <polygon points="62,26 77,26 86,38 62,38" fill="#7DD3FC"/>
  <rect x="14" y="38" width="92" height="22" rx="8" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.5"/>
  <rect x="16" y="45" width="88" height="7" fill="#1D4ED8"/>
  <circle cx="34" cy="62" r="10.5" fill="#1E293B"/><circle cx="34" cy="62" r="4.8" fill="#E2E8F0"/>
  <circle cx="86" cy="62" r="10.5" fill="#1E293B"/><circle cx="86" cy="62" r="4.8" fill="#E2E8F0"/>
</svg>
""",
)

write_text(
    "icon-jenazah.svg",
    """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" role="img" aria-label="Ilustrasi Mobil Iring-iringan Jenazah">
  <rect x="56" y="10" width="16" height="9" rx="4" fill="#EF4444"/>
  <line x1="102" y1="20" x2="102" y2="42" stroke="#475569" stroke-width="2.5"/>
  <polygon points="102,20 116,25 102,31" fill="#FACC15"/>
  <rect x="14" y="20" width="84" height="40" rx="10" fill="#F1F5F9" stroke="#94A3B8" stroke-width="3"/>
  <rect x="22" y="26" width="44" height="14" rx="4" fill="#94A3B8"/>
  <rect x="72" y="26" width="20" height="14" rx="4" fill="#7DD3FC"/>
  <rect x="16" y="44" width="80" height="6" fill="#15803D"/>
  <circle cx="34" cy="62" r="10.5" fill="#1E293B"/><circle cx="34" cy="62" r="4.8" fill="#E2E8F0"/>
  <circle cx="82" cy="62" r="10.5" fill="#1E293B"/><circle cx="82" cy="62" r="4.8" fill="#E2E8F0"/>
</svg>
""",
)


def create_og_png(filepath, w=1200, h=630):
    """Membuat gambar Open Graph 1200x630 PNG murni (tanpa Pillow) bergaya ceria jalan raya & sirene."""
    rows = []
    for y in range(h):
        row = bytearray([0])  # filter byte = 0
        # Langit gradasi biru cerah ke krem pagi (atas) -> jalan raya (bawah)
        for x in range(w):
            if y < 405:
                t = y / 405.0
                r = int(15 + (46 - 15) * t)
                g = int(76 + (142 - 76) * t)
                b = int(129 + (214 - 129) * t)
                # Lingkaran kilau sirene merah (kiri) & biru (kanan)
                d1 = ((x - 260) ** 2 + (y - 210) ** 2) ** 0.5
                d2 = ((x - 940) ** 2 + (y - 210) ** 2) ** 0.5
                if d1 < 170:
                    a = (1.0 - d1 / 170.0) * 0.45
                    r = int(r * (1 - a) + 255 * a)
                    g = int(g * (1 - a) + 77 * a)
                    b = int(b * (1 - a) + 79 * a)
                if d2 < 170:
                    a = (1.0 - d2 / 170.0) * 0.45
                    r = int(r * (1 - a) + 56 * a)
                    g = int(g * (1 - a) + 189 * a)
                    b = int(b * (1 - a) + 248 * a)
                # Kartu putih tengah untuk estetika thumbnail
                if 230 <= x <= 970 and 115 <= y <= 345:
                    r, g, b = 255, 251, 235
                    if 230 <= x <= 246 or 954 <= x <= 970 or 115 <= y <= 131 or 329 <= y <= 345:
                        r, g, b = 250, 204, 21
                    # Ikon sirene besar di tengah kartu
                    dx, dy = x - 600, y - 220
                    if -65 <= dx <= 65 and 25 <= dy <= 62:
                        r, g, b = 30, 41, 59
                    elif (dx / 46.0) ** 2 + ((dy - 25) / 68.0) ** 2 <= 1.0 and dy <= 25:
                        r, g, b = 239, 68, 68
                        if -24 <= dx <= -10 and -25 <= dy <= 10:
                            r, g, b = 254, 226, 226
            elif y < 435:
                # Rumput & trotoar
                r, g, b = (34, 197, 94) if y < 423 else (226, 232, 240)
            else:
                # Jalan raya aspal + garis marka kuning/putih putus-putus
                r, g, b = 51, 65, 85
                if 520 <= y <= 538 and (x % 140) < 80:
                    r, g, b = 250, 204, 21
            row.extend((r, g, b))
        rows.append(bytes(row))

    raw = b"".join(rows)
    compressed = zlib.compress(raw, level=9)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", compressed) + chunk(b"IEND", b"")
    with open(filepath, "wb") as f:
        f.write(png)
    print(f"Generated og-cover.png: {os.path.getsize(filepath):,} bytes")


create_og_png(os.path.join(IMG_DIR, "og-cover.png"))
