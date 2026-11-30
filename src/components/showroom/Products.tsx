"use client";

import { Suspense, useEffect, useMemo } from "react";
import { Html, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { findProduct } from "@/config/catalog";
import type { Product } from "@/config/shop";

/**
 * GLB props arrive with PBR extensions (KHR_materials_specular and friends)
 * that compile to expensive physical shaders. Rebuilding a lean standard
 * material keeps the look, avoids shader stalls on integrated GPUs, and lets
 * us guarantee the same lighting response across every asset.
 */
export function GltfProp({
  src,
  height,
  position,
  rotationY = 0,
  rotation,
  fit = "height",
  scale = 1,
  tint,
  hide,
}: {
  src: string;
  /** Target size, measured on the axis picked by `fit`. */
  height: number;
  position: [number, number, number];
  rotationY?: number;
  rotation?: [number, number, number];
  fit?: "height" | "width" | "max";
  scale?: number;
  /** Multiplied into each material colour — a cheap way to match a palette. */
  tint?: string;
  /** Mesh-name fragments to strip from the model (e.g. a baked-in pot). */
  hide?: string[];
}) {
  const { scene } = useGLTF(src, false, true);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    const created: THREE.MeshStandardMaterial[] = [];

    if (hide?.length) {
      const doomed: THREE.Object3D[] = [];
      clone.traverse((child) => {
        const material = child instanceof THREE.Mesh && !Array.isArray(child.material) ? child.material.name : "";
        if (hide.some((h) => child.name.includes(h) || material.includes(h))) doomed.push(child);
      });
      for (const child of doomed) child.parent?.remove(child);
    }

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = false;

      const source = child.material;
      const materials = Array.isArray(source) ? source : [source];
      const replacements = materials.map((material) => {
        if (!(material instanceof THREE.MeshStandardMaterial)) return material;
        const standard = new THREE.MeshStandardMaterial({
          name: material.name,
          color: material.color.clone(),
          map: material.map ?? null,
          normalMap: material.normalMap ?? null,
          roughnessMap: material.roughnessMap ?? null,
          metalnessMap: material.metalnessMap ?? null,
          emissive: material.emissive.clone(),
          emissiveMap: material.emissiveMap ?? null,
          emissiveIntensity: material.emissiveIntensity,
          roughness: material.roughness,
          metalness: material.metalness,
          transparent: material.transparent,
          opacity: material.opacity,
          alphaTest: material.alphaTest,
          side: material.side,
          envMapIntensity: 0.85,
        });
        if (material instanceof THREE.MeshPhysicalMaterial) {
          standard.envMapIntensity = material.envMapIntensity;
        }
        if (tint) standard.color.multiply(new THREE.Color(tint));
        created.push(standard);
        return standard;
      });

      child.material = Array.isArray(source) ? replacements : replacements[0];
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const measure = fit === "width" ? size.x : fit === "max" ? Math.max(size.x, size.y, size.z) : size.y;
    const factor = measure > 0 ? height / measure : 1;
    return { clone, factor, center, minY: box.min.y, created };
  }, [scene, height, fit, tint, hide]);

  useEffect(() => {
    const materials = model.created;
    return () => {
      for (const material of materials) material.dispose();
    };
  }, [model]);

  return (
    <group position={position} rotation={rotation ?? [0, rotationY, 0]}>
      <group scale={model.factor * scale}>
        <primitive
          object={model.clone}
          position={[-model.center.x, -model.minY, -model.center.z]}
        />
      </group>
    </group>
  );
}

function Pouf({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} scale={[0.32, 0.21, 0.32]} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color="#ddd0ba" roughness={1} />
      </mesh>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.06, 28]} />
        <meshStandardMaterial color="#b6a78e" roughness={1} />
      </mesh>
      <mesh position={[0, 0.4, 0]} rotation={[0.1, 0.3, 0.06]} castShadow>
        <boxGeometry args={[0.34, 0.04, 0.24]} />
        <meshStandardMaterial color="#8d8f70" roughness={1} />
      </mesh>
    </group>
  );
}

export function Hotspot({
  product,
  onOpen,
}: {
  product: Product;
  onOpen: (slug: string) => void;
}) {
  return (
    <Html
      position={product.hotspot}
      center
      zIndexRange={[40, 10]}
      style={{ pointerEvents: "none" }}
    >
      <button
        type="button"
        className="hotspot"
        style={{ pointerEvents: "auto" }}
        onClick={() => onOpen(product.slug)}
        aria-label={`${product.name} — view details`}
      >
        <span className="hotspot__dot" aria-hidden="true" />
        <span className="hotspot__label">{product.name}</span>
      </button>
    </Html>
  );
}

/**
 * Products mount only once the visitor is close to the door, so the GLBs do
 * not compete with the approach and the HDRI. Each asset has its own Suspense
 * boundary so a slow model can never hold up the room or its hotspots.
 */
export function Products({
  showHotspots,
  onOpen,
}: {
  showHotspots: boolean;
  onOpen: (slug: string) => void;
}) {
  const vase = findProduct("nyota-vase");
  const chair = findProduct("mara-chair");
  const candles = findProduct("ember-candles");
  const pouf = findProduct("loom-pouf");
  // Hand-placed demo pieces exist only when the active client has them.

  return (
    <group>
      {showHotspots
        ? [vase, chair, candles, pouf].flatMap((product) => (product ? [product] : [])).map((product) => (
            <Hotspot key={product.slug} product={product} onOpen={onOpen} />
          ))
        : null}

      {vase?.model.kind === "gltf" ? (
        <Suspense fallback={null}>
          <GltfProp
            src={vase.model.src}
            height={vase.model.height}
            position={[-3.5, 0.83, -5]}
            rotationY={0.2}
          />
        </Suspense>
      ) : null}

      {chair?.model.kind === "gltf" ? (
        <Suspense fallback={null}>
          <GltfProp
            src={chair.model.src}
            height={chair.model.height}
            position={[3.15, 0, -6.1]}
            rotationY={-1.95}
          />
        </Suspense>
      ) : null}

      {candles?.model.kind === "gltf" ? (
        <Suspense fallback={null}>
          <GltfProp
            src={candles.model.src}
            height={candles.model.height}
            position={[-3.65, 1.12, -8.05]}
            rotationY={0.1}
          />
        </Suspense>
      ) : null}

      <Pouf position={[2.4, 0, -3.1]} />

      <Suspense fallback={null}>
        <GltfProp
          src="/models/calathea_orbifolia_01.glb"
          height={1.35}
          position={[-4.0, 0, -2.05]}
          rotationY={0.7}
        />
      </Suspense>
      <Suspense fallback={null}>
        <GltfProp
          src="/models/ceramic_pot.glb"
          height={0.62}
          position={[4.05, 0, -8.85]}
          rotationY={-0.4}
        />
      </Suspense>
    </group>
  );
}
