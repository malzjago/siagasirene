"""
Generator Berkas Audio Sintesis Digital (.wav)
Aplikasi: "Minggir, Ada Sirene!"
Lisensi Aset Hasil: CC0 1.0 Universal (Karya Asli Tim Pengembang)

Menghasilkan 9 berkas audio mono 22050 Hz 16-bit yang ringan, jernih, dan ramah telinga anak:
- sirene-ambulans.wav : Pola Hi-Lo (dua nada khas ambulans Indonesia)
- sirene-damkar.wav   : Pola Wail bertenaga + aksen Air Horn lembut
- sirene-polisi.wav   : Pola Yelp cepat-ritmis khas mobil patroli pengawal
- sirene-jenazah.wav  : Pola Slow Wail lembut dan tenang
- musik-latar.wav     : Melodi latar marimba ceria (loopable, 8 detik)
- sfx-benar.wav       : Efek suara lonceng ceria saat jawaban/aksi benar
- sfx-salah.wav       : Efek suara lembut tidak mengagetkan saat perlu coba lagi
- sfx-menang.wav      : Fanfare kemenangan bintang 3
- sfx-klik.wav        : Efek klik tombol ringan
"""

import math
import os
import struct
import wave

SR = 22050  # 22.05 kHz cukup jernih sekaligus super ringan untuk web mobile


def save_wav(filepath, samples):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with wave.open(filepath, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        clamped = [max(-1.0, min(1.0, s)) for s in samples]
        pcm = struct.pack(f"<{len(clamped)}h", *[int(s * 30000) for s in clamped])
        wf.writeframes(pcm)
    return os.path.getsize(filepath)


def apply_fade(samples, fade_ms=25):
    n = min(int(SR * fade_ms / 1000.0), len(samples) // 3)
    for i in range(n):
        w = i / max(1, n)
        samples[i] *= w
        samples[-1 - i] *= w
    return samples


def gen_sirene_ambulans(duration=4.0):
    """Pola Hi-Lo dua nada (660 Hz <-> 880 Hz) khas ambulans yang mudah dikenali anak."""
    total = int(SR * duration)
    out = []
    phase = 0.0
    step_sec = 0.5  # 2 siklus lengkap per detik = 4 siklus dalam 4 detik (loop mulus)
    for i in range(total):
        t = i / SR
        cycle = int(t / step_sec) % 2
        freq = 660.0 if cycle == 0 else 880.0
        # Transisi lembut di tepi perpindahan nada agar tidak klik
        local_t = (t % step_sec) / step_sec
        env = 1.0
        if local_t < 0.04:
            env = local_t / 0.04
        elif local_t > 0.96:
            env = (1.0 - local_t) / 0.04
        phase += 2.0 * math.pi * freq / SR
        # Kombinasi sinus + harmonik lembut menyerupai klakson sirene
        val = (0.65 * math.sin(phase) + 0.22 * math.sin(2 * phase) + 0.08 * math.sin(3 * phase)) * env
        out.append(val * 0.62)
    return apply_fade(out, 20)


def gen_sirene_damkar(duration=4.0):
    """Pola Wail panjang (420 Hz -> 980 Hz -> 420 Hz) + aksen air-horn rendah khas damkar."""
    total = int(SR * duration)
    out = []
    phase = 0.0
    horn_phase1 = 0.0
    horn_phase2 = 0.0
    for i in range(total):
        t = i / SR
        # 1 siklus naik turun penuh selama 4 detik (loopable)
        sweep = 0.5 - 0.5 * math.cos(2.0 * math.pi * (t / duration))
        freq = 420.0 + 540.0 * sweep
        phase += 2.0 * math.pi * freq / SR
        wail = 0.60 * math.sin(phase) + 0.25 * math.sin(2 * phase) + 0.10 * math.sin(3 * phase)

        # Aksen air-horn dua tiupan pendek di detik 1.6-2.0 dan 2.15-2.55
        horn = 0.0
        for h_start, h_end in ((1.60, 1.98), (2.15, 2.55)):
            if h_start <= t <= h_end:
                u = (t - h_start) / (h_end - h_start)
                henv = math.sin(math.pi * min(1.0, max(0.0, u))) ** 0.35
                horn_phase1 += 2.0 * math.pi * 235.0 / SR
                horn_phase2 += 2.0 * math.pi * 296.0 / SR
                horn = 0.32 * henv * (math.sin(horn_phase1) + 0.8 * math.sin(horn_phase2) + 0.35 * math.sin(2 * horn_phase1))
        out.append((wail * 0.54 + horn) * 0.72)
    return apply_fade(out, 20)


def gen_sirene_polisi(duration=4.0):
    """Pola Yelp cepat-ritmis (620 Hz <-> 1220 Hz) khas mobil patroli pengawal."""
    total = int(SR * duration)
    out = []
    phase = 0.0
    rate = 3.0  # 3 siklus yelp per detik -> 12 siklus pas dalam 4 detik
    for i in range(total):
        t = i / SR
        sweep = 0.5 - 0.5 * math.cos(2.0 * math.pi * rate * t)
        freq = 620.0 + 580.0 * sweep
        phase += 2.0 * math.pi * freq / SR
        val = 0.62 * math.sin(phase) + 0.24 * math.sin(2 * phase) + 0.09 * math.sin(3 * phase)
        out.append(val * 0.58)
    return apply_fade(out, 20)


def gen_sirene_jenazah(duration=4.0):
    """Pola sirene pelan dan tenang (500 Hz <-> 720 Hz lembut) untuk iring-iringan jenazah."""
    total = int(SR * duration)
    out = []
    phase = 0.0
    for i in range(total):
        t = i / SR
        # Dua gelombang sangat halus dalam 4 detik
        sweep = 0.5 - 0.5 * math.cos(2.0 * math.pi * 0.5 * t)
        freq = 500.0 + 210.0 * sweep
        phase += 2.0 * math.pi * freq / SR
        # Nada lebih bulat (dominan sinus) agar terasa tenang dan sopan
        pulse = 0.65 + 0.35 * math.sin(math.pi * (t % 2.0) / 2.0)
        val = (0.82 * math.sin(phase) + 0.14 * math.sin(2 * phase)) * pulse
        out.append(val * 0.52)
    return apply_fade(out, 25)


def gen_musik_latar(duration=8.0):
    """Musik latar marimba ceria bertempo santai (120 BPM, 16 ketukan = 8 detik, loopable)."""
    # Tangga nada C mayor ceria
    notes = [
        523.25, 659.25, 783.99, 659.25,
        587.33, 698.46, 880.00, 698.46,
        523.25, 659.25, 783.99, 1046.50,
        880.00, 783.99, 659.25, 587.33,
    ]
    bass_notes = [261.63, 261.63, 293.66, 293.66, 261.63, 261.63, 196.00, 196.00]
    total = int(SR * duration)
    out = [0.0] * total

    beat = 0.5  # 120 BPM
    for idx, freq in enumerate(notes):
        start = int(idx * beat * SR)
        length = int(beat * 0.92 * SR)
        for j in range(length):
            if start + j >= total:
                break
            t = j / SR
            env = math.exp(-t * 6.5) * min(1.0, t / 0.012)
            tone = math.sin(2 * math.pi * freq * t) + 0.18 * math.sin(4 * math.pi * freq * t)
            out[start + j] += tone * env * 0.22

    # Bass lembut tiap 2 ketukan
    for idx, freq in enumerate(bass_notes):
        start = int(idx * 1.0 * SR)
        length = int(0.95 * SR)
        for j in range(length):
            if start + j >= total:
                break
            t = j / SR
            env = math.exp(-t * 3.0) * min(1.0, t / 0.02)
            out[start + j] += math.sin(2 * math.pi * freq * t) * env * 0.16

    return apply_fade(out, 15)


def gen_sfx_benar():
    """Arpeggio naik ceria (C5 - E5 - G5 - C6)."""
    notes = [(523.25, 0.0, 0.18), (659.25, 0.09, 0.20), (783.99, 0.18, 0.22), (1046.50, 0.27, 0.38)]
    total = int(SR * 0.70)
    out = [0.0] * total
    for f, st, dur in notes:
        s0 = int(st * SR)
        n = int(dur * SR)
        for i in range(n):
            if s0 + i >= total:
                break
            t = i / SR
            env = math.exp(-t * 7.0) * min(1.0, t / 0.008)
            out[s0 + i] += (math.sin(2 * math.pi * f * t) + 0.25 * math.sin(4 * math.pi * f * t)) * env * 0.35
    return apply_fade(out, 10)


def gen_sfx_salah():
    """Dua nada turun lembut (ramah anak, tidak menyeramkan)."""
    notes = [(392.0, 0.0, 0.18), (329.63, 0.14, 0.26)]
    total = int(SR * 0.46)
    out = [0.0] * total
    for f, st, dur in notes:
        s0 = int(st * SR)
        n = int(dur * SR)
        for i in range(n):
            if s0 + i >= total:
                break
            t = i / SR
            env = math.exp(-t * 6.5) * min(1.0, t / 0.01)
            out[s0 + i] += math.sin(2 * math.pi * f * t) * env * 0.35
    return apply_fade(out, 10)


def gen_sfx_menang():
    """Fanfare ceria selesai level / kuis."""
    notes = [
        (523.25, 0.00, 0.18),
        (659.25, 0.12, 0.18),
        (783.99, 0.24, 0.18),
        (1046.50, 0.36, 0.55),
        (783.99, 0.36, 0.55),
        (659.25, 0.36, 0.55),
    ]
    total = int(SR * 1.0)
    out = [0.0] * total
    for f, st, dur in notes:
        s0 = int(st * SR)
        n = int(dur * SR)
        for i in range(n):
            if s0 + i >= total:
                break
            t = i / SR
            env = math.exp(-t * 4.2) * min(1.0, t / 0.01)
            out[s0 + i] += (math.sin(2 * math.pi * f * t) + 0.2 * math.sin(4 * math.pi * f * t)) * env * 0.24
    return apply_fade(out, 15)


def gen_sfx_klik():
    """Suara klik tombol pop ringan."""
    total = int(SR * 0.07)
    out = []
    for i in range(total):
        t = i / SR
        freq = 760.0 + 280.0 * (1.0 - t / 0.07)
        env = math.exp(-t * 55.0)
        out.append(math.sin(2 * math.pi * freq * t) * env * 0.38)
    return out


def gen_sfx_klakson():
    """Suara klakson dua tiupan tegas ("TIN-TIN!") + efek benturan mantul lembut."""
    total = int(SR * 0.62)
    out = [0.0] * total
    # Dua tiupan klakson dual-tone mobil (410 Hz + 515 Hz)
    for st, en in ((0.0, 0.22), (0.28, 0.56)):
        s0 = int(st * SR)
        s1 = int(en * SR)
        for i in range(s0, min(s1, total)):
            t = (i - s0) / SR
            dur = (s1 - s0) / SR
            env = min(1.0, t / 0.015) * min(1.0, (dur - t) / 0.025)
            horn = (
                0.55 * math.sin(2 * math.pi * 410.0 * t)
                + 0.45 * math.sin(2 * math.pi * 515.0 * t)
                + 0.22 * math.sin(2 * math.pi * 820.0 * t)
                + 0.14 * math.sin(2 * math.pi * 1030.0 * t)
            )
            out[i] += horn * env * 0.42
    # Efek mantul (thump pendek lembut di awal)
    for i in range(int(0.14 * SR)):
        t = i / SR
        freq = 155.0 - 75.0 * (t / 0.14)
        env = math.exp(-t * 22.0)
        out[i] += math.sin(2 * math.pi * freq * t) * env * 0.38
    return apply_fade(out, 10)


if __name__ == "__main__":
    out_dir = os.path.join("public", "assets", "audio")
    files = {
        "sirene-ambulans.wav": gen_sirene_ambulans(),
        "sirene-damkar.wav": gen_sirene_damkar(),
        "sirene-polisi.wav": gen_sirene_polisi(),
        "sirene-jenazah.wav": gen_sirene_jenazah(),
        "musik-latar.wav": gen_musik_latar(),
        "sfx-benar.wav": gen_sfx_benar(),
        "sfx-salah.wav": gen_sfx_salah(),
        "sfx-menang.wav": gen_sfx_menang(),
        "sfx-klik.wav": gen_sfx_klik(),
        "sfx-klakson.wav": gen_sfx_klakson(),
    }
    for name, data in files.items():
        sz = save_wav(os.path.join(out_dir, name), data)
        print(f"Generated {name}: {sz:,} bytes ({sz/1024:.1f} KB)")
