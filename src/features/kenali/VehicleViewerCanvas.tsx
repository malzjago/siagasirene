"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VEHICLES, type VehicleId } from "@/lib/data";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface VehicleViewerCanvasProps {
  vehicleId: VehicleId;
  rotatorEnabled: boolean;
  autoRotate: boolean;
  activeHotspotIdx: number;
  resetSignal: number;
  focusHotspotSignal: number;
  onSelectHotspot: (idx: number) => void;
}

function createLabelMesh(
  text: string,
  width: number,
  height: number,
  bgColor: string,
  textColor: string
): THREE.Mesh {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = textColor;
    ctx.font = "bold 64px Fredoka, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, c.width / 2, c.height / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  const geo = new THREE.PlaneGeometry(width, height);
  return new THREE.Mesh(geo, mat);
}

function attachIdentityDecals(group: THREE.Group, key: VehicleId): void {
  const v = VEHICLES[key];
  if (key === "ambulans") {
    const front = createLabelMesh(v.labelFront, 1.38, 0.28, "#FFFFFF", "#DC2626");
    front.position.set(0, 1.16, 2.48);
    group.add(front);

    const left = createLabelMesh(v.labelSide, 1.6, 0.26, "#DC2626", "#FFFFFF");
    left.rotation.y = -Math.PI / 2;
    left.position.set(-0.995, 0.92, 0.45);
    group.add(left);

    const right = createLabelMesh(v.labelSide, 1.6, 0.26, "#DC2626", "#FFFFFF");
    right.rotation.y = Math.PI / 2;
    right.position.set(0.995, 0.92, 0.45);
    group.add(right);
  } else if (key === "damkar") {
    const front = createLabelMesh(v.labelFront, 1.48, 0.28, "#FFFFFF", "#B91C1C");
    front.position.set(0, 1.12, 2.445);
    group.add(front);
  } else if (key === "polisi") {
    const front = createLabelMesh(v.labelFront, 1.14, 0.24, "#1D4ED8", "#FFFFFF");
    front.rotation.x = -Math.PI / 2;
    front.position.set(0, 1.18, 1.48);
    group.add(front);

    const left = createLabelMesh(v.labelSide, 1.75, 0.24, "#1D4ED8", "#FFFFFF");
    left.rotation.y = -Math.PI / 2;
    left.position.set(-0.98, 0.82, -0.05);
    group.add(left);

    const right = createLabelMesh(v.labelSide, 1.75, 0.24, "#1D4ED8", "#FFFFFF");
    right.rotation.y = Math.PI / 2;
    right.position.set(0.98, 0.82, -0.05);
    group.add(right);
  } else if (key === "jenazah") {
    const left = createLabelMesh(v.labelSide, 1.85, 0.24, "#15803D", "#FFFFFF");
    left.rotation.y = -Math.PI / 2;
    left.position.set(-0.99, 0.92, -0.15);
    group.add(left);

    const right = createLabelMesh(v.labelSide, 1.85, 0.24, "#15803D", "#FFFFFF");
    right.rotation.y = Math.PI / 2;
    right.position.set(0.99, 0.92, -0.15);
    group.add(right);
  }
}

export default function VehicleViewerCanvas({
  vehicleId,
  rotatorEnabled,
  autoRotate,
  activeHotspotIdx,
  resetSignal,
  focusHotspotSignal,
  onSelectHotspot,
}: VehicleViewerCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reducedMotion = usePrefersReducedMotion();

  const [loading, setLoading] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const currentGroupRef = useRef<THREE.Group | null>(null);
  const rotatorARef = useRef<THREE.Mesh | null>(null);
  const rotatorBRef = useRef<THREE.Mesh | null>(null);
  const modelCacheRef = useRef<Map<VehicleId, THREE.Group>>(new Map());
  const vehicleIdRef = useRef<VehicleId>(vehicleId);
  const rotatorEnabledRef = useRef(rotatorEnabled);
  const reducedMotionRef = useRef(reducedMotion);

  vehicleIdRef.current = vehicleId;
  rotatorEnabledRef.current = rotatorEnabled;
  reducedMotionRef.current = reducedMotion;

  // Inisialisasi Three.js sekali dengan cleanup penuh (aman StrictMode)
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setWebglError(true);
      setLoading(false);
      return;
    }

    const width = wrap.clientWidth || 640;
    const height = wrap.clientHeight || 420;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(4.6, 2.8, 5.2);
    cameraRef.current = camera;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Pencahayaan cerah ramah anak
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.38));
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    dirLight.position.set(6, 10, 7);
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.55);
    fillLight.position.set(-6, 4, -5);
    scene.add(fillLight);

    // Podium bundar aspal jalan raya
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.6, 0.24, 36),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
    );
    podium.position.y = -0.12;
    scene.add(podium);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3.12, 3.32, 36),
      new THREE.MeshBasicMaterial({ color: 0xffc21a, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 1.15, 0);
    controls.autoRotate = autoRotate && !reducedMotionRef.current;
    controls.autoRotateSpeed = 1.4;
    controlsRef.current = controls;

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

    const clock = new THREE.Clock();
    const temp = new THREE.Vector3();
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      const t = clock.getElapsedTime();
      const rotA = rotatorARef.current;
      const rotB = rotatorBRef.current;
      if (rotA && rotB) {
        const matA = rotA.material as THREE.MeshStandardMaterial;
        const matB = rotB.material as THREE.MeshStandardMaterial;
        if (rotatorEnabledRef.current) {
          if (reducedMotionRef.current) {
            matA.emissiveIntensity = 1.1;
            matB.emissiveIntensity = 1.1;
          } else {
            matA.emissiveIntensity = Math.sin(t * 14) > 0 ? 1.85 : 0.15;
            matB.emissiveIntensity = Math.sin(t * 14) <= 0 ? 1.85 : 0.15;
          }
        } else {
          matA.emissiveIntensity = 0.05;
          matB.emissiveIntensity = 0.05;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Proyeksi pin hotspot 3D ke koordinat layar
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      const hotspots = VEHICLES[vehicleIdRef.current].hotspots;
      hotspots.forEach((hs, idx) => {
        const pin = pinRefs.current[idx];
        if (!pin) return;
        temp.set(hs.position[0], hs.position[1], hs.position[2]).project(camera);
        if (temp.z > 1) {
          pin.style.display = "none";
          return;
        }
        const x = (temp.x * 0.5 + 0.5) * w;
        const y = (-temp.y * 0.5 + 0.5) * h;
        pin.style.display = "flex";
        pin.style.left = `${x}px`;
        pin.style.top = `${y}px`;
      });
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      currentGroupRef.current = null;
      rotatorARef.current = null;
      rotatorBRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sinkronisasi autoRotate & reducedMotion
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate && !reducedMotion;
    }
  }, [autoRotate, reducedMotion]);

  // Reset kamera
  useEffect(() => {
    if (resetSignal === 0) return;
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(4.6, 2.8, 5.2);
      controlsRef.current.target.set(0, 1.15, 0);
      controlsRef.current.update();
    }
  }, [resetSignal]);

  // Fokus kamera lembut ke hotspot yang dipilih
  useEffect(() => {
    if (focusHotspotSignal === 0) return;
    const hs = VEHICLES[vehicleId].hotspots[activeHotspotIdx];
    if (hs && controlsRef.current) {
      controlsRef.current.target.set(
        hs.position[0] * 0.4,
        Math.max(0.8, hs.position[1] * 0.7),
        hs.position[2] * 0.4
      );
      controlsRef.current.update();
    }
  }, [focusHotspotSignal, activeHotspotIdx, vehicleId]);

  // Memuat model .glb kendaraan saat vehicleId berubah
  useEffect(() => {
    if (webglError) return;
    const scene = sceneRef.current;
    if (!scene) return;

    let cancelled = false;
    setLoading(true);

    if (currentGroupRef.current) {
      scene.remove(currentGroupRef.current);
      currentGroupRef.current = null;
      rotatorARef.current = null;
      rotatorBRef.current = null;
    }

    const loader = new GLTFLoader();
    const applyModel = (sourceScene: THREE.Group) => {
      if (cancelled || !sceneRef.current) return;
      const cloned = sourceScene.clone(true);
      let rotA: THREE.Mesh | null = null;
      let rotB: THREE.Mesh | null = null;

      cloned.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (mesh.name === "rotator_a" || mesh.name === "rotator_b") {
            mesh.material = (mesh.material as THREE.Material).clone();
            if (mesh.name === "rotator_a") rotA = mesh;
            if (mesh.name === "rotator_b") rotB = mesh;
          }
        }
      });

      const wrapper = new THREE.Group();
      wrapper.add(cloned);
      attachIdentityDecals(wrapper, vehicleId);

      sceneRef.current.add(wrapper);
      currentGroupRef.current = wrapper;
      rotatorARef.current = rotA;
      rotatorBRef.current = rotB;

      if (cameraRef.current && controlsRef.current) {
        cameraRef.current.position.set(4.6, 2.8, 5.2);
        controlsRef.current.target.set(0, 1.15, 0);
        controlsRef.current.update();
      }
      setLoading(false);
    };

    const cached = modelCacheRef.current.get(vehicleId);
    if (cached) {
      applyModel(cached);
    } else {
      loader
        .loadAsync(VEHICLES[vehicleId].modelUrl)
        .then((gltf) => {
          modelCacheRef.current.set(vehicleId, gltf.scene);
          applyModel(gltf.scene);
        })
        .catch(() => {
          if (!cancelled) {
            setWebglError(true);
            setLoading(false);
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [vehicleId, webglError]);

  const v = VEHICLES[vehicleId];

  if (webglError) {
    return (
      <div className="relative aspect-[4/3] lg:aspect-[16/11] w-full rounded-3xl bg-sky-soft road-pattern border-2 border-line flex flex-col items-center justify-center p-6 text-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={v.icon} alt={`Ilustrasi ${v.name}`} width={160} height={106} className="w-40 h-auto" />
        <p className="font-display font-bold text-ink-900">
          Model 3D tidak tersedia di perangkat ini
        </p>
        <p className="text-sm text-ink-700 max-w-sm">
          Kamu tetap bisa membaca seluruh penjelasan dan menekan tombol titik interaktif di bawah ini!
        </p>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      data-theme={vehicleId}
      className="relative aspect-[4/3] lg:aspect-[16/11] w-full rounded-3xl bg-sky-soft road-pattern border-2 border-line overflow-hidden touch-none"
    >
      {loading && (
        <div
          id="viewer-loading"
          role="status"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-sky-soft/90"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={v.icon}
            alt=""
            width={108}
            height={72}
            className="w-24 h-auto opacity-45 animate-pulse motion-reduce:animate-none"
          />
          <span className="font-display font-semibold text-navy">Memuat model 3D…</span>
        </div>
      )}

      <canvas
        ref={canvasRef}
        id="viewer-canvas"
        role="img"
        aria-label={`Model 3D ${v.name} yang dapat diputar dan diperbesar`}
        className="w-full h-full block"
      />

      {/* Lapisan Pin Hotspot 3D */}
      <div
        id="viewer-hotspots-layer"
        aria-label="Titik interaktif pada model 3D"
        className="absolute inset-0 pointer-events-none z-[5]"
      >
        {v.hotspots.map((hs, idx) => {
          const selected = idx === activeHotspotIdx;
          return (
            <button
              key={hs.id}
              ref={(el) => {
                pinRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onSelectHotspot(idx)}
              title={hs.label}
              aria-label={`Titik ${hs.number}: ${hs.label}`}
              aria-pressed={selected}
              className={`hotspot-pin pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 size-11 rounded-full border-[3px] border-white font-display font-bold text-base shadow-lg cursor-pointer flex items-center justify-center transition-transform duration-150 ${
                selected
                  ? "bg-sun text-ink-900 scale-110 ring-4 ring-sun/55"
                  : "bg-[var(--t)] text-white hover:scale-105"
              }`}
              style={{ display: "none" }}
            >
              {hs.number}
            </button>
          );
        })}
      </div>
    </div>
  );
}
