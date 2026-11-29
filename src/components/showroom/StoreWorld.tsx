"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useGLTF, useTexture } from "@react-three/drei";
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
  { src: "/posters/damn.webp", x: -3.35, y: 1.95, w: 1.05, h: 1.05, r: 0.02 },
  { src: "/posters/gkmc.webp", x: -1.95, y: 2.15, w: 1.05, h: 1.05, r: -0.015 },
  { src: "/posters/heart-africa.webp", x: -0.3, y: 2.05, w: 1.5, h: 1.125, r: 0 },
  { src: "/posters/ok-hand.webp", x: 1.35, y: 2.15, w: 1.05, h: 1.05, r: 0.015 },
  { src: "/posters/nwts.webp", x: 2.75, y: 1.95, w: 1.05, h: 1.05, r: -0.02 },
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
  "#c8502e", "#e0b04a", "#2e5d4b", "#2a2826", "#e8dfcf", "#3b4a8a",
  "#8a2f3b", "#d9d3c4", "#5b6b4a", "#f0f0f0", "#b8742e", "#22303c",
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

type Slot = { x: number; z: number; yaw: number; scale: number; color: THREE.Color; kind: number };

const KIND_COUNT = 6; // 0-3 printed tees, 4 plain tee, 5 jacket

/**
 * Every hanging garment in the shop. All pieces of one design share a single
 * InstancedMesh, so both rails cost six draw calls in total.
 */
function Garments({ rails }: { rails: { x: number; z0: number; z1: number; flip: number }[] }) {
  const tee = useGarmentGeometry({ src: "/models/store/tee-nour.glb", width: 0.5, height: 0.62, turn: 0, planarUv: true });
  const jacket = useGarmentGeometry({ src: "/models/store/jacket.glb", width: 0.6, height: 0.5, turn: Math.PI / 2, planarUv: false });
  const jacketSource = useGLTF("/models/store/jacket.glb", false, true).scene;
  const jacketMap = useMemo(() => {
    let map: THREE.Texture | null = null;
    jacketSource.traverse((child) => {
      if (!map && child instanceof THREE.Mesh) {
        const material = child.material as THREE.MeshStandardMaterial;
        map = material.map ?? null;
      }
    });
    return map as THREE.Texture | null;
  }, [jacketSource]);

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
        const kind = (i * 7 + (left ? 0 : 3)) % 11 < (left ? 4 : 2) ? 5 : (i * 5 + (left ? 1 : 2)) % 5;
        out[kind].push({
          x: rail.x,
          z: rail.z0 - 0.12 - i * 0.2,
          yaw: (i % 2 ? 0.95 : -0.85) + Math.sin(i * 1.7) * 0.12,
          scale: 0.94 + (i % 4) * 0.035,
          color: new THREE.Color(GARMENT_COLORS[(i * 5 + (left ? 2 : 0)) % GARMENT_COLORS.length]),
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
        mesh.setColorAt(i, kind === 5 ? slot.color.clone().lerp(new THREE.Color("#ffffff"), 0.55) : slot.color);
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
            args={[kind === 5 ? jacket : tee, undefined, slots.length]}
            frustumCulled={false}
          >
            <meshStandardMaterial
              color="#ffffff"
              map={kind < 4 ? prints[kind] : kind === 5 ? jacketMap : null}
              roughness={kind === 5 ? 0.6 : 0.95}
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
      <Box p={[x, 0.3, midZ]} s={[0.6, 0.03, railLen]} color="#a3743f" rough={0.6} cast={false} />
      {Array.from({ length: Math.floor(railLen / 0.55) }).map((_, i) => (
        <Box
          key={i}
          p={[x + (i % 2 ? 0.05 : -0.05), 0.4, z0 + 0.1 - i * 0.55]}
          s={[0.38, 0.16, 0.34]}
          color={["#1d1b1a", "#c8502e", "#e8dfcf", "#2e5d4b"][i % 4]}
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

/** The right-hand corner: a stand of plants where the sculpture used to be. */
function PlantCorner() {
  return (
    <group>
      <mesh position={[2.55, 0.04, -5.4]} receiveShadow>
        <cylinderGeometry args={[1.05, 1.1, 0.08, 40]} />
        <meshStandardMaterial color="#1b1916" roughness={0.8} />
      </mesh>
      {[
        { src: "/models/store/potted_plant_01.glb", h: 1.25, p: [2.2, 0.08, -5.0] as V3, r: 0.4 },
        { src: "/models/calathea_orbifolia_01.glb", h: 1.45, p: [3.05, 0.08, -5.75] as V3, r: 1.1 },
        { src: "/models/store/potted_plant_01.glb", h: 0.8, p: [2.9, 0.08, -4.75] as V3, r: 2.2 },
        { src: "/models/ceramic_pot.glb", h: 0.5, p: [1.95, 0.08, -5.95] as V3, r: 0.3 },
      ].map(({ src, h, p, r }) => (
        <Suspense key={`${src}-${p[0]}-${p[2]}`} fallback={null}>
          <GltfProp src={src} height={h} position={p} rotationY={r} />
        </Suspense>
      ))}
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

function Interior() {
  const neon = useCanvasTexture(drawNeon, 1024, 256);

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
          [-1.5, 3.2, -2.6], [1.5, 3.2, -2.6],
          [-1.5, 3.2, -5.6], [1.5, 3.2, -5.6],
          [-1.4, 3.2, -9.0], [1.4, 3.2, -9.0],
        ]}
      />

      {/* the two flag pieces, mounted flat like a shop display */}
      <WallGarment
        src="/models/store/jacket.glb"
        position={[-4.6, 1.96, -3.35]}
        rotationY={Math.PI / 2}
        width={1.2}
        fit="max"
        turn={-Math.PI / 2}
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

      {/* plant corner */}
      <PlantCorner />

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
        ? storeProducts.map((product) => <Hotspot key={product.slug} product={product} onOpen={onOpen} />)
        : null}
    </group>
  );
}
