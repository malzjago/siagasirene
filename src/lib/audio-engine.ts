/**
 * Mesin Audio Web Audio API + Audio Spasial 3D (PannerNode) + AnalyserNode + Web Speech API
 * SSR-safe untuk Next.js (tidak mengakses window sebelum gestur pengguna di browser).
 */

import type { VehicleId } from "./data";

export type SfxName = "benar" | "salah" | "menang" | "klik" | "klakson";

const AUDIO_FILES: Record<string, string> = {
  ambulans: "/assets/audio/sirene-ambulans.wav",
  damkar: "/assets/audio/sirene-damkar.wav",
  polisi: "/assets/audio/sirene-polisi.wav",
  jenazah: "/assets/audio/sirene-jenazah.wav",
  bgm: "/assets/audio/musik-latar.wav",
  benar: "/assets/audio/sfx-benar.wav",
  salah: "/assets/audio/sfx-salah.wav",
  menang: "/assets/audio/sfx-menang.wav",
  klik: "/assets/audio/sfx-klik.wav",
  klakson: "/assets/audio/sfx-klakson.wav",
};

interface ActiveSirenHandle {
  src?: AudioBufferSourceNode;
  stopSynth?: () => void;
  gain?: GainNode;
  type: VehicleId;
  timer?: ReturnType<typeof setTimeout>;
}

interface SpatialSirenHandle {
  src?: AudioBufferSourceNode;
  stopSynth?: () => void;
  panner: PannerNode;
  gain: GainNode;
  type: VehicleId;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;

  private buffers = new Map<string, AudioBuffer>();
  private loadingPromises = new Map<string, Promise<AudioBuffer | null>>();

  public muted = false;
  public volume = 0.75;
  public bgmEnabled = false;
  public narrationEnabled = true;

  private bgmSource: AudioBufferSourceNode | null = null;
  private activeSiren: ActiveSirenHandle | null = null;
  private spatialSiren: SpatialSirenHandle | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.28;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.92;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.sfxGain.connect(this.analyser);
      this.analyser.connect(this.masterGain);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getFrequencyData(): Uint8Array | null {
    if (!this.analyser || !this.freqData) return null;
    this.analyser.getByteFrequencyData(this.freqData);
    return this.freqData;
  }

  private async loadBuffer(key: string): Promise<AudioBuffer | null> {
    if (this.buffers.has(key)) return this.buffers.get(key) ?? null;
    if (this.loadingPromises.has(key)) return this.loadingPromises.get(key) ?? null;

    const url = AUDIO_FILES[key];
    if (!url) return null;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((buf) => {
        this.buffers.set(key, buf);
        this.loadingPromises.delete(key);
        return buf;
      })
      .catch(() => {
        this.loadingPromises.delete(key);
        return null;
      });

    this.loadingPromises.set(key, promise);
    return promise;
  }

  public setVolume(val: number): void {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public setMuted(isMuted: boolean): void {
    this.muted = isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.03
      );
    }
    if (this.muted) {
      this.stopNarration();
    }
  }

  public async toggleBgm(forceState: boolean | null = null): Promise<boolean> {
    const target = forceState === null ? !this.bgmEnabled : forceState;
    this.bgmEnabled = target;

    if (!target) {
      if (this.bgmSource) {
        try {
          this.bgmSource.stop();
        } catch {}
        this.bgmSource = null;
      }
      return false;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return false;
    const buf = await this.loadBuffer("bgm");
    if (!this.bgmEnabled) return false;

    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
      } catch {}
    }

    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(this.bgmGain);
      src.start();
      this.bgmSource = src;
    }
    return true;
  }

  public async playSfx(name: SfxName): Promise<void> {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const buf = await this.loadBuffer(name);
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.sfxGain);
      src.start();
      return;
    }
    this.playFallbackBeep(name);
  }

  private playFallbackBeep(name: SfxName): void {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    const freq =
      name === "benar" ? 784 : name === "menang" ? 880 : name === "klakson" ? 440 : name === "salah" ? 330 : 620;
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public async playSiren(
    type: VehicleId,
    options: { loop?: boolean; maxDurationMs?: number; onEnded?: () => void } = {}
  ): Promise<void> {
    this.stopSiren();
    if (this.muted) {
      if (options.onEnded) options.onEnded();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) {
      if (options.onEnded) options.onEnded();
      return;
    }

    const buf = await this.loadBuffer(type);
    const { loop = false, maxDurationMs, onEnded } = options;

    if (buf) {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = 0.72;
      src.buffer = buf;
      src.loop = loop;
      src.connect(gain);
      gain.connect(this.sfxGain);

      const handle: ActiveSirenHandle = { src, gain, type };
      src.onended = () => {
        if (this.activeSiren === handle) {
          if (handle.timer) clearTimeout(handle.timer);
          this.activeSiren = null;
          onEnded?.();
        }
      };

      if (maxDurationMs && maxDurationMs > 0) {
        handle.timer = setTimeout(() => {
          if (this.activeSiren === handle) {
            this.stopSiren();
            onEnded?.();
          }
        }, maxDurationMs);
      }

      src.start();
      this.activeSiren = handle;
      return;
    }

    // Fallback synthesizer jika berkas gagal di-fetch
    const synth = this.createSynthSiren(type, this.sfxGain);
    const handle: ActiveSirenHandle = { stopSynth: synth.stop, type };
    if (!loop || maxDurationMs) {
      handle.timer = setTimeout(() => {
        if (this.activeSiren === handle) {
          this.stopSiren();
          onEnded?.();
        }
      }, maxDurationMs || 3600);
    }
    this.activeSiren = handle;
  }

  public stopSiren(): void {
    if (!this.activeSiren) return;
    if (this.activeSiren.timer) clearTimeout(this.activeSiren.timer);
    try {
      this.activeSiren.src?.stop();
      this.activeSiren.stopSynth?.();
    } catch {}
    this.activeSiren = null;
  }

  public async startSpatialSiren(
    type: VehicleId,
    initialPos: { x: number; y: number; z: number } = { x: 0, y: 1.5, z: 36 }
  ): Promise<void> {
    this.stopSpatialSiren();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const listener = ctx.listener;
    if (listener.positionX) {
      listener.positionX.value = 0;
      listener.positionY.value = 1.6;
      listener.positionZ.value = 0;
      listener.forwardX.value = 0;
      listener.forwardY.value = 0;
      listener.forwardZ.value = -1;
      listener.upX.value = 0;
      listener.upY.value = 1;
      listener.upZ.value = 0;
    }

    const panner = ctx.createPanner();
    panner.panningModel = "HRTF";
    panner.distanceModel = "inverse";
    panner.refDistance = 5.5;
    panner.maxDistance = 110;
    panner.rolloffFactor = 1.15;

    const gain = ctx.createGain();
    gain.gain.value = 0.85;
    panner.connect(gain);
    gain.connect(this.sfxGain);

    this.applyPannerPosition(panner, initialPos.x, initialPos.y, initialPos.z);

    const buf = await this.loadBuffer(type);
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(panner);
      src.start();
      this.spatialSiren = { src, panner, gain, type };
    } else {
      const synth = this.createSynthSiren(type, panner);
      this.spatialSiren = { stopSynth: synth.stop, panner, gain, type };
    }
  }

  public updateSpatialSiren(relX: number, relY: number, relZ: number): void {
    if (!this.spatialSiren || !this.ctx) return;
    this.applyPannerPosition(this.spatialSiren.panner, relX, relY, relZ);

    const dist = Math.hypot(relX, relY, relZ);
    const proximityGain = Math.max(0.14, Math.min(1.15, 11.5 / (dist + 5.5)));
    this.spatialSiren.gain.gain.setTargetAtTime(proximityGain, this.ctx.currentTime, 0.05);
  }

  private applyPannerPosition(panner: PannerNode, x: number, y: number, z: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (panner.positionX) {
      panner.positionX.setTargetAtTime(x, t, 0.04);
      panner.positionY.setTargetAtTime(y, t, 0.04);
      panner.positionZ.setTargetAtTime(z, t, 0.04);
    } else if (typeof panner.setPosition === "function") {
      panner.setPosition(x, y, z);
    }
  }

  public stopSpatialSiren(): void {
    if (!this.spatialSiren) return;
    try {
      this.spatialSiren.src?.stop();
      this.spatialSiren.stopSynth?.();
      this.spatialSiren.panner.disconnect();
      this.spatialSiren.gain.disconnect();
    } catch {}
    this.spatialSiren = null;
  }

  private createSynthSiren(type: VehicleId, destination: AudioNode): { stop: () => void } {
    const ctx = this.ctx;
    if (!ctx) return { stop: () => {} };
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const outGain = ctx.createGain();

    osc.type = type === "jenazah" ? "sine" : "triangle";
    outGain.gain.value = 0.25;

    if (type === "ambulans") {
      osc.frequency.value = 770;
      lfo.type = "square";
      lfo.frequency.value = 1.0;
      lfoGain.gain.value = 110;
    } else if (type === "damkar") {
      osc.frequency.value = 680;
      lfo.type = "sine";
      lfo.frequency.value = 0.25;
      lfoGain.gain.value = 260;
    } else if (type === "polisi") {
      osc.frequency.value = 920;
      lfo.type = "sine";
      lfo.frequency.value = 3.0;
      lfoGain.gain.value = 280;
    } else {
      osc.frequency.value = 600;
      lfo.type = "sine";
      lfo.frequency.value = 0.5;
      lfoGain.gain.value = 100;
    }

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(outGain);
    outGain.connect(destination);
    osc.start();
    lfo.start();

    return {
      stop: () => {
        try {
          osc.stop();
        } catch {}
        try {
          lfo.stop();
        } catch {}
      },
    };
  }

  public setNarrationEnabled(enabled: boolean): void {
    this.narrationEnabled = enabled;
    if (!this.narrationEnabled) this.stopNarration();
  }

  public speak(text: string, options: { force?: boolean; onEnd?: () => void } = {}): boolean {
    if (typeof window === "undefined") return false;
    if (this.muted) return false;
    if (!this.narrationEnabled && !options.force) return false;
    if (!("speechSynthesis" in window) || !text) return false;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "id-ID";
      utter.rate = 0.96;
      utter.pitch = 1.06;
      utter.volume = Math.max(0.1, this.volume);
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang?.toLowerCase().startsWith("id"));
      if (idVoice) utter.voice = idVoice;
      if (options.onEnd) {
        utter.onend = options.onEnd;
        utter.onerror = options.onEnd;
      }
      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      return false;
    }
  }

  public stopNarration(): void {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }
}

export const audioEngine = new AudioEngine();
