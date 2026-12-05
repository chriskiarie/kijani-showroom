"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { findProduct } from "@/config/catalog";
import { roomForKit } from "@/config/rooms";
import { storeProducts } from "@/config/store";

const { theme: STORE_THEME, sign: STORE_SIGN } = roomForKit("clothing-store");
import { GlassDoor } from "./Door";
import { GltfProp, Hotspot } from "./Products";

/**
 * The second room: Mtaani Supply Co., a clothing store with a record-shop
 * attitude. The room shell, rails and centrepiece are procedural; the hero
 * garments and props are CC0 / CC-BY glTF models (see CREDITS.md) chosen to
 * match the material quality of the Kijani House room.
 */

type V3 = [number, number, number];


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

function PosterFrame({
  src,
  x,
  y,
  w,
  h,
  r,
}: {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}) {
  const tex = useImageTexture(src);
  if (!tex) return null;
  return (
    <group position={[x, y, 0]} rotation={[0, 0, r]}>
      <mesh position={[0, 0, -0.012]} castShadow>
        <boxGeometry args={[w + 0.07, h + 0.07, 0.02]} />
        <meshStandardMaterial color="#0f0e0d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
    </group>
  );
}

/** Demo wall art, owner-supplied. Replace the files in /public/posters with
 *  client artwork (same names, or edit this list) before launch. */
const WALL_ART = [
  { src: "/posters/poster-sun.webp", x: -3.35, y: 1.95, w: 1.05, h: 1.05, r: 0.02 },
  { src: "/posters/poster-arch.webp", x: -1.95, y: 2.15, w: 1.05, h: 1.05, r: -0.015 },
  { src: "/posters/poster-savanna.webp", x: -0.3, y: 2.05, w: 1.5, h: 1.125, r: 0 },
  { src: "/posters/poster-grid.webp", x: 1.35, y: 2.15, w: 1.05, h: 1.05, r: 0.015 },
  { src: "/posters/poster-wave.webp", x: 2.75, y: 1.95, w: 1.05, h: 1.05, r: -0.02 },
];

function PosterWall() {
  return (
    <group position={[0, 0, -10.86]}>
      {WALL_ART.map((art) => (
        <PosterFrame key={art.src} {...art} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ garments */

const GARMENT_COLORS = [
  "#eadfca", "#d9ccb0", "#f1ebdc", "#2b2a28", "#383634", "#46433f",
  "#cdbfa4", "#1f1e1d", "#e4d8c0", "#5a554d", "#efe7d6", "#2e2c2a",
];

/** Grey-scale print designs. They multiply with each garment's tint, so one
 *  texture yields a different-looking shirt in every colour. */
function drawPrint(kind: number) {
  return (ctx: CanvasRenderingContext2D) => {
    const s = 256;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, s, s);
    if (kind === 0) {
      // breton stripes
      ctx.fillStyle = "#8d8d8d";
      for (let y = 18; y < s; y += 40) ctx.fillRect(0, y, s, 16);
    } else if (kind === 1) {
      // kitenge-style geometry, chest panel
      ctx.fillStyle = "#6e6e6e";
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          const x = 36 + c * 56;
          const y = 70 + r * 40;
          ctx.beginPath();
          if ((r + c) % 2) ctx.arc(x, y, 14, 0, Math.PI * 2);
          else {
            ctx.moveTo(x - 15, y + 13);
            ctx.lineTo(x, y - 15);
            ctx.lineTo(x + 15, y + 13);
            ctx.closePath();
          }
          ctx.fill();
        }
      }
    } else if (kind === 2) {
      // sun badge
      ctx.fillStyle = "#555555";
      ctx.beginPath();
      ctx.arc(128, 108, 34, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a - 0.08) * 46, 108 + Math.sin(a - 0.08) * 46);
        ctx.lineTo(128 + Math.cos(a) * 66, 108 + Math.sin(a) * 66);
        ctx.lineTo(128 + Math.cos(a + 0.08) * 46, 108 + Math.sin(a + 0.08) * 46);
        ctx.fill();
      }
    } else {
      // colour-block yoke and pocket
      ctx.fillStyle = "#9a9a9a";
      ctx.fillRect(0, 0, s, 84);
      ctx.fillStyle = "#6a6a6a";
      ctx.fillRect(150, 120, 54, 52);
    }
  };
}
const drawPrint0 = drawPrint(0);
const drawPrint1 = drawPrint(1);
const drawPrint2 = drawPrint(2);
const drawPrint3 = drawPrint(3);

/** Re-pack a (possibly quantised) glTF mesh into plain float attributes so it
 *  can be reshaped and instanced freely. */
function floatGeometry(source: THREE.BufferGeometry, matrix: THREE.Matrix4) {
  const geo = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const attr = source.getAttribute(name);
    if (!attr) continue;
    const out = new Float32Array(attr.count * attr.itemSize);
    for (let i = 0; i < attr.count; i += 1) {
      out[i * attr.itemSize] = attr.getX(i);
      out[i * attr.itemSize + 1] = attr.getY(i);
      if (attr.itemSize > 2) out[i * attr.itemSize + 2] = attr.getZ(i);
    }
    geo.setAttribute(name, new THREE.BufferAttribute(out, attr.itemSize));
  }
  if (source.index) geo.setIndex(Array.from(source.index.array));
  geo.applyMatrix4(matrix);
  return geo;
}

type GarmentSpec = { src: string; width: number; height: number; turn: number; planarUv: boolean };

/** One garment mesh, centred on its shoulder line and scaled to a hanging size. */
function useGarmentGeometry({ src, width, height, turn, planarUv }: GarmentSpec) {
  const { scene } = useGLTF(src, false, true);
  const geometry = useMemo(() => {
    scene.updateMatrixWorld(true);
    let mesh: THREE.Mesh | null = null;
    scene.traverse((child) => {
      if (!mesh && child instanceof THREE.Mesh) mesh = child;
    });
    const found = mesh as THREE.Mesh | null;
    if (!found) return new THREE.BufferGeometry();
    const geo = floatGeometry(found.geometry, found.matrixWorld);
    if (turn) geo.rotateY(turn);
    geo.computeBoundingBox();
    const box = geo.boundingBox!;
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    geo.translate(-cx, -box.max.y, -cz);
    const w = box.max.x - box.min.x;
    const h = box.max.y - box.min.y;
    if (planarUv) {
      const pos = geo.getAttribute("position");
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i += 1) {
        uv[i * 2] = pos.getX(i) / w + 0.5;
        uv[i * 2 + 1] = pos.getY(i) / h + 1;
      }
      geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    }
    geo.scale(width / w, height / h, width / w);
    return geo;
  }, [scene, width, height, turn, planarUv]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function drawDenim(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#d4d4d4";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgba(90,90,90,0.5)";
  ctx.lineWidth = 2;
  for (let i = -128; i < 256; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }
}

/** Trousers hanging by the waistband: two draped, softly creased legs. */
function useTrousersGeometry() {
  const geometry = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.CylinderGeometry(0.075, 0.058, 0.72, 16, 14);
      const pos = leg.getAttribute("position");
      for (let i = 0; i < pos.count; i += 1) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const a = Math.atan2(z, x);
        const fold = 1 + Math.sin(a * 3 + y * 7) * 0.07 + Math.sin(a * 5 - y * 3) * 0.035;
        pos.setXYZ(i, x * fold * 1.15, y, z * fold * 0.8);
      }
      leg.computeVertexNormals();
      leg.rotateZ(side * 0.04);
      leg.translate(side * 0.065, -0.42, 0);
      parts.push(leg);
    }
    const band = new THREE.BoxGeometry(0.27, 0.05, 0.1);
    band.translate(0, -0.03, 0);
    parts.push(band);
    const merged = mergeGeometries(parts, false);
    parts.forEach((part) => part.dispose());
    return merged;
  }, []);
  useEffect(() => () => geometry?.dispose(), [geometry]);
  return geometry;
}

type Slot = { x: number; z: number; yaw: number; scale: number; color: THREE.Color; kind: number };

const KIND_COUNT = 7; // 0-3 printed tees, 4 plain tee, 5 jacket, 6 trousers
const JEAN_COLORS = ["#2d3f5e", "#1f1f21", "#8c9aab", "#b3a384", "#3a4a66"];

/**
 * Every hanging garment in the shop. All pieces of one design share a single
 * InstancedMesh, so both rails cost six draw calls in total.
 */
function Garments({ rails }: { rails: { x: number; z0: number; z1: number; flip: number }[] }) {
  const tee = useGarmentGeometry({ src: "/models/store/tee-nour.glb", width: 0.5, height: 0.62, turn: 0, planarUv: true });
  const jacket = useGarmentGeometry({ src: "/models/store/jacket.glb", width: 0.6, height: 0.5, turn: Math.PI / 2, planarUv: false });
  const trousers = useTrousersGeometry();
  const denim = useCanvasTexture(drawDenim, 128, 128);
  const prints = [
    useCanvasTexture(drawPrint0, 256, 256),
    useCanvasTexture(drawPrint1, 256, 256),
    useCanvasTexture(drawPrint2, 256, 256),
    useCanvasTexture(drawPrint3, 256, 256),
  ];

  const groups = useMemo(() => {
    const out: Slot[][] = Array.from({ length: KIND_COUNT }, () => []);
    for (const rail of rails) {
      const count = Math.floor(Math.abs(rail.z1 - rail.z0) / 0.2);
      for (let i = 0; i < count; i += 1) {
        const left = rail.flip < 0;
        const base = (i * 7 + (left ? 0 : 3)) % 11 < (left ? 4 : 2) ? 5 : (i * 5 + (left ? 1 : 2)) % 5;
        const kind = (i * 3 + (left ? 1 : 0)) % 7 === 2 ? 6 : base;
        out[kind].push({
          x: rail.x,
          z: rail.z0 - 0.12 - i * 0.2,
          yaw: (i % 2 ? 0.95 : -0.85) + Math.sin(i * 1.7) * 0.12,
          scale: 0.94 + (i % 4) * 0.035,
          color: new THREE.Color(
            kind === 6 ? JEAN_COLORS[i % JEAN_COLORS.length] : GARMENT_COLORS[(i * 5 + (left ? 2 : 0)) % GARMENT_COLORS.length],
          ),
          kind,
        });
      }
    }
    return out;
  }, [rails]);

  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const hookRef = useRef<THREE.InstancedMesh>(null);
  const hookCount = groups.reduce((n, g) => n + g.length, 0);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    let h = 0;
    groups.forEach((slots, kind) => {
      const mesh = refs.current[kind];
      if (!mesh) return;
      slots.forEach((slot, i) => {
        dummy.position.set(slot.x, 1.56, slot.z);
        dummy.rotation.set(0, slot.yaw, 0);
        dummy.scale.setScalar(slot.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        // pale tints keep the jacket's own artwork readable
        mesh.setColorAt(i, slot.color);
        if (hookRef.current) {
          dummy.position.set(slot.x, 1.6, slot.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          hookRef.current.setMatrixAt(h, dummy.matrix);
          h += 1;
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
    if (hookRef.current) hookRef.current.instanceMatrix.needsUpdate = true;
  }, [groups]);

  return (
    <group>
      {groups.map((slots, kind) =>
        slots.length ? (
          <instancedMesh
            key={kind}
            ref={(mesh) => {
              refs.current[kind] = mesh;
            }}
            args={[kind === 5 ? jacket : kind === 6 ? trousers : tee, undefined, slots.length]}
            frustumCulled={false}
          >
            <meshStandardMaterial
              color="#ffffff"
              map={kind < 4 ? prints[kind] : kind === 6 ? denim : null}
              roughness={kind === 5 ? 0.6 : kind === 6 ? 0.85 : 0.95}
              side={THREE.DoubleSide}
            />
          </instancedMesh>
        ) : null,
      )}
      <instancedMesh args={[undefined, undefined, hookCount]} ref={hookRef} frustumCulled={false}>
        <cylinderGeometry args={[0.006, 0.006, 0.08, 6]} />
        <meshStandardMaterial color="#9a9288" metalness={0.9} roughness={0.35} />
      </instancedMesh>
    </group>
  );
}

/** Posts, rail bar and the lower shelf of boxes. */
function RailFrame({ x, z0, z1 }: { x: number; z0: number; z1: number }) {
  const railLen = Math.abs(z1 - z0) + 0.5;
  const midZ = (z0 + z1) / 2;
  return (
    <group>
      <mesh position={[x, 1.65, midZ]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, railLen, 12]} />
        <meshStandardMaterial color="#b9b2a6" metalness={0.9} roughness={0.28} />
      </mesh>
      {[z0 + 0.2, z1 - 0.2].map((z) => (
        <group key={z}>
          <Box p={[x, 0.83, z]} s={[0.04, 1.66, 0.04]} color="#161412" metal={0.6} rough={0.45} cast={false} />
          <Box p={[x, 0.02, z]} s={[0.7, 0.04, 0.08]} color="#161412" metal={0.6} rough={0.45} cast={false} />
        </group>
      ))}
      <Box p={[x, 0.3, midZ]} s={[0.6, 0.03, railLen]} color="#3b2a1e" rough={0.6} cast={false} />
      {Array.from({ length: Math.floor(railLen / 0.55) }).map((_, i) => (
        <Box
          key={i}
          p={[x + (i % 2 ? 0.05 : -0.05), 0.4, z0 + 0.1 - i * 0.55]}
          s={[0.38, 0.16, 0.34]}
          color={["#2b2a28", "#e9dfca", "#46433f", "#d9ccb0"][i % 4]}
          rough={0.85}
          cast={false}
        />
      ))}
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
  fit = "width",
  turn = 0,
}: {
  src: string;
  position: V3;
  rotationY: number;
  width: number;
  tint?: string;
  fit?: "width" | "max";
  turn?: number;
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
        <GltfProp src={src} height={width} fit={fit} rotationY={turn} position={[0, 0.06, 0.035]} tint={tint} />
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

/** Soft radial glow used as a cheap halo around each bulb. */
function drawHalo(ctx: CanvasRenderingContext2D) {
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,214,150,0.95)");
  g.addColorStop(0.25, "rgba(255,180,96,0.38)");
  g.addColorStop(1, "rgba(255,150,60,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
}

/**
 * Filament pendant lamps: cord, brass cap, glass envelope, glowing filament
 * and a halo. They are emissive only (no light each), the spots do the real
 * lighting, so they add atmosphere for almost no GPU cost.
 */
function Pendants({ positions }: { positions: V3[] }) {
  const halo = useCanvasTexture(drawHalo, 128, 128);
  const glass = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    // ST64-style envelope profile
    const profile: [number, number][] = [
      [0.014, 0], [0.02, 0.012], [0.032, 0.03], [0.05, 0.062], [0.064, 0.1],
      [0.066, 0.135], [0.056, 0.17], [0.036, 0.195], [0.012, 0.205], [0, 0.207],
    ];
    for (const [r, y] of profile) pts.push(new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(pts, 20);
  }, []);
  useEffect(() => () => glass.dispose(), [glass]);

  return (
    <group>
      {positions.map(([x, y, z]) => (
        <group key={`${x}-${z}`} position={[x, y, z]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.6, 5]} />
            <meshStandardMaterial color="#0c0b0a" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.0, 0]}>
            <cylinderGeometry args={[0.022, 0.026, 0.07, 14]} />
            <meshStandardMaterial color="#c9a05a" metalness={0.92} roughness={0.3} />
          </mesh>
          <mesh geometry={glass} position={[0, -0.035, 0]} rotation={[Math.PI, 0, 0]}>
            <meshStandardMaterial
              color="#ffe8c4"
              emissive="#ffb35a"
              emissiveIntensity={0.55}
              transparent
              opacity={0.3}
              roughness={0.05}
              metalness={0}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <torusGeometry args={[0.022, 0.0035, 8, 16]} />
            <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.0025, 0.0025, 0.08, 5]} />
            <meshBasicMaterial color="#ffe6bd" toneMapped={false} />
          </mesh>
          {halo ? (
            <sprite position={[0, -0.13, 0]} scale={[0.62, 0.62, 1]}>
              <spriteMaterial map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </sprite>
          ) : null}
        </group>
      ))}
    </group>
  );
}

const NO_POT = ["_pot", "base_low"];

/** Foliage in a matte white planter (the glTF's own terracotta pot is stripped). */
function PlantInPlanter({
  src,
  height,
  position,
  rotationY = 0,
  planter = 0.4,
  radius = 0.26,
  hide,
  stand = false,
}: {
  src: string;
  height: number;
  position: V3;
  rotationY?: number;
  planter?: number;
  radius?: number;
  hide?: string[];
  stand?: boolean;
}) {
  const lift = stand ? 0.28 : 0;
  const [x, y, z] = position;
  return (
    <group>
      {stand ? (
        <group position={[x, y, z]}>
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              position={[Math.cos((i / 3) * Math.PI * 2) * radius * 0.55, 0.14, Math.sin((i / 3) * Math.PI * 2) * radius * 0.55]}
              rotation={[Math.sin((i / 3) * Math.PI * 2) * 0.12, 0, -Math.cos((i / 3) * Math.PI * 2) * 0.12]}
            >
              <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
              <meshStandardMaterial color="#111" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius * 0.92, 0.012, 6, 30]} />
            <meshStandardMaterial color="#111" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ) : null}
      <mesh position={[x, y + lift + planter / 2, z]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.78, planter, 32]} />
        <meshStandardMaterial color="#f1eee8" roughness={0.55} />
      </mesh>
      <mesh position={[x, y + lift + planter - 0.012, z]}>
        <cylinderGeometry args={[radius * 0.94, radius * 0.94, 0.02, 28]} />
        <meshStandardMaterial color="#2a2118" roughness={1} />
      </mesh>
      <Suspense fallback={null}>
        <GltfProp
          src={src}
          height={height}
          position={[x, y + lift + planter - 0.02, z]}
          rotationY={rotationY}
          hide={hide}
        />
      </Suspense>
    </group>
  );
}

/** The right-hand corner: a stand of plants where the sculpture used to be. */
function PlantCorner() {
  return (
    <group>
      <PlantInPlanter src="/models/calathea_orbifolia_01.glb" height={0.62} position={[2.95, 0.0, -5.6]} rotationY={1.1} planter={0.4} radius={0.26} stand />
      <PlantInPlanter src="/models/store/potted_plant_01.glb" height={0.9} position={[2.2, 0, -4.95]} rotationY={0.4} planter={0.34} radius={0.2} hide={NO_POT} />
      <PlantInPlanter src="/models/store/potted_plant_01.glb" height={0.55} position={[2.85, 0, -4.7]} rotationY={2.2} planter={0.26} radius={0.16} hide={NO_POT} />
    </group>
  );
}

/* ------------------------------------------------- inspiration pieces (v2) */

/** Polished, stained concrete. */
function drawConcrete(ctx: CanvasRenderingContext2D) {
  const s = 512;
  ctx.fillStyle = "#b9b6af";
  ctx.fillRect(0, 0, s, s);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 260; i += 1) {
    const x = rnd() * s;
    const y = rnd() * s;
    const r = 18 + rnd() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const dark = rnd() > 0.5;
    g.addColorStop(0, dark ? "rgba(70,66,60,0.10)" : "rgba(235,232,225,0.10)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = `rgba(60,56,50,${0.05 + rnd() * 0.12})`;
    ctx.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  // a few darker stains and trowel marks
  for (let i = 0; i < 7; i += 1) {
    const x = rnd() * s;
    const y = rnd() * s;
    ctx.fillStyle = "rgba(55,50,45,0.16)";
    ctx.beginPath();
    ctx.ellipse(x, y, 5 + rnd() * 14, 3 + rnd() * 9, rnd() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBoucle(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#e9e5dd";
  ctx.fillRect(0, 0, 256, 256);
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 2600; i += 1) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    ctx.strokeStyle = rnd() > 0.5 ? "rgba(255,255,255,0.75)" : "rgba(150,144,134,0.45)";
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + rnd() * 3, rnd() * 6, rnd() * 6 + 3.4);
    ctx.stroke();
  }
}

function drawRunner(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#cfc5b2";
  ctx.fillRect(0, 0, 128, 512);
  ctx.fillStyle = "#1c1a18";
  ctx.fillRect(10, 0, 5, 512);
  ctx.fillRect(113, 0, 5, 512);
  ctx.fillStyle = "rgba(120,108,90,0.35)";
  for (let y = 0; y < 512; y += 4) ctx.fillRect(22, y, 84, 1);
}

function drawContact(ctx: CanvasRenderingContext2D) {
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(0.55, "rgba(0,0,0,0.22)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
}

function drawWeave(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#16130f";
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      if ((x + y) % 2 === 0) ctx.fillRect(x * 16 + 2, y * 16 + 4, 12, 7);
    }
  }
}

function drawMarble(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#ece9e3";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(120,125,130,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-10, 30 + i * 28);
    ctx.bezierCurveTo(70, 10 + i * 30, 150, 70 + i * 26, 270, 20 + i * 28);
    ctx.stroke();
  }
}

/** Draws the wordmark again once the web font has arrived. */
function useWordmarkTexture() {
  const texture = useCanvasTexture(drawWordmark, 1536, 384);
  useEffect(() => {
    if (!texture || typeof FontFace === "undefined") return;
    let alive = true;
    const face = new FontFace("Mtaani Script", "url(/fonts/playfair-display-latin-400-italic.woff2)", { style: "italic" });
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        const canvas = texture.image as HTMLCanvasElement;
        const ctx = canvas.getContext("2d");
        if (!alive || !ctx) return;
        drawWordmark(ctx);
        texture.needsUpdate = true;
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [texture]);
  return texture;
}

/** Wordmark: black matte script letters on the cream facade. */
const WORDMARK_FONT = "'Mtaani Script', 'Palatino Linotype', Palatino, Georgia, serif";

function drawWordmark(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, 1536, 384);
  ctx.fillStyle = STORE_THEME.ink;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.font = `italic 400 250px ${WORDMARK_FONT}`;
  ctx.save();
  ctx.translate(768, 150);
  ctx.transform(1, 0, -0.12, 1, 0, 0);
  ctx.fillText(STORE_SIGN.wordmark, 0, 0);
  ctx.restore();
  ctx.font = "500 38px Arial, Helvetica, sans-serif";
  ctx.fillStyle = "#3a352f";
  spaced(ctx, STORE_SIGN.sub, 768, 322, 12);
}

function drawFridgeLabel(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#0c0b0a";
  ctx.fillRect(0, 0, 256, 48);
  ctx.fillStyle = "#cfc7b8";
  ctx.font = "600 22px Arial, sans-serif";
  ctx.textBaseline = "middle";
  spaced(ctx, "MTAANI COLD", 128, 25, 5);
}

type Seg = [number, number, number, number];

/** Exposed steel trusses spanning the shop, merged into one mesh. */
function useTrussGeometry() {
  return useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const bar = (a: [number, number], b: [number, number], t: number, z: number) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const g = new THREE.BoxGeometry(len, t, t);
      g.rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0]));
      g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
      parts.push(g);
    };
    const top = 3.44;
    const bottom = 2.98;
    const n = 12;
    const x0 = -4.6;
    const step = 9.2 / n;
    for (const z of [-2.2, -5.4, -8.6]) {
      bar([x0, top], [x0 + 9.2, top], 0.07, z);
      bar([x0, bottom], [x0 + 9.2, bottom], 0.07, z);
      const diag: Seg[] = [];
      for (let i = 0; i < n; i += 1) {
        const a = x0 + i * step;
        diag.push(i % 2 === 0 ? [a, top, a + step, bottom] : [a, bottom, a + step, top]);
      }
      for (const [ax, ay, bx, by] of diag) bar([ax, ay], [bx, by], 0.045, z);
    }
    const merged = mergeGeometries(parts, false);
    parts.forEach((p) => p.dispose());
    return merged;
  }, []);
}

function Trusses() {
  const geometry = useTrussGeometry();
  useEffect(() => () => geometry?.dispose(), [geometry]);
  if (!geometry) return null;
  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#121110" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* conduit runs, junction boxes and a dome camera */}
      {[-3.1, 3.0].map((x) => (
        <mesh key={x} position={[x, 3.38, -5.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 10.8, 8]} />
          <meshStandardMaterial color="#1a1918" metalness={0.6} roughness={0.45} />
        </mesh>
      ))}
      <Box p={[3.0, 3.33, -3.6]} s={[0.14, 0.12, 0.14]} color="#bcb7ae" metal={0.5} rough={0.5} cast={false} />
      <mesh position={[1.6, 3.4, -1.3]}>
        <sphereGeometry args={[0.085, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#f0eee9" roughness={0.35} />
      </mesh>
    </group>
  );
}

/** Soft bouclé lounge chair with a dome floor lamp and a marble side table. */
function LoungeNook() {
  const boucle = useCanvasTexture(drawBoucle, 256, 256);
  const marble = useCanvasTexture(drawMarble, 256, 256);
  const halo = useCanvasTexture(drawHalo, 128, 128);
  const contact = useCanvasTexture(drawContact, 128, 128);
  const bump = useMemo(() => {
    if (!boucle) return null;
    const t = boucle.clone();
    t.repeat.set(3, 3);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  }, [boucle]);

  return (
    <group position={[3.35, 0, -9.35]}>
      {/* soft contact shadow so the chair sits on the floor */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[2.0, 1.8]} />
        <meshBasicMaterial map={contact ?? null} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <group rotation={[0, -0.75, 0]}>
        {[
          // base, seat cushion, back, arms
          { p: [0, 0.2, 0], s: [0.64, 0.2, 0.56] },
          { p: [0, 0.34, 0.06], s: [0.5, 0.15, 0.42] },
          { p: [0, 0.5, -0.34], s: [0.62, 0.36, 0.22] },
          { p: [-0.5, 0.36, -0.06], s: [0.17, 0.2, 0.44] },
          { p: [0.5, 0.36, -0.06], s: [0.17, 0.2, 0.44] },
        ].map((v, i) => (
          <mesh key={i} position={v.p as V3} scale={v.s as V3} castShadow receiveShadow>
            <sphereGeometry args={[1, 40, 28]} />
            <meshStandardMaterial color="#efebe3" map={bump} bumpMap={bump} bumpScale={2.4} roughness={1} />
          </mesh>
        ))}
      </group>

      {/* dome floor lamp */}
      <group position={[0.95, 0, -0.78]}>
        <mesh position={[0, 0.006, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.012, 24]} />
          <meshStandardMaterial color="#111" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.76, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 1.5, 8]} />
          <meshStandardMaterial color="#111" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <sphereGeometry args={[0.19, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#0d0d0d" roughness={0.5} metalness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.498, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.185, 24]} />
          <meshBasicMaterial color="#ffd9a0" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        {halo ? (
          <sprite position={[0, 1.2, 0.05]} scale={[1.5, 1.7, 1]}>
            <spriteMaterial map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} opacity={0.65} />
          </sprite>
        ) : null}
        <pointLight position={[-0.1, 1.35, 0.15]} intensity={5} distance={5} decay={2} color="#ffcf94" />
      </group>

      {/* marble pedestal table */}
      <group position={[-0.95, 0, -0.55]}>
        <mesh position={[0, 0.012, 0]}>
          <cylinderGeometry args={[0.12, 0.13, 0.024, 20]} />
          <meshStandardMaterial color="#b9b5ae" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.55, 12]} />
          <meshStandardMaterial color="#d8c3a2" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.58, 0]} castShadow>
          <cylinderGeometry args={[0.21, 0.21, 0.025, 28]} />
          <meshStandardMaterial map={marble} color="#ffffff" roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

/** Full-length leaning mirror in a slim black frame. */
function LeaningMirror({ position, rotationY }: { position: V3; rotationY: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group rotation={[-0.1, 0, 0]}>
        <Box p={[0, 0.95, 0]} s={[0.86, 1.9, 0.04]} color="#0e0d0c" rough={0.5} metal={0.4} cast={false} />
        <mesh position={[0, 0.95, 0.024]}>
          <planeGeometry args={[0.76, 1.8]} />
          <meshStandardMaterial color="#aeb6b8" metalness={1} roughness={0.06} envMapIntensity={1.6} />
        </mesh>
      </group>
    </group>
  );
}

/** Black drinks fridge with a lit glass door. */
function Fridge({ position, rotationY = 0 }: { position: V3; rotationY?: number }) {
  const label = useCanvasTexture(drawFridgeLabel, 256, 48);
  const bottles = useMemo(
    () =>
      [0.35, 0.72, 1.09, 1.46].flatMap((y, row) =>
        [-0.18, -0.06, 0.06, 0.18].map((x, i) => ({
          key: `${row}-${i}`,
          x,
          y: y + 0.09,
          color: ["#ffffff", "#c9473a", "#e8b83c", "#9bc4d8", "#f4efe3"][(row * 3 + i) % 5],
        })),
      ),
    [],
  );
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box p={[0, 0.95, 0]} s={[0.6, 1.9, 0.6]} color="#0b0a09" rough={0.4} metal={0.2} />
      <mesh position={[0, 0.9, 0.301]}>
        <planeGeometry args={[0.5, 1.5]} />
        <meshBasicMaterial color="#e9f2f4" toneMapped={false} />
      </mesh>
      {[0.3, 0.67, 1.04, 1.41].map((y) => (
        <Box key={y} p={[0, y, 0.2]} s={[0.5, 0.012, 0.18]} color="#cfd2d4" metal={0.6} rough={0.4} cast={false} />
      ))}
      {bottles.map((b) => (
        <mesh key={b.key} position={[b.x, b.y, 0.2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.16, 8]} />
          <meshStandardMaterial color={b.color} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0.9, 0.318]}>
        <planeGeometry args={[0.5, 1.5]} />
        <meshStandardMaterial color="#cfe0e4" transparent opacity={0.12} roughness={0.05} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.8, 0.302]}>
        <planeGeometry args={[0.56, 0.105]} />
        <meshBasicMaterial map={label ?? null} toneMapped={false} />
      </mesh>
      <Box p={[0.27, 0.9, 0.325]} s={[0.012, 0.5, 0.02]} color="#b9b5ae" metal={0.9} rough={0.25} cast={false} />
    </group>
  );
}

/** Rattan bistro chair with a woven black-and-white back. */
function BistroChair({ position, rotationY }: { position: V3; rotationY: number }) {
  const weave = useCanvasTexture(drawWeave, 128, 128);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.035, 24]} />
        <meshStandardMaterial map={weave} color="#ffffff" roughness={0.8} />
      </mesh>
      {[
        [-0.15, -0.15],
        [0.15, -0.15],
        [-0.15, 0.15],
        [0.15, 0.15],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.22, z]} rotation={[z > 0 ? -0.05 : 0.05, 0, x > 0 ? 0.05 : -0.05]}>
          <cylinderGeometry args={[0.014, 0.012, 0.46, 6]} />
          <meshStandardMaterial color="#c4873e" roughness={0.55} />
        </mesh>
      ))}
      <group position={[0, 0.78, -0.2]} rotation={[-0.12, 0, 0]}>
        <mesh scale={[1, 1.35, 1]}>
          <circleGeometry args={[0.17, 24]} />
          <meshStandardMaterial map={weave} color="#ffffff" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh scale={[1, 1.35, 1]}>
          <torusGeometry args={[0.175, 0.012, 6, 28]} />
          <meshStandardMaterial color="#c4873e" roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
}

function BistroSet({ x, z, mirror }: { x: number; z: number; mirror: number }) {
  const marble = useCanvasTexture(drawMarble, 256, 256);
  return (
    <group position={[x, 0.08, z]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.03, 20]} />
        <meshStandardMaterial color="#141210" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.37, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 0.7, 8]} />
        <meshStandardMaterial color="#141210" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.03, 32]} />
        <meshStandardMaterial map={marble} color="#ffffff" roughness={0.3} />
      </mesh>
      <BistroChair position={[0.0, 0, -0.62]} rotationY={0} />
      <BistroChair position={[0.0, 0, 0.62]} rotationY={Math.PI} />
      <BistroChair position={[mirror * 0.62, 0, 0.0]} rotationY={mirror * -Math.PI / 2} />
    </group>
  );
}

/** Two wavy black balustrade rails. */
function WavyRailing() {
  const tubes = useMemo(() => {
    const make = (y: number, phase: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 160; i += 1) {
        const t = i / 160;
        pts.push(new THREE.Vector3(-5.2 + t * 10.4, y + Math.sin(t * Math.PI * 14 + phase) * 0.055, 0.62));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.013, 6, false);
    };
    return [make(5.62, 0), make(5.24, Math.PI)];
  }, []);
  useEffect(() => () => tubes.forEach((t) => t.dispose()), [tubes]);
  return (
    <group>
      {tubes.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial color="#12161e" roughness={0.45} metalness={0.5} />
        </mesh>
      ))}
      {[-5.2, 5.2].map((x) => (
        <Box key={x} p={[x, 5.4, 0.62]} s={[0.035, 0.95, 0.035]} color="#12161e" metal={0.5} rough={0.45} cast={false} />
      ))}
      <Box p={[0, 5.9, 0.62]} s={[10.4, 0.03, 0.04]} color="#12161e" metal={0.5} rough={0.45} cast={false} />
    </group>
  );
}

/** Chrome bollards joined by black rope. */
function RopeBollards() {
  const rope = useMemo(() => {
    const make = (x: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i += 1) {
        const t = i / 24;
        pts.push(new THREE.Vector3(x, 0.84 - Math.sin(t * Math.PI) * 0.22, 5.2 + t * 4));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.022, 6, false);
    };
    return [make(-3.4), make(3.4)];
  }, []);
  useEffect(() => () => rope.forEach((r) => r.dispose()), [rope]);
  return (
    <group>
      {[5.2, 9.2].flatMap((z) =>
        [-3.4, 3.4].map((x) => (
          <group key={`${x}-${z}`} position={[x, 0, z]}>
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 0.9, 14]} />
              <meshStandardMaterial color="#cfcfd1" metalness={1} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <sphereGeometry args={[0.065, 14, 10]} />
              <meshStandardMaterial color="#cfcfd1" metalness={1} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.01, 0]}>
              <cylinderGeometry args={[0.13, 0.14, 0.02, 18]} />
              <meshStandardMaterial color="#cfcfd1" metalness={1} roughness={0.2} />
            </mesh>
          </group>
        )),
      )}
      {rope.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial color="#17130f" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/* ----------------------------------------------------------------- the shop */

function Exterior() {
  const wordmark = useWordmarkTexture();
  const CREAM_WALL = STORE_THEME.facade;
  const PANEL = STORE_THEME.panel;

  return (
    <group>
      {/* street + sandy pavement */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 14]} receiveShadow>
        <planeGeometry args={[90, 60]} />
        <meshStandardMaterial color="#3b3935" roughness={0.95} />
      </mesh>
      <Box p={[0, 0.04, 2.0]} s={[60, 0.08, 3.8]} color="#cdaf96" rough={0.92} />
      <Box p={[0, 0.05, 3.95]} s={[60, 0.1, 0.16]} color="#b59d88" rough={0.8} />
      {[-18, -12, -6, 0, 6, 12, 18].map((x) => (
        <Box key={x} p={[x, 0.004, 14.5]} s={[2.2, 0.01, 0.14]} color="#d8d1bf" rough={0.9} cast={false} />
      ))}

      {/* neighbouring buildings */}
      <Box p={[-10.4, 3.5, -5.5]} s={[10, 7, 12]} color="#d6ccbb" />
      <Box p={[10.4, 3.9, -5.5]} s={[10, 7.8, 12]} color="#c9c1b1" />
      {[-1, 1].flatMap((side) =>
        [0, 1, 2].map((i) => (
          <Box
            key={`${side}-${i}`}
            p={[side * (7.2 + i * 2.2), 4.4, 0.16]}
            s={[1.0, 1.5, 0.04]}
            color="#2a3135"
            rough={0.2}
            metal={0.2}
            cast={false}
          />
        )),
      )}

      {/* cream French-boutique facade */}
      <Box p={[0, 4.85, -0.02]} s={[10.8, 4.0, 0.22]} color={CREAM_WALL} rough={0.92} />
      <Box p={[0, 0.2, 0]} s={[10.8, 0.4, 0.24]} color={CREAM_WALL} rough={0.9} />
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* piers with raised panels */}
          <Box p={[side * 1.65, 1.75, 0]} s={[0.5, 2.7, 0.24]} color={CREAM_WALL} rough={0.9} />
          <Box p={[side * 1.65, 1.7, 0.125]} s={[0.3, 2.2, 0.02]} color={PANEL} rough={0.9} cast={false} />
          <Box p={[side * 5.3, 1.75, 0]} s={[0.5, 2.7, 0.24]} color={CREAM_WALL} rough={0.9} />
          <Box p={[side * 5.3, 1.7, 0.125]} s={[0.3, 2.2, 0.02]} color={PANEL} rough={0.9} cast={false} />
          {/* lower dado panels under the windows */}
          <Box p={[side * 3.48, 0.55, 0.125]} s={[3.0, 0.5, 0.02]} color={PANEL} rough={0.9} cast={false} />
          {/* window: black frame + dark glass */}
          <Box p={[side * 3.48, 2.82, 0.07]} s={[3.1, 0.05, 0.06]} color="#101010" metal={0.5} rough={0.4} cast={false} />
          <Box p={[side * 3.48, 0.9, 0.07]} s={[3.1, 0.05, 0.06]} color="#101010" metal={0.5} rough={0.4} cast={false} />
          <mesh position={[side * 3.48, 1.86, 0]}>
            <boxGeometry args={[3.1, 1.92, 0.02]} />
            <meshStandardMaterial
              color="#2a3336"
              transparent
              opacity={0.34}
              roughness={0.05}
              metalness={0.1}
              depthWrite={false}
              envMapIntensity={1.8}
            />
          </mesh>
        </group>
      ))}
      <Box p={[0, 2.95, 0]} s={[2.6, 0.3, 0.24]} color={CREAM_WALL} rough={0.9} />

      {/* canopy with recessed downlights */}
      <Box p={[0, 3.18, 0.55]} s={[10.8, 0.1, 1.1]} color={CREAM_WALL} rough={0.9} />
      <Box p={[0, 3.26, 1.08]} s={[10.8, 0.14, 0.05]} color={PANEL} rough={0.9} cast={false} />
      {[-4.5, -3, -1.5, 0, 1.5, 3, 4.5].map((x) => (
        <mesh key={x} position={[x, 3.125, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.012, 14]} />
          <meshBasicMaterial color="#ffd89a" toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 3.0, 1.3]} color="#ffd6a0" intensity={8} distance={8} decay={2} />

      {/* cornice, sign band wordmark */}
      <Box p={[0, 4.72, 0.14]} s={[10.9, 0.18, 0.16]} color={PANEL} rough={0.9} cast={false} />
      <mesh position={[0, 3.98, 0.15]}>
        <planeGeometry args={[6.4, 1.6]} />
        <meshBasicMaterial map={wordmark ?? null} transparent toneMapped={false} depthWrite={false} />
      </mesh>

      {/* upper storey: tall windows, balcony slab, wavy railing */}
      {[-3.2, 3.2].map((x) => (
        <group key={x}>
          <Box p={[x, 6.3, 0.06]} s={[1.0, 1.75, 0.04]} color="#101010" rough={0.4} metal={0.4} cast={false} />
          <Box p={[x, 6.3, 0.085]} s={[0.88, 1.63, 0.02]} color="#3d494d" rough={0.15} metal={0.3} cast={false} />
        </group>
      ))}
      <Box p={[0, 4.96, 0.32]} s={[10.8, 0.12, 0.7]} color={CREAM_WALL} rough={0.9} />
      <WavyRailing />

      {/* cafe sets and street lamps */}
      <BistroSet x={-4.2} z={2.1} mirror={1} />
      <BistroSet x={4.2} z={2.1} mirror={-1} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box p={[side * 6.6, 2.2, 6]} s={[0.1, 4.4, 0.1]} color="#161412" metal={0.6} rough={0.5} />
          <Glow p={[side * 6.6, 4.35, 6]} s={[0.45, 0.1, 0.45]} color="#ffe2b0" />
          <pointLight position={[side * 6.6, 4.1, 6]} color="#ffd9a0" intensity={8} distance={12} decay={2} />
        </group>
      ))}
      <RopeBollards />
    </group>
  );
}

function Runner() {
  const tex = useCanvasTexture(drawRunner, 128, 512);
  if (!tex) return null;
  return (
    <mesh position={[0, 0.009, -5.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[1.5, 7.2]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  );
}

function Interior() {
  const concrete = useCanvasTexture(drawConcrete, 512, 512);
  const floorMap = useMemo(() => {
    if (!concrete) return null;
    const t = concrete.clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.4, 2.8);
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, [concrete]);
  useEffect(() => () => floorMap?.dispose(), [floorMap]);

  return (
    <group>
      {/* shell */}
      <mesh position={[0, 0.001, -5.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.4, 11]} />
        <meshStandardMaterial map={floorMap} color="#d8d5ce" roughness={0.42} metalness={0.05} envMapIntensity={0.9} />
      </mesh>
      <Box p={[0, 3.5, -5.5]} s={[9.4, 0.12, 11]} color="#151413" rough={0.95} />
      <Box p={[-4.75, 1.75, -5.5]} s={[0.12, 3.5, 11]} color={STORE_THEME.wall} rough={0.9} />
      <Box p={[4.75, 1.75, -5.5]} s={[0.12, 3.5, 11]} color={STORE_THEME.wall} rough={0.9} />
      <Box p={[0, 1.75, -11]} s={[9.4, 3.5, 0.12]} color={STORE_THEME.backWall} rough={0.85} />
      <Box p={[0, 0.07, -10.92]} s={[9.2, 0.14, 0.02]} color="#2a2723" rough={0.6} cast={false} />

      {/* exposed steel trusses, conduit and a dome camera */}
      <Trusses />

      {/* poster wall */}
      <PosterWall />

      {/* counter */}
      <Box p={[0, 0.5, -8.2]} s={[3.4, 1.0, 0.75]} color="#2c1f17" rough={0.55} />
      <Box p={[0, 1.02, -8.2]} s={[3.56, 0.06, 0.9]} color="#3b2a1e" rough={0.4} />
      <Glow p={[0, 0.1, -7.82]} s={[3.2, 0.03, 0.02]} color="#ffd2a0" />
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
      <Fridge position={[-4.3, 0, -10.55]} rotationY={0.15} />
      {/* dome table lamp on the counter */}
      <group position={[-1.5, 1.05, -8.4]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.03, 18]} />
          <meshStandardMaterial color="#d8d8da" metalness={1} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.28, 8]} />
          <meshStandardMaterial color="#d8d8da" metalness={1} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#d8d8da" metalness={1} roughness={0.12} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.298, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.125, 20]} />
          <meshBasicMaterial color="#ffd9a0" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* record crate shelf behind the counter */}
      <Box p={[-2.6, 0.55, -10.6]} s={[1.6, 0.04, 0.4]} color="#3b2a1e" rough={0.6} />
      <Suspense fallback={null}>
        <GltfProp
          src="/models/store/vinyl-stack.glb"
          height={0.34}
          position={[-2.55, 0.58, -10.55]}
          rotationY={0.18}
        />
      </Suspense>

      {/* rails + everything hanging on them */}
      <RailFrame x={-3.85} z0={-2.5} z1={-7.5} />
      <RailFrame x={3.85} z0={-2.5} z1={-7.5} />
      <Suspense fallback={null}>
        <Garments
          rails={[
            { x: -3.85, z0: -2.5, z1: -7.5, flip: -1 },
            { x: 3.85, z0: -2.5, z1: -7.5, flip: 1 },
          ]}
        />
      </Suspense>

      {/* pendant filament lamps */}
      <Pendants
        positions={[
          [-1.5, 2.98, -2.2], [1.5, 2.98, -2.2],
          [-1.5, 2.98, -5.4], [1.5, 2.98, -5.4],
          [-1.4, 2.98, -8.6], [1.4, 2.98, -8.6],
        ]}
      />

      {/* the two wall pieces: a hoodie on the left wall, jeans on the right, hung off the wall */}
      <Suspense fallback={null}>
        <GltfProp src="/models/store/hoodie.glb" height={0.78} position={[-4.42, 1.95, -3.35]} rotationY={Math.PI / 2} tint="#8a9378" />
        <GltfProp src="/models/store/jeans.glb" height={0.96} position={[4.42, 1.85, -3.35]} rotationY={-Math.PI / 2} />
      </Suspense>

      {/* near the door: a sundress on a low round stand, linen shorts on a plinth */}
      <mesh position={[1.9, 0.17, -2.8]} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.38, 0.34, 40]} />
        <meshStandardMaterial color="#1b1a18" roughness={0.6} />
      </mesh>
      <mesh position={[-1.8, 0.4, -2.2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.32, 0.8, 36]} />
        <meshStandardMaterial color="#1b1a18" roughness={0.6} />
      </mesh>
      <Suspense fallback={null}>
        <GltfProp src="/models/store/dress.glb" height={1.12} position={[1.9, 0.34, -2.8]} rotationY={0.2} />
        <GltfProp src="/models/store/shorts.glb" height={0.5} position={[-1.8, 0.8, -2.2]} rotationY={-0.15} />
      </Suspense>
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

      {/* cream runner down the aisle, leaning mirror */}
      <Runner />
      <LeaningMirror position={[-4.66, 0.02, -8.7]} rotationY={Math.PI / 2} />

      {/* plant corner + lounge nook */}
      <PlantCorner />
      <LoungeNook />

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
      <PlantInPlanter src="/models/store/potted_plant_01.glb" height={0.85} position={[4.2, 0, -0.5]} rotationY={-0.5} planter={0.36} radius={0.21} hide={NO_POT} />

      {/* lighting: nine wide spots + one fill. The pendants are visual only. */}
      <Spot position={[-2.6, 3.3, -3.4]} target={[-3.85, 1.0, -4.6]} intensity={46} angle={0.95} distance={12} />
      <Spot position={[2.6, 3.3, -3.4]} target={[3.85, 1.0, -4.8]} intensity={46} angle={0.95} distance={12} />
      <Spot position={[-2.4, 3.3, -3.45]} target={[-4.5, 2.25, -3.35]} intensity={30} angle={0.46} color="#ffe6c4" />
      <Spot position={[2.4, 3.3, -3.45]} target={[4.5, 2.25, -3.35]} intensity={30} angle={0.46} color="#ffe6c4" />
      <Spot position={[2.5, 3.3, -0.9]} target={[3.3, 1.2, -1.45]} intensity={22} angle={0.5} color="#fff0d8" />
      <Spot position={[-1.1, 3.3, -5.8]} target={[-2.0, 0.9, -6.0]} intensity={26} angle={0.5} />
      <Spot position={[0, 3.3, -6.9]} target={[0, 1.0, -8.2]} intensity={40} angle={0.8} />
      <Spot position={[0, 3.3, -8.6]} target={[0, 2.0, -10.9]} intensity={52} angle={1.0} color="#ffe0b8" />
      <Spot position={[2.4, 3.3, -3.9]} target={[2.5, 0.8, -5.4]} intensity={40} angle={0.7} color="#fff0d8" />
      <pointLight position={[0, 3.0, -3.8]} intensity={9} distance={9} decay={2} color="#ffd9b0" />
    </group>
  );
}

export function StoreWorld({
  doorOpen,
  showHotspots,
  onOpen,
}: {
  doorOpen: RefObject<number>;
  showHotspots: boolean;
  shadows?: boolean;
  onOpen: (slug: string) => void;
}) {
  return (
    <group>
      <Exterior />
      <Interior />
      <GlassDoor open={doorOpen} />
      {showHotspots
        ? storeProducts.filter((product) => findProduct(product.slug)).map((product) => <Hotspot key={product.slug} product={product} onOpen={onOpen} />)
        : null}
    </group>
  );
}
