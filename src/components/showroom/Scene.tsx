"use client";

import { CatalogueFrames } from "./CatalogueFrames";
import { lazy, Suspense, useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, useProgress } from "@react-three/drei";
import * as THREE from "three";
import type { RoomConfig } from "@/config/rooms";
import { GlassDoor } from "./Door";
import { Exterior } from "./Exterior";
import { Interior } from "./Interior";
import type { InputState } from "./input";
import { PlayerRig, type InspectTarget, type Presence, type ZoneRequest } from "./PlayerRig";
import { Products } from "./Products";

// The clothing store is only fetched when the visitor walks over to it.
const StoreWorld = lazy(() => import("./StoreWorld").then((mod) => ({ default: mod.StoreWorld })));

export type Quality = {
  shadows: boolean;
  maxDpr: number;
  antialias: boolean;
  shadowMap: number;
};

type SceneProps = {
  room: RoomConfig;
  input: RefObject<InputState>;
  enabled: boolean;
  doorOpen: RefObject<number>;
  zoneRequest: ZoneRequest;
  inspect: InspectTarget;
  showHotspots: boolean;
  interiorStarted: boolean;
  quality: Quality;
  onPresence: (presence: Presence) => void;
  onProgress: (progress: number) => void;
  onReady: () => void;
  onDegrade: () => void;
  onOpen: (slug: string) => void;
};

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
  const { gl, scene, camera } = useThree();
  const done = useRef(false);
  const warmed = useRef(false);

  // Compile every shader up front so the first walk-through does not stall.
  useEffect(() => {
    let alive = true;
    const finish = () => {
      if (alive) warmed.current = true;
    };
    const renderer = gl as THREE.WebGLRenderer & { compileAsync?: (s: THREE.Object3D, c: THREE.Camera) => Promise<unknown> };
    if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(finish, finish);
    else {
      renderer.compile(scene, camera);
      finish();
    }
    const failsafe = window.setTimeout(finish, 2500);
    return () => {
      alive = false;
      window.clearTimeout(failsafe);
    };
  }, [gl, scene, camera]);

  useFrame(() => {
    if (done.current || !warmed.current) return;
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
  room,
  input,
  enabled,
  doorOpen,
  zoneRequest,
  inspect,
  showHotspots,
  interiorStarted,
  quality,
  onPresence,
  onProgress,
  onReady,
  onDegrade,
  onOpen,
}: SceneProps) {
  const shadowSize = quality.shadowMap;

  return (
    <Canvas
      shadows={quality.shadows}
      dpr={[1, quality.maxDpr]}
      camera={{
        fov: 46,
        near: 0.1,
        far: 140,
        position: [room.spawn.x, room.eye, room.spawn.z],
      }}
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

      <Suspense fallback={null} key={room.id}>
        {room.kit === "clothing-store" ? (
          <StoreWorld
            doorOpen={doorOpen}
            showHotspots={showHotspots}
            shadows={quality.shadows}
            onOpen={onOpen}
          />
        ) : (
          <>
            <Exterior />
            <Interior />
            <GlassDoor open={doorOpen} />

            {interiorStarted ? (
              <Suspense fallback={null}>
                <Products showHotspots={showHotspots} onOpen={onOpen} />
              </Suspense>
            ) : null}
          </>
        )}

        {room.kit === "clothing-store" || interiorStarted ? (
          <CatalogueFrames roomId={room.id} showHotspots={showHotspots} onOpen={onOpen} />
        ) : null}

        <FirstFrame onReady={onReady} />
      </Suspense>

      <PlayerRig
        room={room}
        input={input}
        enabled={enabled}
        doorOpen={doorOpen}
        zoneRequest={zoneRequest}
        inspect={inspect}
        onPresence={onPresence}
      />
      <PerformanceGuard enabled={quality.shadows} onDegrade={onDegrade} />
    </Canvas>
  );
}
