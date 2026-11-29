"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { storeBrand, storeProducts } from "@/config/store";
import { GlassDoor } from "./Door";
import { GltfProp, Hotspot } from "./Products";

/**
 * The second room: Mtaani Supply Co., a clothing store with a record-shop
 * attitude. The room shell, rails and centrepiece are procedural; the hero
 * garments and props are CC0 / CC-BY glTF models (see CREDITS.md) chosen to
 * match the material quality of the Kijani House room.
 */

type V3 = [number, number, number];

const OLIVE = "#5f6b3a";
const CREAM = "#e8dfcf";

/* ------------------------------------------------------------------ helpers */

function Box({
  p,
  s,
  color,
  rough = 0.9,
  metal = 0,
  cast = true,
  receive = true,
  rotY = 0,
}: {
  p: V3;
  s: V3;
  color: string;
  rough?: number;
  metal?: number;
  cast?: boolean;
  receive?: boolean;
  rotY?: number;
}) {
  return (
    <mesh position={p} scale={s} rotation={[0, rotY, 0]} castShadow={cast} receiveShadow={receive}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </mesh>
  );
}

function Glow({ p, s, color }: { p: V3; s: V3; color: string }) {
  return (
    <mesh position={p} scale={s}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

/** SpotLight that aims at a point (three needs an Object3D in the scene for that). */
function Spot({
  position,
  target,
  intensity,
  angle = 0.6,
  penumbra = 0.7,
  distance = 11,
  color = "#ffd9ae",
  shadow = false,
}: {
  position: V3;
  target: V3;
  intensity: number;
  angle?: number;
  penumbra?: number;
  distance?: number;
  color?: string;
  shadow?: boolean;
}) {
  const light = useRef<THREE.SpotLight>(null);
  const aim = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    aim.position.set(target[0], target[1], target[2]);
    aim.updateMatrixWorld();
    if (light.current) light.current.target = aim;
  }, [aim, target]);

  return (
    <>
      <spotLight
        ref={light}
        position={position}
        intensity={intensity}
        angle={angle}
        penumbra={penumbra}
        distance={distance}
        decay={2}
        color={color}
        castShadow={shadow}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <primitive object={aim} />
    </>
  );
}

/* ------------------------------------------------------------------ textures */

function useCanvasTexture(draw: (ctx: CanvasRenderingContext2D) => void, w: number, h: number) {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    draw(ctx);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
    // draw is a stable module-level function at every call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);

  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, gap: number) {
  const widths = [...text].map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = "left";
  [...text].forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + gap;
  });
}

function drawSign(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#141210";
  ctx.fillRect(0, 0, 1536, 288);
  ctx.strokeStyle = "#e2662f";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 1508, 260);
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4ead8";
  ctx.font = "900 168px 'Arial Black', Impact, 'Helvetica Neue', Arial, sans-serif";
  spaced(ctx, storeBrand.signText, 768, 118, 26);
  ctx.fillStyle = "#e2662f";
  ctx.font = "700 34px Arial, Helvetica, sans-serif";
  spaced(ctx, storeBrand.signSub, 768, 232, 9);
}

function drawNeon(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, 1024, 256);
  ctx.textBaseline = "middle";
  ctx.font = "italic 900 150px 'Arial Black', Impact, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.shadowColor = "#ff3d8b";
  ctx.shadowBlur = 38;
  ctx.fillStyle = "#ff6fae";
  ctx.fillText("SOUND ON", 512, 128);
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#ffe3ef";
  ctx.fillText("SOUND ON", 512, 128);
}

function drawSunburst(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, 256, 256);
  ctx.translate(128, 128);
  for (let i = 0; i < 18; i += 1) {
    ctx.rotate((Math.PI * 2) / 18);
    ctx.fillStyle = i % 2 ? "#e2662f" : "#151311";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-18, -122);
    ctx.lineTo(18, -122);
    ctx.closePath();
    ctx.fill();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#e8dfcf";
  ctx.beginPath();
  ctx.arc(128, 128, 34, 0, Math.PI * 2);
  ctx.fill();
}

type PosterSpec = { title: string; line: string; bg: string; fg: string; accent: string; style: number };

const POSTERS: PosterSpec[] = [
  { title: "NIGHT BUS FM", line: "LIVE · FRI 9PM", bg: "#13302c", fg: "#f1e7d0", accent: "#f2a33a", style: 0 },
  { title: "KIOSK SOUL", line: "VINYL ONLY", bg: "#e9d9b8", fg: "#1a1816", accent: "#c8402a", style: 1 },
  { title: "MATATU TAPES", line: "VOL. 3", bg: "#2a2f6b", fg: "#f6efe0", accent: "#ff6f91", style: 2 },
  { title: "DUKA DISCO", line: "ALL NIGHT", bg: "#c8402a", fg: "#f6efe0", accent: "#151311", style: 3 },
  { title: "LATE SHIFT", line: "SAT · DOORS 8", bg: "#161412", fg: "#f2a33a", accent: "#e9d9b8", style: 4 },
  { title: "GOLDEN HOUR", line: "ROOFTOP SESSIONS", bg: "#f2a33a", fg: "#161412", accent: "#2a2f6b", style: 0 },
  { title: "BASS & CHAI", line: "SUNDAYS", bg: "#3d6a55", fg: "#f6efe0", accent: "#f2d06b", style: 1 },
];

function drawPoster(ctx: CanvasRenderingContext2D, spec: PosterSpec) {
  const w = 512;
  const h = 720;
  ctx.fillStyle = spec.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  if (spec.style === 0) {
    // vinyl
    ctx.fillStyle = spec.fg;
    ctx.beginPath();
    ctx.arc(256, 300, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spec.bg;
    ctx.lineWidth = 3;
    for (let r = 60; r < 185; r += 16) {
      ctx.beginPath();
      ctx.arc(256, 300, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(256, 300, 52, 0, Math.PI * 2);
    ctx.fill();
  } else if (spec.style === 1) {
    // sun + stripes
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(256, 280, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.bg;
    for (let i = 0; i < 7; i += 1) ctx.fillRect(90, 270 + i * 24, 340, 6 + i * 2);
  } else if (spec.style === 2) {
    // stacked arches
    for (let i = 0; i < 5; i += 1) {
      ctx.strokeStyle = i % 2 ? spec.accent : spec.fg;
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(256, 470, 70 + i * 48, Math.PI, 0);
      ctx.stroke();
    }
  } else if (spec.style === 3) {
    // rays
    ctx.translate(256, 330);
    for (let i = 0; i < 24; i += 1) {
      ctx.rotate((Math.PI * 2) / 24);
      ctx.fillStyle = i % 2 ? spec.accent : spec.fg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-26, -420);
      ctx.lineTo(26, -420);
      ctx.closePath();
      ctx.fill();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  } else {
    // equaliser bars
    for (let i = 0; i < 14; i += 1) {
      const bar = 70 + ((i * 53) % 190);
      ctx.fillStyle = i % 3 ? spec.fg : spec.accent;
      ctx.fillRect(40 + i * 31, 480 - bar, 22, bar);
    }
  }
  ctx.restore();

  ctx.fillStyle = spec.style === 1 || spec.style === 5 ? spec.fg : spec.fg;
  ctx.textBaseline = "alphabetic";
  ctx.font = "900 74px 'Arial Black', Impact, Arial, sans-serif";
  ctx.textAlign = "center";
  const words = spec.title.split(" ");
  words.forEach((word, i) => ctx.fillText(word, 256, 560 + i * 70));
  ctx.fillStyle = spec.accent;
  ctx.font = "700 28px Arial, Helvetica, sans-serif";
  ctx.fillText(spec.line, 256, 560 + words.length * 70 + 14);
}

/** Non-suspending image loader: a missing file just leaves the slot empty. */
function useImageTexture(src: string) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let alive = true;
    let loaded: THREE.Texture | null = null;
    new THREE.TextureLoader().load(
      src,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        if (alive) {
          loaded = t;
          setTex(t);
        } else t.dispose();
      },
      undefined,
      () => {},
    );
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [src]);
  return tex;
}

function PosterWall() {
  const textures = useMemo(() => {
    if (typeof document === "undefined") return [] as THREE.CanvasTexture[];
    return POSTERS.map((spec) => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 720;
      const ctx = canvas.getContext("2d");
      if (ctx) drawPoster(ctx, spec);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    });
  }, []);

  useEffect(() => () => textures.forEach((tex) => tex.dispose()), [textures]);

  const layout: { x: number; y: number; w: number; r: number }[] = [
    { x: -3.4, y: 1.95, w: 0.95, r: 0.03 },
    { x: -2.2, y: 2.25, w: 1.0, r: -0.02 },
    { x: 1.6, y: 1.85, w: 0.95, r: -0.03 },
    { x: 2.75, y: 2.2, w: 1.0, r: 0.02 },
    { x: 3.75, y: 1.9, w: 0.8, r: -0.02 },
  ];

  const art = useImageTexture("/posters/heart-africa.webp");

  return (
    <group position={[0, 0, -10.86]}>
      {art ? (
        <group position={[-0.3, 2.05, 0]}>
          <mesh position={[0, 0, -0.012]} castShadow>
            <boxGeometry args={[1.62, 1.26, 0.03]} />
            <meshStandardMaterial color="#0f0e0d" roughness={0.6} />
          </mesh>
          <mesh>
            <planeGeometry args={[1.5, 1.125]} />
            <meshStandardMaterial map={art} roughness={0.7} />
          </mesh>
        </group>
      ) : null}
      {layout.map((item, i) => {
        const tex = textures[i % textures.length];
        const h = item.w * 1.4;
        return (
          <group key={i} position={[item.x, item.y, 0]} rotation={[0, 0, item.r]}>
            <mesh position={[0, 0, -0.012]} castShadow>
              <boxGeometry args={[item.w + 0.05, h + 0.05, 0.02]} />
              <meshStandardMaterial color="#0f0e0d" roughness={0.6} />
            </mesh>
            <mesh>
              <planeGeometry args={[item.w, h]} />
              <meshStandardMaterial map={tex ?? null} roughness={0.75} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ garments */

function teeShape(long: boolean) {
  const s = new THREE.Shape();
  const sleeveEnd = long ? -0.58 : -0.27;
  const pts: [number, number][] = long
    ? [
        [-0.07, 0], [0.07, 0], [0.18, -0.03], [0.34, -0.1], [0.4, sleeveEnd],
        [0.31, sleeveEnd - 0.02], [0.22, -0.24], [0.2, -0.7], [-0.2, -0.7],
        [-0.22, -0.24], [-0.31, sleeveEnd - 0.02], [-0.4, sleeveEnd], [-0.34, -0.1], [-0.18, -0.03],
      ]
    : [
        [-0.07, 0], [0.07, 0], [0.18, -0.03], [0.34, -0.12], [0.28, sleeveEnd],
        [0.19, -0.22], [0.19, -0.7], [-0.19, -0.7], [-0.19, -0.22], [-0.28, sleeveEnd],
        [-0.34, -0.12], [-0.18, -0.03],
      ];
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
}

function useGarmentGeometry(long: boolean, depth: number) {
  const geometry = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(teeShape(long), {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 1,
    });
    geo.translate(0, 0, -depth / 2);
    return geo;
  }, [long, depth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

const GARMENT_COLORS = [
  "#c8502e", "#e0b04a", "#2e5d4b", "#1d1b1a", "#e8dfcf", "#3b4a8a",
  "#8a2f3b", "#d9d3c4", "#5b6b4a", "#f0f0f0", "#b8742e", "#22303c",
];

function Rail({ x, z0, z1, flip }: { x: number; z0: number; z1: number; flip: number }) {
  const tees = useGarmentGeometry(false, 0.05);
  const longs = useGarmentGeometry(true, 0.06);
  const teeRef = useRef<THREE.InstancedMesh>(null);
  const longRef = useRef<THREE.InstancedMesh>(null);
  const hookRef = useRef<THREE.InstancedMesh>(null);

  const count = Math.floor(Math.abs(z1 - z0) / 0.19);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let ti = 0;
    let li = 0;
    let hi = 0;
    for (let i = 0; i < count; i += 1) {
      const z = z0 - 0.1 - i * 0.19;
      // leave a gap for the hero garment on each rail
      if (Math.abs(z + 2.9) < 0.2) continue;
      const longSleeve = (i * 7 + (flip > 0 ? 3 : 0)) % 3 === 0;
      const yaw = (i % 2 ? 0.55 : -0.5) + Math.sin(i * 1.7) * 0.12;
      dummy.position.set(x, 1.57, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(0.96 + (i % 4) * 0.02);
      dummy.updateMatrix();
      color.set(GARMENT_COLORS[(i * 5 + (flip > 0 ? 2 : 0)) % GARMENT_COLORS.length]);
      if (longSleeve) {
        longRef.current?.setMatrixAt(li, dummy.matrix);
        longRef.current?.setColorAt(li, color);
        li += 1;
      } else {
        teeRef.current?.setMatrixAt(ti, dummy.matrix);
        teeRef.current?.setColorAt(ti, color);
        ti += 1;
      }
      if (hookRef.current) {
        dummy.position.set(x, 1.62, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        hookRef.current.setMatrixAt(hi, dummy.matrix);
        hi += 1;
      }
    }
    for (const [ref, n] of [[teeRef, ti], [longRef, li]] as const) {
      const mesh = ref.current;
      if (!mesh) continue;
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    if (hookRef.current) {
      hookRef.current.count = hi;
      hookRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [count, flip, x, z0]);

  const railLen = Math.abs(z1 - z0) + 0.5;
  const midZ = (z0 + z1) / 2;

  return (
    <group>
      <instancedMesh ref={teeRef} args={[tees, undefined, count]} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={longRef} args={[longs, undefined, count]} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={hookRef} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.006, 0.006, 0.08, 6]} />
        <meshStandardMaterial color="#9a9288" metalness={0.9} roughness={0.35} />
      </instancedMesh>

      {/* rail + frame */}
      <mesh position={[x, 1.65, midZ]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, railLen, 12]} />
        <meshStandardMaterial color="#b9b2a6" metalness={0.9} roughness={0.28} />
      </mesh>
      {[z0 + 0.2, z1 - 0.2].map((z) => (
        <group key={z}>
          <Box p={[x, 0.83, z]} s={[0.04, 1.66, 0.04]} color="#161412" metal={0.6} rough={0.45} />
          <Box p={[x, 0.02, z]} s={[0.7, 0.04, 0.08]} color="#161412" metal={0.6} rough={0.45} />
        </group>
      ))}
      {/* lower shelf with boxes */}
      <Box p={[x, 0.3, midZ]} s={[0.6, 0.03, railLen]} color="#a3743f" rough={0.6} />
      {Array.from({ length: Math.floor(railLen / 0.55) }).map((_, i) => (
        <Box
          key={i}
          p={[x + (i % 2 ? 0.05 : -0.05), 0.4, z0 + 0.1 - i * 0.55]}
          s={[0.38, 0.16, 0.34]}
          color={["#1d1b1a", "#c8502e", "#e8dfcf", "#2e5d4b"][i % 4]}
          rough={0.85}
        />
      ))}
    </group>
  );
}

function HeroGarment({
  position,
  long,
  color,
  decal,
}: {
  position: V3;
  long: boolean;
  color: string;
  decal?: THREE.Texture | null;
}) {
  const geometry = useGarmentGeometry(long, long ? 0.13 : 0.09);
  return (
    <group position={position}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color={color} roughness={long ? 0.55 : 0.95} />
      </mesh>
      {long ? (
        <>
          {/* rib hem + collar + zip */}
          <Box p={[0, -0.675, 0]} s={[0.4, 0.07, 0.15]} color="#3d4425" rough={1} />
          <Box p={[0, -0.015, 0]} s={[0.16, 0.05, 0.15]} color="#3d4425" rough={1} />
          <Box p={[0, -0.33, 0.071]} s={[0.012, 0.64, 0.004]} color="#c9a05a" metal={0.9} rough={0.3} />
          {[-1, 1].map((side) => (
            <Box
              key={side}
              p={[side * 0.355, -0.57, 0]}
              s={[0.1, 0.05, 0.14]}
              color="#3d4425"
              rough={1}
              rotY={0}
            />
          ))}
        </>
      ) : decal ? (
        <mesh position={[0, -0.36, 0.0475]}>
          <planeGeometry args={[0.27, 0.27]} />
          <meshStandardMaterial map={decal} transparent roughness={0.9} />
        </mesh>
      ) : null}
      {/* hanger */}
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.09, 6]} />
        <meshStandardMaterial color="#9a9288" metalness={0.9} roughness={0.35} />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------- displays */

/**
 * Flat-mounted hero garment: a dark backboard, two brass stand-offs and the
 * glTF garment floating a few centimetres proud of the wall. Works for the
 * T-pose bomber and tee, which read as retail display pieces from the aisle.
 */
function WallGarment({
  src,
  position,
  rotationY,
  width,
  tint,
  modelRotationY = 0,
}: {
  src: string;
  position: V3;
  rotationY: number;
  width: number;
  tint?: string;
  modelRotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.33, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.16, 0.8, 0.035]} />
        <meshStandardMaterial color="#121110" roughness={0.72} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.33, -0.027]}>
        <boxGeometry args={[width + 0.08, 0.72, 0.006]} />
        <meshStandardMaterial color="#1d1a17" roughness={0.92} />
      </mesh>
      <Suspense fallback={null}>
        <GltfProp src={src} height={width} fit="width" position={[0, 0.06, 0.035]} tint={tint} />
      </Suspense>
      {[0.12, 0.54].map((y) => (
        <mesh key={y} position={[0, y, -0.018]}>
          <cylinderGeometry args={[0.012, 0.012, 0.07, 8]} />
          <meshStandardMaterial color="#c9a05a" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function MannequinDisplay({ position, rotationY }: { position: V3; rotationY: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.38, 0.07, 36]} />
        <meshStandardMaterial color="#141210" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.072, 0]}>
        <cylinderGeometry args={[0.335, 0.335, 0.006, 36]} />
        <meshStandardMaterial color="#c9a05a" metalness={0.92} roughness={0.28} />
      </mesh>
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/mannequin.glb"
          height={1.72}
          position={[0, 0.07, 0]}
          rotationY={0}
        />
      </Suspense>
    </group>
  );
}

function Sculpture() {
  const knot = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useFrame((_, delta) => {
    if (reduced.current) return;
    const dt = Math.min(delta, 0.05);
    if (knot.current) knot.current.rotation.y += dt * 0.35;
    if (ring.current) ring.current.rotation.y -= dt * 0.18;
  });

  return (
    <group position={[2.4, 0, -5.4]}>
      {/* plinth */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.46, 0.5, 0.9, 40]} />
        <meshStandardMaterial color="#141210" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.025, 40]} />
        <meshStandardMaterial color="#c9a05a" metalness={0.95} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.56, 48]} />
        <meshBasicMaterial color="#ff2e88" toneMapped={false} />
      </mesh>

      <group ref={knot} position={[0, 1.55, 0]}>
        <mesh castShadow>
          <torusKnotGeometry args={[0.3, 0.07, 180, 18, 2, 3]} />
          <meshStandardMaterial color="#d9ae62" metalness={0.95} roughness={0.22} envMapIntensity={1.6} />
        </mesh>
      </group>
      <group ref={ring} position={[0, 1.55, 0]}>
        <mesh>
          <torusGeometry args={[0.58, 0.014, 12, 96]} />
          <meshBasicMaterial color="#ff2e88" toneMapped={false} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.5, 0.01, 12, 96]} />
          <meshBasicMaterial color="#35e0ff" toneMapped={false} />
        </mesh>
      </group>
      <pointLight position={[0.2, 1.6, 0.5]} color="#ff2e88" intensity={4.5} distance={4.2} decay={2} />
      <pointLight position={[-0.3, 1.2, 0.3]} color="#35e0ff" intensity={2.8} distance={3.6} decay={2} />
    </group>
  );
}

/* ----------------------------------------------------------------- the shop */

function Exterior() {
  const sign = useCanvasTexture(drawSign, 1536, 288);

  return (
    <group>
      {/* street + pavement */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 14]} receiveShadow>
        <planeGeometry args={[90, 60]} />
        <meshStandardMaterial color="#35332f" roughness={0.95} />
      </mesh>
      <Box p={[0, 0.04, 2.0]} s={[60, 0.08, 3.8]} color="#a59f95" rough={0.9} />
      <Box p={[0, 0.05, 3.95]} s={[60, 0.1, 0.16]} color="#c9c3b7" rough={0.8} />
      {[-18, -12, -6, 0, 6, 12, 18].map((x) => (
        <Box key={x} p={[x, 0.004, 14.5]} s={[2.2, 0.01, 0.14]} color="#d8d1bf" rough={0.9} cast={false} />
      ))}

      {/* neighbouring buildings */}
      <Box p={[-10.4, 3, -5.5]} s={[10, 6, 12]} color="#7c6f60" />
      <Box p={[10.4, 3.7, -5.5]} s={[10, 7.4, 12]} color="#5e6a66" />
      {[-1, 1].flatMap((side) =>
        [0, 1, 2].map((i) => (
          <Glow
            key={`${side}-${i}`}
            p={[side * (7.2 + i * 2.2), 4.6, 0.16]}
            s={[1.1, 1.3, 0.04]}
            color="#ffcf8a"
          />
        )),
      )}

      {/* front wall: risers, piers, lintel */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box p={[side * 3.4, 0.2, 0]} s={[4, 0.4, 0.24]} color="#161412" rough={0.6} />
          <Box p={[side * 1.55, 1.75, 0]} s={[0.3, 2.7, 0.24]} color="#161412" rough={0.6} />
          <Box p={[side * 5.25, 1.75, 0]} s={[0.3, 2.7, 0.24]} color="#161412" rough={0.6} />
          <Box p={[side * 3.4, 1.75, 0]} s={[0.05, 2.7, 0.08]} color="#b9a27a" metal={0.8} rough={0.35} />
          <mesh position={[side * 3.4, 1.75, 0]}>
            <boxGeometry args={[3.5, 2.7, 0.02]} />
            <meshStandardMaterial
              color="#c4dad6"
              transparent
              opacity={0.14}
              roughness={0.05}
              metalness={0.1}
              depthWrite={false}
              envMapIntensity={1.6}
            />
          </mesh>
        </group>
      ))}
      <Box p={[0, 2.88, 0]} s={[2.8, 0.45, 0.24]} color="#161412" rough={0.6} />
      <Box p={[0, 3.85, 0]} s={[10.8, 1.5, 0.3]} color="#161412" rough={0.7} />

      {/* sign */}
      <mesh position={[0, 3.85, 0.16]}>
        <planeGeometry args={[7.8, 1.46]} />
        <meshBasicMaterial map={sign ?? null} color={sign ? "#ffffff" : "#141210"} />
      </mesh>
      <Glow p={[0, 3.04, 0.17]} s={[7.8, 0.045, 0.03]} color="#ff8a45" />
      <pointLight position={[0, 3.1, 1.4]} color="#ff9a5a" intensity={9} distance={9} decay={2} />

      {/* planters and street lamps */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 4.2, 0.35, 2.1]} castShadow receiveShadow>
            <cylinderGeometry args={[0.55, 0.45, 0.7, 24]} />
            <meshStandardMaterial color="#2a2825" roughness={0.8} />
          </mesh>
          <mesh position={[side * 4.2, 1.0, 2.1]} scale={[0.5, 0.65, 0.5]} castShadow>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#2f5a3c" roughness={0.9} flatShading />
          </mesh>
          <Box p={[side * 6.6, 2.2, 6]} s={[0.1, 4.4, 0.1]} color="#161412" metal={0.6} rough={0.5} />
          <Glow p={[side * 6.6, 4.35, 6]} s={[0.45, 0.1, 0.45]} color="#ffe2b0" />
          <pointLight position={[side * 6.6, 4.1, 6]} color="#ffd9a0" intensity={8} distance={12} decay={2} />
        </group>
      ))}
      {[5.2, 9.2].flatMap((z) =>
        [-3.4, 3.4].map((x) => (
          <mesh key={`${x}-${z}`} position={[x, 0.45, z]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.9, 12]} />
            <meshStandardMaterial color="#161412" metalness={0.6} roughness={0.5} />
          </mesh>
        )),
      )}
    </group>
  );
}

function Interior({ shadows }: { shadows: boolean }) {
  const neon = useCanvasTexture(drawNeon, 1024, 256);
  const decal = useCanvasTexture(drawSunburst, 256, 256);

  const floor = useTexture({
    map: "/textures/terrazzo-diffuse.webp",
    normalMap: "/textures/terrazzo-normal.webp",
    roughnessMap: "/textures/terrazzo-arm.webp",
  });

  const floorMaps = useMemo(() => {
    for (const texture of [floor.map, floor.normalMap, floor.roughnessMap]) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(5.4, 6.3);
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    }
    floor.map.colorSpace = THREE.SRGBColorSpace;
    floor.normalMap.colorSpace = THREE.NoColorSpace;
    floor.roughnessMap.colorSpace = THREE.NoColorSpace;
    return floor;
  }, [floor]);

  return (
    <group>
      {/* shell */}
      <mesh position={[0, 0.001, -5.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.4, 11]} />
        <meshStandardMaterial
          map={floorMaps.map}
          normalMap={floorMaps.normalMap}
          roughnessMap={floorMaps.roughnessMap}
          color="#cfcabf"
          roughness={0.5}
          metalness={0.04}
          envMapIntensity={0.7}
        />
      </mesh>
      <Box p={[0, 0.006, -5.5]} s={[0.05, 0.006, 10.4]} color="#c9a05a" metal={0.9} rough={0.3} cast={false} />
      <Box p={[0, 3.5, -5.5]} s={[9.4, 0.12, 11]} color="#141211" rough={0.95} />
      <Box p={[-4.75, 1.75, -5.5]} s={[0.12, 3.5, 11]} color="#26231f" rough={0.9} />
      <Box p={[4.75, 1.75, -5.5]} s={[0.12, 3.5, 11]} color="#26231f" rough={0.9} />
      <Box p={[0, 1.75, -11]} s={[9.4, 3.5, 0.12]} color="#12403b" rough={0.85} />
      <Box p={[0, 0.07, -10.92]} s={[9.2, 0.14, 0.02]} color="#0f0e0d" rough={0.6} cast={false} />

      {/* ceiling track + housings */}
      {[-2.2, -5.2, -8.2].map((z) => (
        <group key={z}>
          <Box p={[0, 3.4, z]} s={[8.2, 0.05, 0.06]} color="#0b0a09" metal={0.5} rough={0.5} cast={false} />
          {[-3.2, -1.1, 1.1, 3.2].map((x) => (
            <mesh key={x} position={[x, 3.3, z]} castShadow={false}>
              <cylinderGeometry args={[0.07, 0.09, 0.18, 14]} />
              <meshStandardMaterial color="#0b0a09" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}

      {/* poster wall + neon */}
      <PosterWall />
      <mesh position={[0, 3.0, -10.9]}>
        <planeGeometry args={[3.4, 0.85]} />
        <meshBasicMaterial map={neon ?? null} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <pointLight position={[0, 2.9, -10.0]} color="#ff3d8b" intensity={5} distance={5.5} decay={2} />

      {/* counter */}
      <Box p={[0, 0.5, -8.2]} s={[3.4, 1.0, 0.75]} color="#141210" rough={0.6} />
      <Box p={[0, 1.02, -8.2]} s={[3.56, 0.06, 0.9]} color="#a3743f" rough={0.45} />
      <Glow p={[0, 0.1, -7.82]} s={[3.2, 0.03, 0.02]} color="#ff7a3d" />
      <Box p={[0, 0.55, -7.82]} s={[3.0, 0.5, 0.02]} color="#1d1a17" rough={0.5} cast={false} />
      {/* till */}
      <Box p={[0.35, 1.15, -8.3]} s={[0.4, 0.2, 0.34]} color="#2a2825" rough={0.5} />
      <Box p={[0.35, 1.32, -8.38]} s={[0.3, 0.2, 0.02]} color="#101010" rough={0.3} rotY={0} />
      {/* record player, vinyl and the shop speakers */}
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/record-player.glb"
          height={0.26}
          position={[-1.05, 1.05, -8.28]}
          rotationY={-0.28}
        />
      </Suspense>
      {[-3.9, 3.9].map((x) => (
        <Suspense key={x} fallback={null}>
          <GltfProp
            src="/models/store/speaker.glb"
            height={0.88}
            position={[x, 0.02, -10.45]}
            rotationY={x < 0 ? 0.22 : -0.22}
          />
        </Suspense>
      ))}
      {/* record crate shelf behind the counter */}
      <Box p={[-2.6, 0.55, -10.6]} s={[1.6, 0.04, 0.4]} color="#a3743f" rough={0.6} />
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/vinyl-stack.glb"
          height={0.34}
          position={[-2.55, 0.58, -10.55]}
          rotationY={0.18}
        />
      </Suspense>

      {/* rails */}
      <Rail x={-3.85} z0={-2.5} z1={-7.5} flip={-1} />
      <Rail x={3.85} z0={-2.5} z1={-7.5} flip={1} />

      {/* hero pieces on the rails */}
      <HeroGarment position={[-3.85, 1.58, -2.9]} long color={OLIVE} />
      <HeroGarment position={[3.85, 1.58, -2.9]} long={false} color={CREAM} decal={decal} />

      {/* the two flag pieces, mounted flat like a shop display */}
      <WallGarment
        src="/models/store/jacket.glb"
        position={[-4.6, 1.96, -3.35]}
        rotationY={Math.PI / 2}
        width={1.2}
      />
      <WallGarment
        src="/models/store/tee-nour.glb"
        position={[4.6, 2.0, -3.35]}
        rotationY={-Math.PI / 2}
        width={1.12}
        tint="#e8dfcf"
      />
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/hanger.glb"
          height={0.92}
          fit="width"
          position={[-4.58, 1.5, -1.35]}
          rotationY={Math.PI / 2}
        />
      </Suspense>

      {/* sneaker table */}
      <Box p={[-2.0, 0.8, -6.0]} s={[0.9, 0.04, 0.9]} color="#2b2723" rough={0.45} />
      {[-0.36, 0.36].flatMap((dx) =>
        [-0.36, 0.36].map((dz) => (
          <Box key={`${dx}-${dz}`} p={[-2.0 + dx, 0.39, -6.0 + dz]} s={[0.04, 0.78, 0.04]} color="#161412" metal={0.6} rough={0.45} />
        )),
      )}
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/sneakers.glb"
          height={0.16}
          position={[-2.0, 0.822, -6.0]}
          rotationY={-0.42}
        />
      </Suspense>

      {/* cap on the counter */}
      <mesh position={[1.3, 1.07, -8.2]} castShadow>
        <cylinderGeometry args={[0.09, 0.1, 0.04, 20]} />
        <meshStandardMaterial color="#26231f" roughness={0.6} />
      </mesh>
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/cap.glb"
          height={0.13}
          position={[1.3, 1.09, -8.2]}
          rotationY={0.55}
          tint="#cdbb96"
        />
      </Suspense>

      {/* the centrepiece */}
      <Sculpture />

      {/* mannequin, ottoman, luggage and greenery */}
      <MannequinDisplay position={[3.3, 0, -1.45]} rotationY={-0.6} />
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/Ottoman_01.glb"
          height={0.44}
          position={[-1.95, 0, -4.15]}
          rotationY={0.32}
        />
      </Suspense>
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/vintage_suitcase.glb"
          height={0.42}
          position={[-4.02, 0, -1.2]}
          rotationY={0.48}
        />
      </Suspense>
      {[
        { p: [4.22, 0, -0.5] as V3, r: -0.5 },
        { p: [3.78, 0, -9.72] as V3, r: -0.25 },
      ].map(({ p, r }) => (
        <Suspense key={`${p[0]}-${p[2]}`} fallback={null}>
          <GltfProp
            src="/models/store/potted_plant_01.glb"
            height={1.06}
            position={p}
            rotationY={r}
          />
        </Suspense>
      ))}

      {/* lighting */}
      <Spot position={[-2.8, 3.3, -3.4]} target={[-3.85, 1.2, -3.8]} intensity={34} angle={0.75} />
      <Spot position={[-2.8, 3.3, -6.3]} target={[-3.85, 1.2, -6.0]} intensity={34} angle={0.75} />
      <Spot position={[2.9, 3.3, -3.0]} target={[3.85, 1.2, -3.4]} intensity={34} angle={0.75} />
      <Spot position={[-2.4, 3.3, -3.45]} target={[-4.5, 2.25, -3.35]} intensity={30} angle={0.46} color="#ffe6c4" />
      <Spot position={[2.4, 3.3, -3.45]} target={[4.5, 2.25, -3.35]} intensity={30} angle={0.46} color="#ffe6c4" />
      <Spot position={[2.5, 3.3, -0.9]} target={[3.3, 1.2, -1.45]} intensity={22} angle={0.5} color="#fff0d8" />
      <Spot position={[-1.1, 3.3, -5.8]} target={[-2.0, 0.9, -6.0]} intensity={26} angle={0.5} />
      <Spot position={[0, 3.3, -6.9]} target={[0, 1.0, -8.2]} intensity={40} angle={0.8} />
      <Spot position={[-1.4, 3.3, -8.6]} target={[-1.4, 2.0, -10.9]} intensity={36} angle={0.85} color="#ffe0b8" />
      <Spot position={[1.8, 3.3, -8.6]} target={[1.8, 2.0, -10.9]} intensity={36} angle={0.85} color="#ffe0b8" />
      <Spot
        position={[2.4, 3.3, -3.9]}
        target={[2.4, 1.2, -5.4]}
        intensity={70}
        angle={0.42}
        penumbra={0.65}
        color="#fff0d8"
        shadow={shadows}
      />
      <pointLight position={[0, 3.0, -1.6]} intensity={7} distance={6.5} decay={2} color="#ffd9b0" />
      <pointLight position={[0, 3.1, -4.4]} intensity={6} distance={7} decay={2} color="#ffd9b0" />
    </group>
  );
}

export function StoreWorld({
  doorOpen,
  showHotspots,
  shadows,
  onOpen,
}: {
  doorOpen: RefObject<number>;
  showHotspots: boolean;
  shadows: boolean;
  onOpen: (slug: string) => void;
}) {
  return (
    <group>
      <Exterior />
      <Interior shadows={shadows} />
      <GlassDoor open={doorOpen} />
      {showHotspots
        ? storeProducts.map((product) => <Hotspot key={product.slug} product={product} onOpen={onOpen} />)
        : null}
    </group>
  );
}
