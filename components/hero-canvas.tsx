"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";
import { HeroScene } from "@/components/hero-scene";
import { detectHeroQuality, isSoftwareRenderer, type HeroQuality } from "@/lib/hero-runtime";

type HeroCanvasProps = {
  active: boolean;
  force: boolean;
  onReady: () => void;
  onLost: () => void;
};

export function HeroCanvas({ active, force, onReady, onLost }: HeroCanvasProps) {
  const [quality] = useState<HeroQuality>(detectHeroQuality);
  const cap = quality === "high" ? 1.5 : 1.15;

  return (
    <Canvas
      dpr={[1, cap]}
      frameloop={active ? "always" : "never"}
      style={{ background: "transparent", display: "block" }}
      gl={{
        antialias: quality === "high",
        alpha: true,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: false,
        preserveDrawingBuffer: force,
      }}
      camera={{ position: [0, 3.05, 5.45], fov: 24, near: 0.08, far: 40 }}
      onCreated={({ gl, scene, camera }) => {
        gl.outputColorSpace = SRGBColorSpace;
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
        gl.setClearColor(0x000000, 0);
        scene.background = null;
        camera.lookAt(0, 1.02, 0);
        const canvas = gl.domElement;
        canvas.style.background = "transparent";
        if (!force) {
          const ext = gl.getContext().getExtension("WEBGL_debug_renderer_info");
          const renderer = ext ? gl.getContext().getParameter(ext.UNMASKED_RENDERER_WEBGL) : "";
          if (typeof renderer === "string" && isSoftwareRenderer(renderer)) {
            onLost();
            return;
          }
        }
        canvas.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onLost();
        });
      }}
    >
      <HeroScene quality={quality} force={force} onReady={onReady} onAbandon={onLost} />
    </Canvas>
  );
}
