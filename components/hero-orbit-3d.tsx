"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ORBIT_DRINKS, type OrbitDrinkId } from "@/lib/orbit-drinks";

type DrinkId = OrbitDrinkId;

function lathe(points: Array<[number, number]>, segments = 48) {
  return new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );
}

function glassMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#F4F7F8"),
    metalness: 0.02,
    roughness: 0.08,
    transmission: 0.88,
    thickness: 0.45,
    ior: 1.5,
    transparent: true,
    opacity: 1,
    envMapIntensity: 1.35,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    attenuationColor: new THREE.Color("#FCE8EC"),
    attenuationDistance: 1.8,
  });
}

function liquidMaterial(color: string) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: 0.04,
    roughness: 0.22,
    envMapIntensity: 0.7,
  });
}

function addMesh(group: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, y = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = y;
  mesh.castShadow = false;
  group.add(mesh);
  return mesh;
}

function makeDrink(id: DrinkId) {
  const group = new THREE.Group();
  group.userData.drinkId = id;
  const glass = glassMaterial();

  if (id === "champagne") {
    addMesh(
      group,
      lathe([
        [0.02, 0],
        [0.22, 0.02],
        [0.24, 0.05],
        [0.05, 0.08],
        [0.035, 0.72],
        [0.09, 0.86],
        [0.13, 1.28],
        [0.12, 1.34],
        [0.08, 1.32],
        [0.07, 0.9],
        [0.02, 0.78],
      ]),
      glass,
    );
    addMesh(
      group,
      lathe([
        [0.01, 0.9],
        [0.07, 0.94],
        [0.09, 1.22],
        [0.01, 1.24],
      ]),
      liquidMaterial("#E2B089"),
    );
    const bubbles = new THREE.Group();
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      transmission: 0.7,
      thickness: 0.05,
      transparent: true,
      opacity: 0.7,
    });
    for (let i = 0; i < 10; i += 1) {
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.012 + (i % 3) * 0.004, 8, 8), bubbleMat);
      bubble.position.set((i % 2 === 0 ? -1 : 1) * 0.025, 0.96 + i * 0.025, 0.01 * (i % 3));
      bubble.userData.baseY = bubble.position.y;
      bubbles.add(bubble);
    }
    group.add(bubbles);
    group.userData.bubbles = bubbles;
  }

  if (id === "martinis") {
    addMesh(
      group,
      lathe([
        [0.02, 0],
        [0.2, 0.02],
        [0.22, 0.045],
        [0.04, 0.07],
        [0.03, 0.62],
        [0.34, 1.12],
        [0.36, 1.16],
        [0.3, 1.14],
        [0.04, 0.66],
      ]),
      glass,
    );
    addMesh(
      group,
      lathe([
        [0.01, 0.7],
        [0.22, 1.02],
        [0.01, 1.04],
      ]),
      liquidMaterial("#D7EEF2"),
    );
    const pick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: "#EBDCE0", roughness: 0.4 }),
    );
    pick.rotation.z = 0.7;
    pick.position.set(0.08, 1.08, 0);
    group.add(pick);
    const olive = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      new THREE.MeshStandardMaterial({ color: "#6E7A3A", roughness: 0.45 }),
    );
    olive.position.set(0.16, 1.16, 0);
    group.add(olive);
  }

  if (id === "rose") {
    addMesh(
      group,
      lathe([
        [0.02, 0],
        [0.22, 0.02],
        [0.24, 0.05],
        [0.045, 0.08],
        [0.035, 0.58],
        [0.16, 0.7],
        [0.38, 0.86],
        [0.4, 0.92],
        [0.34, 0.9],
        [0.12, 0.74],
        [0.02, 0.64],
      ]),
      glass,
    );
    addMesh(
      group,
      lathe([
        [0.01, 0.7],
        [0.28, 0.82],
        [0.3, 0.86],
        [0.01, 0.87],
      ]),
      liquidMaterial("#E87A90"),
    );
    const twist = new THREE.Mesh(
      new THREE.TorusGeometry(0.07, 0.012, 8, 20, Math.PI * 1.3),
      new THREE.MeshStandardMaterial({ color: "#F0C36A", roughness: 0.4 }),
    );
    twist.position.set(0.28, 0.92, 0);
    twist.rotation.y = 0.6;
    group.add(twist);
  }

  if (id === "wine") {
    addMesh(
      group,
      lathe([
        [0.02, 0],
        [0.24, 0.02],
        [0.26, 0.05],
        [0.05, 0.08],
        [0.035, 0.62],
        [0.12, 0.78],
        [0.28, 1.02],
        [0.3, 1.22],
        [0.26, 1.34],
        [0.22, 1.32],
        [0.24, 1.16],
        [0.2, 0.98],
        [0.08, 0.8],
        [0.02, 0.7],
      ]),
      glass,
    );
    addMesh(
      group,
      lathe([
        [0.01, 0.82],
        [0.18, 0.98],
        [0.2, 1.16],
        [0.01, 1.18],
      ]),
      liquidMaterial("#B91C3A"),
    );
  }

  if (id === "craft") {
    addMesh(
      group,
      lathe(
        [
          [0.02, 0],
          [0.28, 0.02],
          [0.3, 0.08],
          [0.26, 0.12],
          [0.27, 0.62],
          [0.28, 0.68],
          [0.23, 0.66],
          [0.22, 0.16],
          [0.02, 0.12],
        ],
        8,
      ),
      glass,
    );
    addMesh(
      group,
      lathe(
        [
          [0.01, 0.16],
          [0.2, 0.18],
          [0.2, 0.5],
          [0.01, 0.52],
        ],
        8,
      ),
      liquidMaterial("#A33B32"),
    );
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      transmission: 0.85,
      thickness: 0.3,
      ior: 1.31,
      transparent: true,
      opacity: 0.85,
    });
    for (const [x, y, z, r] of [
      [-0.06, 0.34, 0.04, 0.4],
      [0.07, 0.4, -0.03, -0.3],
    ] as const) {
      const ice = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), iceMat);
      ice.position.set(x, y, z);
      ice.rotation.set(r, r * 0.6, 0.2);
      group.add(ice);
    }
    const peel = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.016, 8, 18, Math.PI * 1.15),
      new THREE.MeshStandardMaterial({ color: "#E08A3C", roughness: 0.45 }),
    );
    peel.position.set(0.16, 0.62, 0.02);
    peel.rotation.set(0.4, 0.2, 0.8);
    group.add(peel);
  }

  if (id === "beer") {
    addMesh(
      group,
      lathe(
        [
          [0.02, 0],
          [0.24, 0.02],
          [0.26, 0.06],
          [0.24, 0.7],
          [0.25, 0.76],
          [0.2, 0.74],
          [0.2, 0.1],
          [0.02, 0.08],
        ],
        18,
      ),
      glass,
    );
    addMesh(
      group,
      lathe([
        [0.01, 0.12],
        [0.18, 0.14],
        [0.18, 0.58],
        [0.01, 0.6],
      ]),
      liquidMaterial("#D4923A"),
    );
    const foam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.18, 0.1, 24),
      new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.7 }),
    );
    foam.position.y = 0.64;
    group.add(foam);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.028, 10, 20, Math.PI),
      glass,
    );
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.26, 0.4, 0);
    group.add(handle);
  }

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 24),
    new THREE.MeshBasicMaterial({ color: "#B91C3A", transparent: true, opacity: 0.08, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  group.add(shadow);

  group.traverse((child) => {
    child.userData.drinkId = id;
  });
  return group;
}

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function HeroOrbit3D({ onFallback }: { onFallback: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [labelPos, setLabelPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !webglAvailable()) {
      onFallback();
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#FFFFFF");
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    camera.position.set(0, 3.6, 6.6);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setClearColor(0xffffff, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xfce8ec, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3.2, 5.2, 4.2);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xb91c3a, 0.55);
    rim.position.set(-4, 2.2, -2.4);
    scene.add(rim);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.008, 8, 96),
      new THREE.MeshBasicMaterial({ color: "#B91C3A", transparent: true, opacity: 0.28 }),
    );
    ring.rotation.x = Math.PI / 2.15;
    ring.scale.set(1.22, 1.05, 1);
    ring.position.y = 0.2;
    scene.add(ring);

    const drinks = ORBIT_DRINKS.map((drink, index) => {
      const group = makeDrink(drink.id);
      group.userData.index = index;
      group.userData.label = drink.label;
      scene.add(group);
      return group;
    });

    const pointer = new THREE.Vector2(2, 2);
    const raycaster = new THREE.Raycaster();
    let hovered: THREE.Group | null = null;
    let orbit = 0;
    let speed = reduceMotion ? 0 : 0.18;
    let frame = 0;
    let last = performance.now();
    const clockStart = last;

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();

    const setPointer = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (event: PointerEvent) => setPointer(event);
    const onPointerLeave = () => {
      pointer.set(2, 2);
    };
    const onPointerDown = (event: PointerEvent) => setPointer(event);

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", resize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const targetSpeed = hovered || reduceMotion ? 0 : 0.18;
      speed += (targetSpeed - speed) * Math.min(1, dt * 4);
      orbit += speed * dt;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(drinks, true);
      const hitId = hits[0]?.object.userData.drinkId as DrinkId | undefined;
      const nextHover = drinks.find((drink) => drink.userData.drinkId === hitId) ?? null;
      if (nextHover !== hovered) {
        hovered = nextHover;
        setLabel(hovered ? String(hovered.userData.label) : null);
      }

      drinks.forEach((drink, index) => {
        const angle = orbit + (index / drinks.length) * Math.PI * 2;
        const radiusX = host.clientWidth < 520 ? 1.64 : 2.28;
        const radiusZ = host.clientWidth < 520 ? 1.22 : 1.55;
        drink.position.x = Math.cos(angle) * radiusX;
        drink.position.z = Math.sin(angle) * radiusZ;
        const depth = (drink.position.z + radiusZ) / (radiusZ * 2);
        const base = (host.clientWidth < 520 ? 0.46 : 0.62) + depth * 0.12;
        const lift = drink === hovered ? 0.16 : 0;
        drink.position.y = lift;
        drink.scale.setScalar(drink === hovered ? base * 1.08 : base);
        drink.rotation.y = reduceMotion ? 0.4 : now / 1800 + index;
        drink.rotation.x = drink === hovered ? -0.16 : 0;
        drink.rotation.z = drink === hovered ? 0.08 : 0;

        const bubbles = drink.userData.bubbles as THREE.Group | undefined;
        if (bubbles && !reduceMotion) {
          bubbles.children.forEach((bubble, bubbleIndex) => {
            const rise = ((now - clockStart) / 900 + bubbleIndex * 0.17) % 1;
            bubble.position.y = 0.96 + rise * 0.26;
          });
        }
      });

      if (hovered) {
        const projected = hovered.position.clone();
        projected.y += 0.08;
        projected.project(camera);
        setLabelPos({
          x: (projected.x * 0.5 + 0.5) * host.clientWidth,
          y: (-projected.y * 0.5 + 0.5) * host.clientHeight + 18,
        });
      }

      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      drinks.forEach((drink) => {
        drink.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
            const material = child.material;
            if (Array.isArray(material)) material.forEach((item) => item.dispose());
            else material.dispose();
          }
        });
      });
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onFallback]);

  return (
    <div className="hero-orbit-3d" ref={hostRef}>
      {label ? (
        <span className="hero-orbit-label" style={{ left: labelPos.x, top: labelPos.y }}>
          {label}
        </span>
      ) : null}
    </div>
  );
}
