"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VEHICLES, type RoleId, type VehicleId } from "@/lib/data";
import { audioEngine } from "@/lib/audio-engine";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export type GameLevel = 1 | 2 | 3;

export interface RadarSnapshot {
  active: boolean;
  safe: boolean;
  dir: "behind" | "left" | "right";
  vehicleType?: VehicleId;
  label: string;
  desc: string;
  proximityPct: number;
}

export interface GameHudSnapshot {
  cleared: number;
  totalWaves: number;
  score: number;
  laneLabel: string;
  braking: boolean;
  pedState: "wait" | "crossing" | "retreating";
  radar: RadarSnapshot;
}

export interface GameCanvasHandle {
  startLevel: () => void;
  actionLeft: () => void;
  actionCenter: () => void;
  actionRight: () => void;
  setPaused: (paused: boolean) => void;
  resetToIdle: () => void;
}

export interface GameCanvasProps {
  level: GameLevel;
  role: RoleId;
  running: boolean;
  paused: boolean;
  onHudUpdate: (snap: GameHudSnapshot) => void;
  onToast: (msg: string, tone: "good" | "gentle") => void;
  onBumpFlash: () => void;
  onFinish: (score: number, stars: number) => void;
}

const LANE_X = [-3.65, -1.35, 1.35];
const LANE_NAMES = ["Bahu Kiri", "Lajur Kiri", "Lajur Kanan"];

const ROLE_DIMS: Record<RoleId, { name: string; halfW: number; halfL: number; laneSpeed: number }> = {
  mobil: { name: "Pengemudi Mobil", halfW: 0.96, halfL: 1.85, laneSpeed: 8.5 },
  motor: { name: "Pengendara Motor", halfW: 0.52, halfL: 1.05, laneSpeed: 11.5 },
  pejalan: { name: "Pejalan Kaki", halfW: 0.45, halfL: 0.45, laneSpeed: 4.5 },
};

interface WaveDef {
  type: VehicleId;
  dir: "behind" | "left" | "right";
  label: string;
}

export const LEVEL_CONFIGS: Record<
  GameLevel,
  {
    title: string;
    shortTitle: string;
    descDriver: string;
    descPedestrian: string;
    waves: WaveDef[];
    trafficCount: number;
    isIntersection: boolean;
  }
> = {
  1: {
    title: "Level 1: Kendaraan dari Belakang",
    shortTitle: "Dari Belakang",
    descDriver:
      "Kamu melaju di lajur kiri Indonesia. Saat sirene terdengar dari belakang, melambat dan menepi ke Bahu Kiri agar tidak menghalangi atau tersenggol!",
    descPedestrian:
      "Kamu berdiri di trotoar zebra cross! Sebrangi saat jalan sepi, tapi jika mendengar sirene mendekat, segera berhenti atau mundur ke trotoar ya!",
    waves: [
      { type: "ambulans", dir: "behind", label: "Ambulans dari Belakang" },
      { type: "damkar", dir: "behind", label: "Pemadam Kebakaran dari Belakang" },
    ],
    trafficCount: 0,
    isIntersection: false,
  },
  2: {
    title: "Level 2: Jalan Ramai",
    shortTitle: "Jalan Ramai",
    descDriver:
      "Jalan lebih ramai! Hati-hati jangan menabrak mobil lain saat pindah lajur, lalu beri ruang aman untuk Polisi, Ambulans, dan Iring-iringan Jenazah.",
    descPedestrian:
      "Jalan ramai dengan beberapa kendaraan! Perhatikan celah aman di zebra cross dan selalu tunggu kendaraan prioritas lewat dulu.",
    waves: [
      { type: "polisi", dir: "behind", label: "Mobil Polisi dari Belakang" },
      { type: "ambulans", dir: "behind", label: "Ambulans dari Belakang" },
      { type: "jenazah", dir: "behind", label: "Iring-iringan Jenazah dari Belakang" },
    ],
    trafficCount: 3,
    isIntersection: false,
  },
  3: {
    title: "Level 3: Situasi Persimpangan",
    shortTitle: "Persimpangan",
    descDriver:
      'Kamu di persimpangan berlampu lalu lintas! Kendaraan prioritas bisa datang dari KIRI, KANAN, atau BELAKANG. Tekan "Pelan / Berhenti" atau menepi ke Bahu Kiri!',
    descPedestrian:
      "Kamu menyeberang di persimpangan ramai! Perhatikan arah sirene pada radar—jangan berada di tengah zebra cross saat kendaraan prioritas melintas!",
    waves: [
      { type: "damkar", dir: "left", label: "Pemadam Kebakaran dari KIRI Persimpangan" },
      { type: "ambulans", dir: "right", label: "Ambulans dari KANAN Persimpangan" },
      { type: "polisi", dir: "behind", label: "Mobil Polisi dari BELAKANG Persimpangan" },
    ],
    trafficCount: 2,
    isIntersection: true,
  },
};

interface ActivePriority {
  group: THREE.Group;
  type: VehicleId;
  dir: "behind" | "left" | "right";
  label: string;
  x: number;
  z: number;
  vx: number;
  vz: number;
  rotA: THREE.Mesh | null;
  rotB: THREE.Mesh | null;
  scored: boolean;
  horned: boolean;
  bumped: boolean;
}

interface TrafficCar {
  group: THREE.Group;
  x: number;
  isOpposite: boolean;
  speed: number;
}

const GameCanvas = React.forwardRef<GameCanvasHandle, GameCanvasProps>(function GameCanvas(
  { level, role, running, paused, onHudUpdate, onToast, onBumpFlash, onFinish },
  ref
) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [webglError, setWebglError] = useState(false);

  // Refs dinamis agar loop 60 FPS tidak memicu re-render React berlebih
  const stateRef = useRef({
    level,
    role,
    running,
    paused,
    reducedMotion,
    score: 100,
    waveIndex: 0,
    clearedCount: 0,
    waveDelayTimer: 1.0,
    playerLane: 1,
    playerX: LANE_X[1],
    braking: false,
    pedX: -5.65,
    pedState: "wait" as "wait" | "crossing" | "retreating",
    pedWalkPhase: 0,
    bounceVelX: 0,
    bounceY: 0,
    bounceVelY: 0,
    bounceTiltZ: 0,
    cameraShake: 0,
    bumpCooldown: 0,
    lastHudPush: 0,
    crossingResetTimer: null as ReturnType<typeof setTimeout> | null,
  });

  stateRef.current.level = level;
  stateRef.current.role = role;
  stateRef.current.running = running;
  stateRef.current.paused = paused;
  stateRef.current.reducedMotion = reducedMotion;

  const callbacksRef = useRef({ onHudUpdate, onToast, onBumpFlash, onFinish });
  callbacksRef.current = { onHudUpdate, onToast, onBumpFlash, onFinish };

  const worldRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    actorMesh: THREE.Object3D | null;
    pedParts: Record<string, THREE.Object3D> | null;
    roadDashes: THREE.Mesh[];
    sceneryItems: THREE.Group[];
    intersectionGroup: THREE.Group;
    pedZebraGroup: THREE.Group;
    trafficCars: TrafficCar[];
    activePriority: ActivePriority | null;
    modelCache: Map<string, THREE.Group>;
  } | null>(null);

  const isPedOnSidewalk = (pedX: number) => pedX <= -5.05 || pedX >= 5.1;

  const computeLaneLabel = () => {
    const s = stateRef.current;
    if (s.role === "pejalan") {
      if (s.pedState === "crossing") return "🚶 Menyeberang Zebra Cross";
      if (s.pedX <= -5.05) return "Trotoar Kiri (Aman)";
      if (s.pedX >= 5.1) return "Trotoar Seberang (Aman)";
      return s.pedState === "retreating" ? "⬅️ Mundur ke Trotoar" : "Berhenti di Zebra Cross";
    }
    const prefix = s.role === "motor" ? "🏍️ " : "🚗 ";
    return prefix + (s.braking ? `${LANE_NAMES[s.playerLane]} • Pelan` : LANE_NAMES[s.playerLane]);
  };

  const isGivingWay = (dir: "behind" | "left" | "right") => {
    const s = stateRef.current;
    if (s.role === "pejalan") {
      return isPedOnSidewalk(s.pedX) && s.pedState !== "crossing";
    }
    if (dir === "behind") {
      return s.playerLane === 0 || (s.playerLane === 1 && s.braking);
    }
    return s.braking || s.playerLane === 0;
  };

  const buildIdleRadar = (): RadarSnapshot => {
    const s = stateRef.current;
    return {
      active: false,
      safe: true,
      dir: "behind",
      label:
        s.role === "pejalan"
          ? "Jalan Sedang Sepi — Boleh Menyeberang!"
          : "Jalan Lancar — Tetap Fokus!",
      desc:
        s.role === "pejalan"
          ? 'Klik "Mulai Menyeberang" di zebra cross, dan bersiap berhenti bila sirene berbunyi.'
          : "Dengarkan suara sirene dan perhatikan radar ini bila kendaraan prioritas mendekat.",
      proximityPct: 0,
    };
  };

  const pushHud = (radarOverride?: RadarSnapshot) => {
    const s = stateRef.current;
    const cfg = LEVEL_CONFIGS[s.level];
    const p = worldRef.current?.activePriority;
    let radar = radarOverride;
    if (!radar) {
      if (p) {
        const actorX = s.role === "pejalan" ? s.pedX : s.playerX;
        const dist = Math.hypot(p.x - actorX, p.z);
        const safe = isGivingWay(p.dir);
        radar = {
          active: true,
          safe,
          dir: p.dir,
          vehicleType: p.type,
          label: `🚨 ${p.label}!`,
          desc: safe
            ? s.role === "pejalan"
              ? "✅ Aman! Kamu menunggu di trotoar sampai kendaraan prioritas lewat."
              : "✅ Posisi kamu sudah aman! Tunggu sebentar sampai kendaraan prioritas melintas."
            : s.role === "pejalan"
              ? 'Bahaya tertabrak! Segera "Mundur ke Trotoar" atau "Berhenti Tunggu"!'
              : p.dir === "behind"
                ? "Segera geser ke BAHU KIRI dan tekan Pelan/Berhenti!"
                : 'Persimpangan! Tekan "Pelan / Berhenti" atau menepi ke Bahu Kiri!',
          proximityPct: Math.max(8, Math.min(100, Math.round((1 - dist / 46) * 100))),
        };
      } else {
        radar = buildIdleRadar();
      }
    }

    callbacksRef.current.onHudUpdate({
      cleared: s.clearedCount,
      totalWaves: cfg.waves.length,
      score: s.score,
      laneLabel: computeLaneLabel(),
      braking: s.braking,
      pedState: s.pedState,
      radar,
    });
  };

  const cloneModel = (key: string, fallbackColor = 0x2563eb): THREE.Object3D => {
    const w = worldRef.current;
    if (w?.modelCache.has(key)) {
      const clone = w.modelCache.get(key)!.clone(true);
      clone.traverse((o) => {
        if ((o as THREE.Mesh).isMesh && (o.name === "rotator_a" || o.name === "rotator_b")) {
          const m = o as THREE.Mesh;
          m.material = (m.material as THREE.Material).clone();
        }
      });
      return clone;
    }
    const size: [number, number, number] =
      key === "pejalan" ? [0.6, 1.5, 0.5] : key === "motor" ? [0.8, 1.2, 2.0] : [1.8, 1.2, 3.6];
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      new THREE.MeshStandardMaterial({ color: fallbackColor })
    );
    mesh.position.y = size[1] / 2;
    return mesh;
  };

  const spawnRoleActor = () => {
    const w = worldRef.current;
    if (!w) return;
    const s = stateRef.current;

    if (w.actorMesh) {
      w.scene.remove(w.actorMesh);
      w.actorMesh = null;
    }
    w.pedParts = null;

    if (s.role === "pejalan") {
      const actor = cloneModel("pejalan", 0x2563eb);
      actor.scale.set(1.22, 1.22, 1.22);
      actor.rotation.y = Math.PI / 2;
      actor.position.set(s.pedX, 0.19, 0);
      const parts: Record<string, THREE.Object3D> = {};
      actor.traverse((o) => {
        if (
          [
            "kaki_kiri",
            "kaki_kanan",
            "tangan_kiri",
            "tangan_kanan",
            "sepatu_kiri",
            "sepatu_kanan",
          ].includes(o.name)
        ) {
          parts[o.name] = o;
        }
      });
      w.pedParts = parts;
      w.actorMesh = actor;
    } else if (s.role === "motor") {
      const actor = cloneModel("motor", 0xf97316);
      actor.rotation.y = Math.PI;
      actor.position.set(s.playerX, 0, 0);
      w.actorMesh = actor;
    } else {
      const actor = cloneModel("mobil", 0x0d9488);
      actor.rotation.y = Math.PI;
      actor.position.set(s.playerX, 0, 0);
      w.actorMesh = actor;
    }

    w.scene.add(w.actorMesh);
    w.pedZebraGroup.visible = s.role === "pejalan";
    w.intersectionGroup.visible = LEVEL_CONFIGS[s.level].isIntersection;
  };

  const clearDynamicEntities = () => {
    audioEngine.stopSpatialSiren();
    const w = worldRef.current;
    if (!w) return;
    if (w.activePriority) {
      w.scene.remove(w.activePriority.group);
      w.activePriority = null;
    }
    w.trafficCars.forEach((c) => w.scene.remove(c.group));
    w.trafficCars = [];
  };

  const resetRolePositions = () => {
    const s = stateRef.current;
    if (s.crossingResetTimer) {
      clearTimeout(s.crossingResetTimer);
      s.crossingResetTimer = null;
    }
    s.playerLane = 1;
    s.playerX = LANE_X[1];
    s.braking = false;
    s.pedX = -5.65;
    s.pedState = "wait";
    s.pedWalkPhase = 0;
    s.bounceVelX = 0;
    s.bounceY = 0;
    s.bounceVelY = 0;
    s.bounceTiltZ = 0;
    s.cameraShake = 0;
    s.bumpCooldown = 0;
  };

  const triggerBounceCollision = (message: string, pushDirX = -1) => {
    const s = stateRef.current;
    if (s.bumpCooldown > 0) return;
    s.bumpCooldown = 1.25;
    s.score = Math.max(20, s.score - 20);
    audioEngine.playSfx("klakson");

    s.bounceVelX = pushDirX * 10.5;
    s.bounceVelY = s.role === "pejalan" ? 4.8 : 2.6;
    s.bounceTiltZ = pushDirX * 0.24;
    s.cameraShake = s.reducedMotion ? 0 : 0.42;

    if (s.role === "pejalan") {
      s.pedState = "retreating";
    } else if (pushDirX < 0 && s.playerLane > 0) {
      s.playerLane -= 1;
    } else if (pushDirX > 0 && s.playerLane < 2) {
      s.playerLane += 1;
    }

    if (typeof navigator !== "undefined" && "vibrate" in navigator && !audioEngine.muted) {
      try {
        navigator.vibrate(40);
      } catch {}
    }

    callbacksRef.current.onBumpFlash();
    callbacksRef.current.onToast(message, "gentle");
    pushHud();
  };

  useImperativeHandle(ref, () => ({
    startLevel() {
      const w = worldRef.current;
      const s = stateRef.current;
      s.running = true;
      s.paused = false;
      clearDynamicEntities();
      resetRolePositions();
      spawnRoleActor();

      s.score = 100;
      s.waveIndex = 0;
      s.clearedCount = 0;
      s.waveDelayTimer = 1.0;

      const cfg = LEVEL_CONFIGS[s.level];
      if (w) {
        w.intersectionGroup.visible = cfg.isIntersection;
        const colors = [0xf59e0b, 0x6366f1, 0xec4899, 0x10b981];
        for (let i = 0; i < cfg.trafficCount; i++) {
          const group = cloneModel("mobil", colors[i % colors.length]) as THREE.Group;
          group.traverse((o) => {
            if ((o as THREE.Mesh).isMesh && o.name === "bodi_bawah") {
              const m = o as THREE.Mesh;
              const mat = (m.material as THREE.MeshStandardMaterial).clone();
              mat.color.setHex(colors[i % colors.length]);
              m.material = mat;
            }
          });
          const isOpposite = i % 2 === 0;
          const x = isOpposite ? 4.35 : LANE_X[1];
          const z = isOpposite ? -36 - i * 20 : -24 - i * 26;
          group.rotation.y = isOpposite ? 0 : Math.PI;
          group.position.set(x, 0, z);
          w.scene.add(group);
          w.trafficCars.push({ group, x, isOpposite, speed: isOpposite ? 13 : 6.5 });
        }
      }

      pushHud(buildIdleRadar());

      if (s.role === "pejalan") {
        callbacksRef.current.onToast(
          "🚶 Kamu di trotoar zebra cross! Sebrangi saat aman, tunggu bila ada sirene!",
          "good"
        );
      } else if (s.role === "motor") {
        callbacksRef.current.onToast(
          "🏍️ Naik motor di Lajur Kiri! Dengar sirene? Pelan & menepi ke kiri!",
          "good"
        );
      } else {
        callbacksRef.current.onToast(
          "🚗 Melaju di Lajur Kiri! Dengar sirene? Pelan & menepi ke Bahu Kiri!",
          "good"
        );
      }
    },

    actionLeft() {
      const s = stateRef.current;
      if (!s.running || s.paused) return;
      audioEngine.playSfx("klik");
      if (s.role === "pejalan") {
        s.pedState = "retreating";
        callbacksRef.current.onToast("⬅️ Bagus! Kembali mundur ke trotoar yang aman.", "good");
      } else if (s.playerLane > 0) {
        s.playerLane -= 1;
      }
      pushHud();
    },

    actionRight() {
      const s = stateRef.current;
      if (!s.running || s.paused) return;
      audioEngine.playSfx("klik");
      if (s.role === "pejalan") {
        s.pedState = "crossing";
        if (worldRef.current?.activePriority) {
          callbacksRef.current.onToast(
            "⚠️ Hati-hati ada sirene! Sebaiknya tunggu di trotoar dulu!",
            "gentle"
          );
        } else {
          callbacksRef.current.onToast(
            "🚶 Mulai menyeberang di zebra cross — tetap waspada ya!",
            "good"
          );
        }
      } else if (s.playerLane < 2) {
        s.playerLane += 1;
      }
      pushHud();
    },

    actionCenter() {
      const s = stateRef.current;
      if (!s.running || s.paused) return;
      audioEngine.playSfx("klik");
      if (s.role === "pejalan") {
        s.pedState = "wait";
        if (isPedOnSidewalk(s.pedX)) {
          callbacksRef.current.onToast(
            "🛑 Hebat! Berhenti menunggu dengan aman di trotoar.",
            "good"
          );
        } else {
          callbacksRef.current.onToast(
            "🛑 Berhenti! Jika ada kendaraan mendekat, segera mundur ke trotoar!",
            "gentle"
          );
        }
      } else {
        s.braking = !s.braking;
      }
      pushHud();
    },

    setPaused(isPaused: boolean) {
      stateRef.current.paused = isPaused;
      if (isPaused) {
        audioEngine.stopSpatialSiren();
      }
    },

    resetToIdle() {
      clearDynamicEntities();
      resetRolePositions();
      spawnRoleActor();
      pushHud(buildIdleRadar());
    },
  }));

  // Ganti aktor & reset lingkungan setiap kali peran atau level berubah saat idle
  useEffect(() => {
    if (!worldRef.current) return;
    clearDynamicEntities();
    resetRolePositions();
    spawnRoleActor();
    pushHud(buildIdleRadar());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, level]);

  // Inisialisasi Three.js sekali dengan cleanup penuh (aman React StrictMode)
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = wrap.clientWidth || 720;
    const height = wrap.clientHeight || 430;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x93d5ff);
    scene.fog = new THREE.Fog(0x93d5ff, 40, 108);

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.2, 140);
    camera.position.set(-1.1, 4.0, 7.8);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Pencahayaan siang cerah
    scene.add(new THREE.HemisphereLight(0xffffff, 0x86efac, 1.28));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.38);
    sun.position.set(16, 28, 12);
    scene.add(sun);

    // Rumput & aspal lajur kiri Indonesia
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 220),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.95 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -0.05;
    scene.add(grass);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(12.2, 220),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
    );
    road.rotation.x = -Math.PI / 2;
    scene.add(road);

    const curbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
    const leftSidewalk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 220), curbMat);
    leftSidewalk.position.set(-7.8, 0.08, 0);
    scene.add(leftSidewalk);
    const rightSidewalk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 220), curbMat);
    rightSidewalk.position.set(7.8, 0.08, 0);
    scene.add(rightSidewalk);

    const lineWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lineYellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    const shoulderLine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 220), lineWhiteMat);
    shoulderLine.rotation.x = -Math.PI / 2;
    shoulderLine.position.set(-2.55, 0.015, 0);
    scene.add(shoulderLine);

    const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 220), lineYellowMat);
    centerLine.rotation.x = -Math.PI / 2;
    centerLine.position.set(2.85, 0.015, 0);
    scene.add(centerLine);

    const roadDashes: THREE.Mesh[] = [];
    const dashGeo = new THREE.PlaneGeometry(0.18, 3.2);
    for (let z = -90; z <= 45; z += 8) {
      const dash = new THREE.Mesh(dashGeo, lineWhiteMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0.0, 0.02, z);
      scene.add(dash);
      roadDashes.push(dash);
    }

    const sceneryItems: THREE.Group[] = [];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 });
    const houseColors = [0xfef3c7, 0xdbeafe, 0xfce7f3, 0xdcfce7];
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });

    for (let i = 0; i < 18; i++) {
      const z = -90 + i * 8.5;
      for (const side of [-1, 1]) {
        const g = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.8, 7), trunkMat);
        trunk.position.y = 0.9;
        const crown = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.8, 7), leafMat);
        crown.position.y = 2.8;
        g.add(trunk, crown);

        if (i % 2 === 0) {
          const hMat = new THREE.MeshStandardMaterial({
            color: houseColors[(i + (side > 0 ? 1 : 0)) % houseColors.length],
            roughness: 0.85,
          });
          const house = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.2, 4.0), hMat);
          house.position.set(side * 4.6, 1.6, 0);
          const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.8, 4), roofMat);
          roof.rotation.y = Math.PI / 4;
          roof.position.set(side * 4.6, 4.1, 0);
          g.add(house, roof);
        }

        g.position.set(side * 10.0, 0, z);
        scene.add(g);
        sceneryItems.push(g);
      }
    }

    // Zebra Cross khusus peran Pejalan Kaki (z = 0)
    const pedZebraGroup = new THREE.Group();
    for (let x = -5.0; x <= 5.0; x += 1.0) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.8), lineWhiteMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(x, 0.028, 0);
      pedZebraGroup.add(stripe);
    }
    const signPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    signPole.position.set(-6.5, 1.6, -2.0);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.9, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })
    );
    signBoard.position.set(-6.5, 3.0, -2.0);
    pedZebraGroup.add(signPole, signBoard);
    pedZebraGroup.visible = stateRef.current.role === "pejalan";
    scene.add(pedZebraGroup);

    // Persimpangan & Lampu APILL (Level 3)
    const intersectionGroup = new THREE.Group();
    const crossRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 12.0),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
    );
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.set(0, 0.01, -13);
    intersectionGroup.add(crossRoad);
    for (let x = -5.2; x <= 5.2; x += 1.05) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.2), lineWhiteMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(x, 0.025, -6.2);
      intersectionGroup.add(stripe);
    }
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 5.4, 8), poleMat);
    pole.position.set(-6.6, 2.7, -7.2);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 0.18), poleMat);
    arm.position.set(-4.6, 5.2, -7.2);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.5, 0.5), poleMat);
    box.position.set(-2.9, 4.7, -7.2);
    const redLamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    redLamp.position.set(-2.9, 5.1, -6.92);
    const greenLamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    greenLamp.position.set(-2.9, 4.3, -6.92);
    intersectionGroup.add(pole, arm, box, redLamp, greenLamp);
    intersectionGroup.visible = LEVEL_CONFIGS[stateRef.current.level].isIntersection;
    scene.add(intersectionGroup);

    const modelCache = new Map<string, THREE.Group>();
    worldRef.current = {
      scene,
      camera,
      renderer,
      actorMesh: null,
      pedParts: null,
      roadDashes,
      sceneryItems,
      intersectionGroup,
      pedZebraGroup,
      trafficCars: [],
      activePriority: null,
      modelCache,
    };

    spawnRoleActor();

    // Muat seluruh 7 model .glb secara paralel dengan flag cancelled
    let cancelled = false;
    const loader = new GLTFLoader();
    const modelPaths: Array<[string, string]> = [
      ["mobil", "/assets/models/mobil-pemain.glb"],
      ["motor", "/assets/models/motor-pemain.glb"],
      ["pejalan", "/assets/models/pejalan-kaki.glb"],
      ["ambulans", VEHICLES.ambulans.modelUrl],
      ["damkar", VEHICLES.damkar.modelUrl],
      ["polisi", VEHICLES.polisi.modelUrl],
      ["jenazah", VEHICLES.jenazah.modelUrl],
    ];

    Promise.all(
      modelPaths.map(([k, url]) =>
        loader
          .loadAsync(url)
          .then((gltf) => {
            if (!cancelled) modelCache.set(k, gltf.scene);
          })
          .catch(() => {})
      )
    ).then(() => {
      if (!cancelled && worldRef.current) {
        spawnRoleActor();
      }
    });

    const handleResize = () => {
      if (!wrap) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener("resize", handleResize);
    const ro = new ResizeObserver(handleResize);
    ro.observe(wrap);

    const spawnNextPriorityWave = () => {
      const w = worldRef.current;
      const s = stateRef.current;
      if (!w) return;
      const cfg = LEVEL_CONFIGS[s.level];

      if (s.waveIndex >= cfg.waves.length) {
        clearDynamicEntities();
        audioEngine.playSfx("menang");
        const stars = s.score >= 85 ? 3 : s.score >= 60 ? 2 : 1;
        callbacksRef.current.onFinish(s.score, stars);
        return;
      }

      const wave = cfg.waves[s.waveIndex];
      const vData = VEHICLES[wave.type];
      const group = cloneModel(wave.type, 0xdc2626) as THREE.Group;

      let rotA: THREE.Mesh | null = null;
      let rotB: THREE.Mesh | null = null;
      group.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          if (o.name === "rotator_a") rotA = o as THREE.Mesh;
          if (o.name === "rotator_b") rotB = o as THREE.Mesh;
        }
      });

      let dir: "behind" | "left" | "right" = wave.dir;
      let label = wave.label;
      let x = LANE_X[2];
      let z = 36;
      let vx = 0;
      let vz = -16.5;

      if (s.role === "pejalan") {
        const useLeftLane = s.waveIndex % 2 === 0;
        x = useLeftLane ? LANE_X[1] : LANE_X[2];
        z = 36;
        vx = 0;
        vz = -15.0;
        dir = "behind";
        label = `${vData.shortName} Mendekati Zebra Cross`;
        group.rotation.y = Math.PI;
      } else if (dir === "behind") {
        x = LANE_X[2];
        z = 36;
        vx = 0;
        vz = -16.5;
        group.rotation.y = Math.PI;
      } else if (dir === "left") {
        x = -38;
        z = -13;
        vx = 16.0;
        vz = 0;
        group.rotation.y = Math.PI / 2;
      } else {
        x = 38;
        z = -13;
        vx = -16.0;
        vz = 0;
        group.rotation.y = -Math.PI / 2;
      }

      group.position.set(x, 0, z);
      w.scene.add(group);
      w.activePriority = {
        group,
        type: wave.type,
        dir,
        label,
        x,
        z,
        vx,
        vz,
        rotA,
        rotB,
        scored: false,
        horned: false,
        bumped: false,
      };

      const refX = s.role === "pejalan" ? s.pedX : s.playerX;
      audioEngine.startSpatialSiren(vData.sirenKey, { x: x - refX, y: 1.5, z });
      pushHud();
    };

    let lastTime = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const w = worldRef.current;
      if (!w || document.hidden) {
        lastTime = now;
        return;
      }

      const realDt = Math.max(0.001, (now - lastTime) / 1000);
      const dt = Math.min(0.22, realDt);
      lastTime = now;
      const elapsed = now / 1000;
      const s = stateRef.current;

      if (!s.paused) {
        // Fisika mantul (bounce)
        if (s.bumpCooldown > 0) s.bumpCooldown = Math.max(0, s.bumpCooldown - dt);
        if (Math.abs(s.bounceVelX) > 0.05) {
          if (s.role === "pejalan") {
            s.pedX = Math.max(-6.6, Math.min(6.4, s.pedX + s.bounceVelX * dt));
          } else {
            s.playerX = Math.max(-4.3, Math.min(2.1, s.playerX + s.bounceVelX * dt));
          }
          s.bounceVelX *= Math.pow(0.04, dt);
        } else {
          s.bounceVelX = 0;
        }
        if (s.bounceY > 0 || s.bounceVelY !== 0) {
          s.bounceY += s.bounceVelY * dt;
          s.bounceVelY -= 18.0 * dt;
          if (s.bounceY <= 0) {
            s.bounceY = 0;
            s.bounceVelY = 0;
          }
        }
        s.bounceTiltZ *= Math.pow(0.03, dt);

        // Gerak aktor utama
        if (s.role === "pejalan") {
          const walkSpeed = 3.4;
          let isMoving = false;
          const wasOnSidewalk = isPedOnSidewalk(s.pedX);
          if (s.running) {
            if (s.pedState === "crossing") {
              s.pedX += walkSpeed * dt;
              isMoving = true;
              if (w.actorMesh) w.actorMesh.rotation.y = Math.PI / 2;
              if (s.pedX >= 5.8) {
                s.pedX = 5.8;
                s.pedState = "wait";
                audioEngine.playSfx("benar");
                callbacksRef.current.onToast(
                  "🌟 Hebat! Kamu menyeberang zebra cross dengan aman!",
                  "good"
                );
                s.crossingResetTimer = setTimeout(() => {
                  if (stateRef.current.role === "pejalan" && stateRef.current.pedX >= 5.6) {
                    stateRef.current.pedX = -5.65;
                    pushHud();
                  }
                }, 1200);
                pushHud();
              }
            } else if (s.pedState === "retreating") {
              if (s.pedX > -5.65) {
                s.pedX = Math.max(-5.65, s.pedX - walkSpeed * 1.3 * dt);
                isMoving = true;
                if (w.actorMesh) w.actorMesh.rotation.y = -Math.PI / 2;
              } else {
                s.pedState = "wait";
                if (w.actorMesh) w.actorMesh.rotation.y = Math.PI / 2;
                pushHud();
              }
            }
          }
          if (wasOnSidewalk !== isPedOnSidewalk(s.pedX)) {
            pushHud();
          }
          if (w.actorMesh) {
            const groundY = isPedOnSidewalk(s.pedX) ? 0.19 : 0.02;
            w.actorMesh.position.set(s.pedX, groundY + s.bounceY, 0);
            w.actorMesh.rotation.z = s.bounceTiltZ;
            if (w.pedParts) {
              const swing = isMoving ? Math.sin((s.pedWalkPhase += dt * 11)) * 0.14 : 0;
              if (w.pedParts.kaki_kiri) w.pedParts.kaki_kiri.position.z = swing;
              if (w.pedParts.sepatu_kiri) w.pedParts.sepatu_kiri.position.z = 0.04 + swing;
              if (w.pedParts.kaki_kanan) w.pedParts.kaki_kanan.position.z = -swing;
              if (w.pedParts.sepatu_kanan) w.pedParts.sepatu_kanan.position.z = 0.04 - swing;
              if (w.pedParts.tangan_kiri) w.pedParts.tangan_kiri.position.z = -swing;
              if (w.pedParts.tangan_kanan) w.pedParts.tangan_kanan.position.z = swing;
            }
          }
        } else {
          const targetX = LANE_X[s.playerLane];
          const prevX = s.playerX;
          s.playerX += (targetX - s.playerX) * Math.min(1, dt * ROLE_DIMS[s.role].laneSpeed);
          if (w.actorMesh) {
            w.actorMesh.position.set(s.playerX, s.bounceY, 0);
            const steerLean = s.role === "motor" ? (prevX - s.playerX) * 2.2 : 0;
            w.actorMesh.rotation.z = steerLean + s.bounceTiltZ;
          }
        }

        // Kamera mengikuti peran
        let desiredPos: THREE.Vector3;
        let lookTarget: THREE.Vector3;
        if (s.role === "pejalan") {
          desiredPos = new THREE.Vector3(Math.min(-1.5, s.pedX - 2.6), 4.6, 8.8);
          lookTarget = new THREE.Vector3(s.pedX * 0.45 + 0.8, 1.15, -3.5);
        } else if (s.role === "motor") {
          desiredPos = new THREE.Vector3(s.playerX * 0.82, 2.95, 5.4);
          lookTarget = new THREE.Vector3(s.playerX * 0.55, 1.05, -16);
        } else {
          desiredPos = new THREE.Vector3(s.playerX * 0.72, 4.1, 7.8);
          lookTarget = new THREE.Vector3(s.playerX * 0.45, 1.1, -14);
        }

        if (s.cameraShake > 0 && !s.reducedMotion) {
          s.cameraShake = Math.max(0, s.cameraShake - dt * 1.4);
          const amt = s.cameraShake * 0.55;
          desiredPos.x += (Math.random() - 0.5) * amt;
          desiredPos.y += (Math.random() - 0.5) * amt * 0.6;
        }
        w.camera.position.lerp(desiredPos, 0.12);
        w.camera.lookAt(lookTarget);

        // Logika gameplay saat berjalan
        if (s.running) {
          const cfg = LEVEL_CONFIGS[s.level];
          const roadSpeed =
            s.role === "pejalan"
              ? 0
              : cfg.isIntersection
                ? s.braking
                  ? 0
                  : 2.5
                : s.braking
                  ? 3.0
                  : s.role === "motor"
                    ? 15.5
                    : 14.0;

          if (roadSpeed > 0) {
            w.roadDashes.forEach((d) => {
              d.position.z += roadSpeed * dt;
              if (d.position.z > 45) d.position.z -= 136;
            });
            w.sceneryItems.forEach((sc) => {
              sc.position.z += roadSpeed * dt;
              if (sc.position.z > 42) sc.position.z -= 153;
            });
          }

          const roleDim = ROLE_DIMS[s.role];
          const actorX = s.role === "pejalan" ? s.pedX : s.playerX;

          // Lalu lintas biasa + deteksi anti-tembus
          w.trafficCars.forEach((c) => {
            if (c.isOpposite) {
              c.group.position.z += (c.speed + roadSpeed * 0.4) * dt;
              if (c.group.position.z > 32) c.group.position.z = -85;
            } else {
              const relSpd = s.role === "pejalan" ? -c.speed : roadSpeed - c.speed;
              c.group.position.z += relSpd * dt;
              if (c.group.position.z > 30) c.group.position.z = -75;
              if (c.group.position.z < -85) c.group.position.z = 26;
            }

            const dx = Math.abs(c.group.position.x - actorX);
            const dz = Math.abs(c.group.position.z);
            if (dx < roleDim.halfW + 0.92 && dz < roleDim.halfL + 1.75) {
              const pushDir = actorX <= c.group.position.x ? -1 : 1;
              c.group.position.z -= 3.8;
              triggerBounceCollision(
                s.role === "pejalan"
                  ? "💥 TIN-TIN! Ada mobil lewat di zebra cross! Kamu terpental mundur ke trotoar."
                  : "💥 TIN-TIN! Hati-hati, hampir bersenggolan dengan kendaraan lain! Jaga jarak aman ya!",
                pushDir
              );
            }
          });

          // Gelombang kendaraan prioritas
          if (!w.activePriority) {
            s.waveDelayTimer -= realDt;
            if (s.waveDelayTimer <= 0) spawnNextPriorityWave();
          } else {
            const p = w.activePriority;
            if (p.rotA && p.rotB) {
              const matA = p.rotA.material as THREE.MeshStandardMaterial;
              const matB = p.rotB.material as THREE.MeshStandardMaterial;
              if (s.reducedMotion) {
                matA.emissiveIntensity = 1.2;
                matB.emissiveIntensity = 1.2;
              } else {
                matA.emissiveIntensity = Math.sin(elapsed * 16) > 0 ? 2.0 : 0.15;
                matB.emissiveIntensity = Math.sin(elapsed * 16) <= 0 ? 2.0 : 0.15;
              }
            }

            const safe = isGivingWay(p.dir);
            let speedFactor = 1.0;

            if (!p.horned && !safe) {
              const approachingBehind =
                p.dir === "behind" && p.z > 5.5 && p.z < 18 && Math.abs(p.x - actorX) < 1.8;
              const approachingCross =
                (p.dir === "left" || p.dir === "right") && Math.abs(p.x - actorX) < 18;
              const approachingPed =
                s.role === "pejalan" && !isPedOnSidewalk(s.pedX) && p.z > 4.5 && p.z < 19;
              if (approachingBehind || approachingCross || approachingPed) {
                p.horned = true;
                audioEngine.playSfx("klakson");
                callbacksRef.current.onToast(
                  s.role === "pejalan"
                    ? "📣 TIN-TIN! Ada sirene mendekati zebra cross! Segera mundur ke trotoar!"
                    : "📣 TIN-TIN! Kendaraan prioritas meminta jalan! Segera menepi ke kiri!",
                  "gentle"
                );
              }
            }

            // Swept-segment anti-tembus bounding box
            const prevPx = p.x;
            const prevPz = p.z;
            const nextPx = p.x + p.vx * speedFactor * dt;
            const nextPz = p.z + p.vz * speedFactor * dt;
            const hitHalfW = roleDim.halfW + 1.08;
            const hitHalfL = roleDim.halfL + 2.15;

            const overlapX =
              Math.max(prevPx, nextPx) >= actorX - hitHalfW &&
              Math.min(prevPx, nextPx) <= actorX + hitHalfW;
            const overlapZ =
              Math.max(prevPz, nextPz) >= -hitHalfL && Math.min(prevPz, nextPz) <= hitHalfL;
            const directHit = overlapX && overlapZ;
            const intersectionBlock =
              s.role !== "pejalan" &&
              (p.dir === "left" || p.dir === "right") &&
              Math.abs(nextPx - actorX) < 5.5 &&
              !safe &&
              !p.bumped;

            if ((directHit || intersectionBlock) && !p.bumped) {
              p.bumped = true;
              speedFactor = 0.35;
              if (p.dir === "behind" && prevPz > 0) {
                p.z = Math.max(prevPz, hitHalfL + 0.45);
              }
              triggerBounceCollision(
                s.role === "pejalan"
                  ? "💥 TIN-TIN! Hati-hati, hampir tertabrak di zebra cross dan terpental ke trotoar! Selalu tunggu sirene lewat dulu!"
                  : `💥 TIN-TIN! ${ROLE_DIMS[s.role].name} tersenggol & mantul ke kiri! Di jalan nyata tertabrak sangat berbahaya. Yuk menepi lebih awal!`,
                -1
              );
            }

            p.x += p.vx * speedFactor * dt;
            p.z += p.vz * speedFactor * dt;
            p.group.position.set(p.x, 0, p.z);

            audioEngine.updateSpatialSiren(p.x - actorX, 1.5, p.z);

            const passed =
              (p.dir === "behind" && p.z < -7) ||
              (p.dir === "left" && p.x > 10) ||
              (p.dir === "right" && p.x < -10);
            if (passed && !p.scored) {
              p.scored = true;
              s.clearedCount += 1;
              if (!p.bumped && safe) {
                audioEngine.playSfx("benar");
                callbacksRef.current.onToast(
                  `🌟 Hebat! ${VEHICLES[p.type].shortName} melintas lancar berkat kamu!`,
                  "good"
                );
              } else if (!p.bumped) {
                audioEngine.playSfx("benar");
                callbacksRef.current.onToast(
                  `👍 Bagus! ${VEHICLES[p.type].shortName} sudah lewat. Coba menepi lebih awal ya!`,
                  "good"
                );
              }
              pushHud();
            }

            if (now - s.lastHudPush > 120) {
              s.lastHudPush = now;
              pushHud();
            }

            const finishedWave =
              (p.dir === "behind" && p.z < -42) ||
              (p.dir === "left" && p.x > 46) ||
              (p.dir === "right" && p.x < -46);
            if (finishedWave) {
              audioEngine.stopSpatialSiren();
              w.scene.remove(p.group);
              w.activePriority = null;
              s.waveIndex += 1;
              s.waveDelayTimer = 1.6;
              pushHud(buildIdleRadar());
            }
          }
        }
      }

      w.renderer.render(w.scene, w.camera);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      ro.disconnect();
      if (stateRef.current.crossingResetTimer) {
        clearTimeout(stateRef.current.crossingResetTimer);
      }
      audioEngine.stopSpatialSiren();
      renderer.dispose();
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-navy text-white p-6 text-center gap-3">
        <span className="text-5xl" aria-hidden="true">
          🚧
        </span>
        <p className="font-display text-xl font-bold">
          Grafis 3D belum didukung di browser ini
        </p>
        <p className="text-sm text-white/80 max-w-sm">
          Silakan buka di Chrome/Safari terbaru, atau mainkan menu Tebak Suara dan Kuis Akhir!
        </p>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="w-full h-full">
      <canvas
        ref={canvasRef}
        id="game-canvas"
        role="img"
        aria-label={`Arena game 3D Minggir, Ada Sirene! peran ${ROLE_DIMS[role].name}`}
        className="w-full h-full block"
      />
    </div>
  );
});

export default GameCanvas;
