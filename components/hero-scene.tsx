"use client";

/* The render loop mutates three.js objects in place. */
/* eslint-disable react-hooks/immutability */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CanvasTexture,
  DoubleSide,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Vector2,
  Vector3,
  type Group,
} from "three";
import {
  AUTO_SPIN,
  heroMotion,
  PRESENT_BUDGET_MS,
  presentationIsSmooth,
  WARMUP_DISCARD,
  WARMUP_KEEP,
  type HeroQuality,
} from "@/lib/hero-runtime";

const NIGHT = "#150B0E";
const CREAM = "#F2E7D6";
const BRASS = "#D4AE69";
const AMBER = "#F0A24A";
const BEAN = "#4A2A18";
const CREASE = "#24140C";

const BOWL_BOTTOM = 0.86;
const RIM_Y = 1.94;
const RIM_R = 1.14;
const LIQUID_TOP = 1.66;
const CREMA_Y = 1.69;

function bowlRadius(t: number): number {
  const curve = Math.pow(MathUtils.clamp(t, 0, 1), 0.97);
  return 0.05 + (RIM_R - 0.05) * curve;
}

function outerRadius(y: number): number {
  if (y <= BOWL_BOTTOM) return 0.05;
  return bowlRadius((y - BOWL_BOTTOM) / (RIM_Y - BOWL_BOTTOM));
}

/** Thin martini shell: a surface, so the night background shows through the crystal. */
function buildGlassPoints(): Vector2[] {
  const pts: Vector2[] = [];
  const push = (x: number, y: number) => pts.push(new Vector2(Math.max(x, 0.001), y));
  const steps = 20;

  push(0.03, 0.03);
  push(0.024, 0.12);
  push(0.026, 0.7);
  push(0.04, BOWL_BOTTOM);

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    push(bowlRadius(t), BOWL_BOTTOM + (RIM_Y - BOWL_BOTTOM) * t);
  }
  push(RIM_R + 0.008, RIM_Y + 0.008);
  return pts;
}

function buildLiquidPoints(): Vector2[] {
  const pts: Vector2[] = [];
  const push = (x: number, y: number) => pts.push(new Vector2(Math.max(x, 0.001), y));
  const y0 = BOWL_BOTTOM + 0.06;
  const steps = 16;
  push(0.001, y0);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const y = y0 + (LIQUID_TOP - y0) * t;
    push(Math.max(0.02, outerRadius(y) - 0.055), y);
  }
  const lip = Math.max(0.08, outerRadius(LIQUID_TOP) - 0.055);
  push(lip * 0.55, LIQUID_TOP + 0.01);
  push(0.001, LIQUID_TOP - 0.008);
  return pts;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paintCrema(ctx: CanvasRenderingContext2D, size: number) {
  const rand = mulberry32(0x5eed);
  const wash = ctx.createRadialGradient(size * 0.48, size * 0.42, size * 0.02, size * 0.5, size * 0.5, size * 0.52);
  wash.addColorStop(0, "#E6CFA6");
  wash.addColorStop(0.58, "#D2B48A");
  wash.addColorStop(1, "#C4A574");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const radius = 0.3 + rand() * 1.35;
    const light = rand() > 0.42;
    const alpha = 0.16 + rand() * 0.38;
    ctx.fillStyle = light ? `rgba(255,236,206,${alpha})` : `rgba(110,68,32,${alpha * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 70; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const radius = 2.2 + rand() * 4.5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,246,230,${0.25 + rand() * 0.35})`;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - radius * 0.25, y - radius * 0.28, radius * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,250,240,0.55)";
    ctx.fill();
  }
}

function paintShadow(ctx: CanvasRenderingContext2D, size: number) {
  const gradient = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5);
  gradient.addColorStop(0, "rgba(0,0,0,0.55)");
  gradient.addColorStop(0.45, "rgba(0,0,0,0.22)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
}

function useCanvasTexture(paint: (ctx: CanvasRenderingContext2D, size: number) => void, size: number): CanvasTexture | null {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    paint(ctx, size);
    const next = new CanvasTexture(canvas);
    next.needsUpdate = true;
    return next;
  }, [paint, size]);

  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}

const BEANS: Array<{ position: [number, number, number]; rotation: [number, number, number]; scale: number }> = [
  { position: [0.0, 0.038, 0.17], rotation: [0.85, 0.35, 0.45], scale: 0.78 },
  { position: [-0.18, 0.036, -0.07], rotation: [0.7, 1.35, -0.25], scale: 0.74 },
  { position: [0.18, 0.037, -0.06], rotation: [0.8, -0.7, 0.2], scale: 0.7 },
];

function StudioEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const studio = new Scene();
    const panels: Mesh[] = [];
    const add = (width: number, height: number, color: string, x: number, y: number, z: number) => {
      const panel = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ color }));
      panel.position.set(x, y, z);
      panel.lookAt(0, 1.15, 0);
      studio.add(panel);
      panels.push(panel);
    };
    add(1.8, 1.1, CREAM, -1.8, 5.4, 1.2);
    add(1.4, 2.4, AMBER, 3.2, 3.6, -0.6);
    add(1.2, 1.4, BRASS, -2.6, 2.4, -1.4);
    add(8, 5, NIGHT, 0, 2.2, -4.4);
    const envMap = pmrem.fromScene(studio, 0.04).texture;
    scene.environment = envMap;
    scene.environmentIntensity = 1;

    return () => {
      envMap.dispose();
      pmrem.dispose();
      for (const panel of panels) {
        panel.geometry.dispose();
        const material = panel.material;
        if (!Array.isArray(material)) material.dispose();
      }
      if (scene.environment === envMap) scene.environment = null;
    };
  }, [gl, scene]);

  return null;
}

function Rig({ spin }: { spin: RefObject<Group | null> }) {
  const pointer = useRef({ x: 0, y: 0 });
  const look = useMemo(() => new Vector3(0, 1.02, 0), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!heroMotion.dragging) {
      const cruise = heroMotion.presented ? AUTO_SPIN : 0;
      heroMotion.spinVelocity = MathUtils.damp(heroMotion.spinVelocity, cruise, 1.5, dt);
      heroMotion.yaw += heroMotion.spinVelocity * dt;
    }
    const follow = heroMotion.dragging ? 0 : 1;
    pointer.current.x = MathUtils.damp(pointer.current.x, heroMotion.x * follow, 2.4, dt);
    pointer.current.y = MathUtils.damp(pointer.current.y, heroMotion.y * follow, 2.4, dt);

    const group = spin.current;
    if (group) {
      group.rotation.y = heroMotion.yaw;
      group.rotation.z = pointer.current.x * -0.012 + heroMotion.scroll * 0.22;
      group.rotation.x = heroMotion.scroll * -0.08;
      group.position.y = heroMotion.scroll * 0.06;
    }

    const camera = state.camera;
    if (!(camera instanceof PerspectiveCamera)) return;
    camera.position.x = MathUtils.damp(camera.position.x, pointer.current.x * 0.05, 2.4, dt);
    camera.position.y = MathUtils.damp(
      camera.position.y,
      3.05 + pointer.current.y * -0.03 + heroMotion.scroll * 0.1,
      2.4,
      dt,
    );
    camera.position.z = MathUtils.damp(camera.position.z, 5.45 + heroMotion.scroll * 0.2, 2.2, dt);
    look.set(pointer.current.x * 0.02, 1.02, 0);
    camera.lookAt(look);
  });

  return null;
}

export function HeroScene({
  quality,
  force,
  onReady,
  onAbandon,
}: {
  quality: HeroQuality;
  force: boolean;
  onReady: () => void;
  onAbandon: () => void;
}) {
  const spin = useRef<Group>(null);
  const done = useRef(false);
  const compiled = useRef(false);
  const frames = useRef<number[]>([]);
  const startedAt = useRef(0);
  const onReadyRef = useRef(onReady);
  const onAbandonRef = useRef(onAbandon);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const high = quality === "high";
  const segments = high ? 72 : 40;
  const glassPoints = useMemo(() => buildGlassPoints(), []);
  const liquidPoints = useMemo(() => buildLiquidPoints(), []);
  const cremaMap = useCanvasTexture(paintCrema, 512);
  const shadowMap = useCanvasTexture(paintShadow, 256);
  const cremaRadius = Math.max(0.2, outerRadius(CREMA_Y) - 0.07);

  useEffect(() => {
    onReadyRef.current = onReady;
    onAbandonRef.current = onAbandon;
  });

  useEffect(() => {
    startedAt.current = performance.now();
    let cancel = false;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .finally(() => {
        if (!cancel) compiled.current = true;
      });
    return () => {
      cancel = true;
    };
  }, [camera, gl, scene]);

  useFrame((_, delta) => {
    if (done.current) return;
    const elapsed = performance.now() - startedAt.current;
    if (!compiled.current) {
      if (!force && elapsed > PRESENT_BUDGET_MS) {
        done.current = true;
        onAbandonRef.current();
      }
      return;
    }
    frames.current.push(Math.min(delta, 0.25) * 1000);
    if (frames.current.length < WARMUP_DISCARD + WARMUP_KEEP) {
      if (!force && elapsed > PRESENT_BUDGET_MS) {
        done.current = true;
        onAbandonRef.current();
      }
      return;
    }
    done.current = true;
    const sample = frames.current.slice(WARMUP_DISCARD);
    if (force || presentationIsSmooth(sample)) onReadyRef.current();
    else onAbandonRef.current();
  });

  return (
    <>
      <StudioEnvironment />
      <Rig spin={spin} />

      <ambientLight intensity={0.05} color={NIGHT} />
      <spotLight
        position={[-2.4, 6.4, 2.6]}
        angle={0.42}
        penumbra={0.8}
        intensity={48}
        color={CREAM}
        decay={2}
        distance={18}
      />
      <spotLight
        position={[2.8, 4.2, 2.2]}
        angle={0.5}
        penumbra={1}
        intensity={18}
        color={AMBER}
        decay={2}
        distance={14}
      />
      <spotLight
        position={[-1.6, 2.8, -2.4]}
        angle={0.6}
        penumbra={1}
        intensity={8}
        color={BRASS}
        decay={2}
        distance={12}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.02]}>
        <circleGeometry args={[0.85, high ? 48 : 24]} />
        <meshBasicMaterial transparent opacity={0.85} alphaMap={shadowMap ?? undefined} depthWrite={false} />
      </mesh>

      <group ref={spin}>
        <mesh renderOrder={1}>
          <latheGeometry args={[liquidPoints, segments]} />
          <meshStandardMaterial color="#5C321C" roughness={0.4} metalness={0.04} envMapIntensity={0.22} />
        </mesh>

        <mesh position={[0, CREMA_Y - 0.02, 0]} renderOrder={2}>
          <cylinderGeometry args={[cremaRadius, cremaRadius * 0.98, 0.04, segments, 1, true]} />
          <meshStandardMaterial color="#C6A36E" roughness={0.84} metalness={0} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, CREMA_Y, 0]} renderOrder={3}>
          <circleGeometry args={[cremaRadius, segments]} />
          <meshStandardMaterial
            map={cremaMap ?? undefined}
            roughness={0.9}
            metalness={0}
            envMapIntensity={0.08}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CREMA_Y + 0.002, 0]}>
          <torusGeometry args={[cremaRadius * 0.97, 0.01, 8, segments]} />
          <meshStandardMaterial color="#E2C48A" roughness={0.7} metalness={0} />
        </mesh>

        <group position={[0, CREMA_Y, 0]}>
          {BEANS.map((bean, index) => (
            <group key={index} position={bean.position} rotation={bean.rotation} scale={bean.scale}>
              <mesh scale={[0.15, 0.055, 0.098]}>
                <sphereGeometry args={[1, high ? 24 : 14, high ? 16 : 10]} />
                <meshStandardMaterial color={BEAN} roughness={0.46} metalness={0.06} envMapIntensity={0.4} />
              </mesh>
              <mesh position={[0, 0.028, 0]} scale={[0.11, 0.018, 0.07]}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshStandardMaterial color={CREASE} roughness={0.62} metalness={0} />
              </mesh>
            </group>
          ))}
        </group>

        <mesh renderOrder={4}>
          <latheGeometry args={[glassPoints, segments]} />
          <meshPhysicalMaterial
            color="#f4efe4"
            roughness={0.16}
            metalness={0}
            transparent
            opacity={0.13}
            clearcoat={0.45}
            clearcoatRoughness={0.2}
            envMapIntensity={0.4}
            side={DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <circleGeometry args={[0.38, high ? 48 : 28]} />
          <meshBasicMaterial color="#f4efe6" transparent opacity={0.16} depthWrite={false} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <torusGeometry args={[0.39, 0.016, 10, high ? 80 : 42]} />
          <meshStandardMaterial color="#f3eadc" transparent opacity={0.7} roughness={0.16} metalness={0.14} />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, RIM_Y + 0.012, 0]} renderOrder={5}>
          <torusGeometry args={[RIM_R - 0.004, 0.026, 12, high ? 96 : 48]} />
          <meshStandardMaterial color={BRASS} metalness={1} roughness={0.28} envMapIntensity={1.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, RIM_Y + 0.028, 0]}>
          <torusGeometry args={[RIM_R - 0.006, 0.004, 6, high ? 80 : 40]} />
          <meshBasicMaterial color={CREAM} transparent opacity={0.55} />
        </mesh>
      </group>
    </>
  );
}
