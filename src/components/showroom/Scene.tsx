"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, OrbitControls, useProgress } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { shop } from "@/config/shop";
import { clamp } from "@/lib/format";
import { GlassDoor } from "./Door";
import { Exterior } from "./Exterior";
import { Interior } from "./Interior";
import { Products } from "./Products";

export type Quality = {
  shadows: boolean;
  maxDpr: number;
  antialias: boolean;
  shadowMap: number;
};

type SceneProps = {
  progress: RefObject<number>;
  orbit: RefObject<boolean>;
  orbitActive: boolean;
  zoneIndex: number;
  interiorStarted: boolean;
  quality: Quality;
  onProgress: (progress: number) => void;
  onReady: () => void;
  onDegrade: () => void;
  onOpen: (slug: string) => void;
};

type Keyframe = { at: number; pos: [number, number, number]; look: [number, number, number] };

const PATH: Keyframe[] = [
  { at: 0, pos: [0, 2.3, 19], look: [0, 2.3, 6] },
  { at: 0.1, pos: [0, 2.02, 13], look: [0, 2.05, 1] },
  { at: 0.2, pos: [0, 1.82, 8.6], look: [0, 1.85, -1] },
  { at: 0.3, pos: [0, 1.72, 5.4], look: [0, 1.62, -3] },
  { at: 0.4, pos: [0, 1.66, 3.2], look: [0, 1.5, -5] },
  { at: 0.52, pos: [0, 1.63, 1.4], look: [0, 1.4, -5.4] },
  { at: 0.64, pos: [0, 1.62, -0.9], look: [0, 1.34, -5.6] },
];

const PATH_VECTORS = PATH.map((frame) => ({
  at: frame.at,
  pos: new THREE.Vector3(...frame.pos),
  look: new THREE.Vector3(...frame.look),
}));

const scratchPos = new THREE.Vector3();
const scratchLook = new THREE.Vector3();

function samplePath(progress: number) {
  const p = clamp(progress, 0, 1);
  let index = 0;
  while (index < PATH_VECTORS.length - 1 && p > PATH_VECTORS[index + 1].at) index += 1;
  const a = PATH_VECTORS[index];
  const b = PATH_VECTORS[Math.min(index + 1, PATH_VECTORS.length - 1)];
  const span = b.at - a.at || 1;
  const raw = clamp((p - a.at) / span, 0, 1);
  const eased = raw * raw * (3 - 2 * raw);
  scratchPos.lerpVectors(a.pos, b.pos, eased);
  scratchLook.lerpVectors(a.look, b.look, eased);
  return { pos: scratchPos, look: scratchLook };
}

const zoneVectors = shop.zones.map((zone) => ({
  pos: new THREE.Vector3(...zone.camera),
  target: new THREE.Vector3(...zone.target),
}));

function CameraRig({
  progress,
  orbit,
  orbitActive,
  zoneIndex,
  controls,
}: {
  progress: RefObject<number>;
  orbit: RefObject<boolean>;
  orbitActive: boolean;
  zoneIndex: number;
  controls: RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(...shop.interior.target));
  const previousZone = useRef(zoneIndex);
  const tween = useRef<null | {
    start: number;
    fromPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toPos: THREE.Vector3;
    toTarget: THREE.Vector3;
  }>(null);

  useFrame(() => {
    const p = progress.current ?? 0;

    if (!orbit.current) {
      const frame = samplePath(p);
      const dt = 1 / 60;
      const k = 1 - Math.exp(-7 * dt);
      camera.position.lerp(frame.pos, k);
      target.current.lerp(frame.look, k);
      camera.lookAt(target.current);
      tween.current = null;
      return;
    }

    // A zone change starts a fixed, time-based glide so it always lands on the
    // exact framing even if the browser is dropping frames.
    if (zoneIndex !== previousZone.current) {
      previousZone.current = zoneIndex;
      const zone = zoneVectors[zoneIndex] ?? zoneVectors[0];
      tween.current = {
        start: performance.now(),
        fromPos: camera.position.clone(),
        fromTarget: target.current.clone(),
        toPos: zone.pos.clone(),
        toTarget: zone.target.clone(),
      };
      const control = controls.current;
      if (control) control.enabled = false;
    }

    const current = tween.current;
    if (current) {
      const t = Math.min(1, (performance.now() - current.start) / 950);
      const eased = t * t * (3 - 2 * t);
      camera.position.lerpVectors(current.fromPos, current.toPos, eased);
      target.current.lerpVectors(current.fromTarget, current.toTarget, eased);
      camera.lookAt(target.current);

      if (t >= 1) {
        tween.current = null;
        const control = controls.current;
        if (control) {
          control.target.copy(current.toTarget);
          control.enabled = true;
          control.update();
        }
      }
      return;
    }

    // Keep the orbit camera inside the room.
    const c = camera.position;
    c.x = clamp(c.x, -4.3, 4.3);
    c.y = clamp(c.y, 0.7, 3.2);
    c.z = clamp(c.z, -9.25, -0.35);
  });

  // Re-enable drag if the controls remount after scrolling back and in.
  useEffect(() => {
    if (!orbitActive) {
      tween.current = null;
      previousZone.current = zoneIndex;
    }
  }, [orbitActive, zoneIndex]);

  return null;
}

function ProgressReporter({
  onProgress,
  onReady,
}: {
  onProgress: (progress: number) => void;
  onReady: () => void;
}) {
  const { progress, active } = useProgress();
  const wasActive = useRef(false);

  useEffect(() => {
    onProgress(progress);
  }, [progress, onProgress]);

  useEffect(() => {
    if (active) wasActive.current = true;
    if (wasActive.current && !active) onReady();
  }, [active, onReady]);

  return null;
}

function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

function ResponsiveFov() {
  const { camera, size } = useThree();
  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    perspective.fov = size.width / size.height < 1 ? 66 : 46;
    perspective.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function PerformanceGuard({ enabled, onDegrade }: { enabled: boolean; onDegrade: () => void }) {  const frames = useRef(0);
  const elapsed = useRef(0);
  const fired = useRef(false);
  const warmedUp = useRef(0);

  useFrame((_, delta) => {
    if (!enabled || fired.current) return;
    const dt = Math.min(delta, 0.2);
    warmedUp.current += dt;
    if (warmedUp.current < 2.5) return;
    frames.current += 1;
    elapsed.current += dt;
    if (elapsed.current < 3) return;
    const fps = frames.current / elapsed.current;
    frames.current = 0;
    elapsed.current = 0;
    if (fps < 38) {
      fired.current = true;
      onDegrade();
    }
  });

  return null;
}

function RendererCleanup() {
  const gl = useThree((state) => state.gl);
  // R3F disposes the scene graph it created; this releases the renderer's
  // GPU allocations when the experience is removed from the page.
  useEffect(() => () => gl.dispose(), [gl]);
  return null;
}

export function Scene({
  progress,
  orbit,
  orbitActive,
  zoneIndex,
  interiorStarted,
  quality,
  onProgress,
  onReady,
  onDegrade,
  onOpen,
}: SceneProps) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const orbitTarget = useMemo(() => new THREE.Vector3(...shop.interior.target), []);
  const shadowSize = quality.shadowMap;

  return (
    <Canvas
      shadows={quality.shadows}
      dpr={[1, quality.maxDpr]}
      camera={{ fov: 46, near: 0.1, far: 140, position: [0, 2.3, 19] }}
      gl={{
        antialias: quality.antialias,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.92;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
      }}
    >
      <ResponsiveFov />
      <RendererCleanup />
      <ProgressReporter onProgress={onProgress} onReady={onReady} />

      <fog attach="fog" args={["#d8cebe", 20, 68]} />
      <Environment
        files="/hdri/spruit_sunrise_1k.hdr"
        background
        backgroundBlurriness={0.32}
        backgroundIntensity={0.55}
        environmentIntensity={0.5}
      />

      <hemisphereLight args={["#dfe7ee", "#7a6952", 0.3]} />
      <directionalLight
        position={[10, 12, 15]}
        intensity={1.7}
        color="#ffe7cb"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.00035}
        shadow-normalBias={0.025}
        shadow-camera-near={1}
        shadow-camera-far={48}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />

      <Suspense fallback={null}>
        <Exterior />
        <Interior />
        <GlassDoor progress={progress} />

        {interiorStarted ? (
          <Suspense fallback={null}>
            <Products showHotspots={orbitActive} onOpen={onOpen} />
          </Suspense>
        ) : null}

        <FirstFrame onReady={onReady} />
      </Suspense>

      {orbitActive ? (
        <OrbitControls
          ref={controls}
          makeDefault
          target={orbitTarget}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.55}
          zoomSpeed={0.7}
          minDistance={1.4}
          maxDistance={6.6}
          minPolarAngle={0.7}
          maxPolarAngle={1.53}
          touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
        />
      ) : null}

      <CameraRig
        progress={progress}
        orbit={orbit}
        orbitActive={orbitActive}
        zoneIndex={zoneIndex}
        controls={controls}
      />
      <PerformanceGuard enabled={quality.shadows} onDegrade={onDegrade} />
    </Canvas>
  );
}
