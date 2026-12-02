"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { kits } from "@/config/kits";
import { FRAME_HEIGHT } from "@/config/catalogue";
import { rooms, type RoomId } from "@/config/rooms";
import { findProduct } from "@/config/catalog";
import { Hotspot } from "./Products";
import { Shape } from "./ShapeLibrary";
import { PLINTH_HEIGHT, isShapeName } from "@/config/shapes";

/** Loads a photo without suspending, so a slow image never holds up the room. */
function usePhoto(src: string | undefined) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    let loaded: THREE.Texture | null = null;
    new THREE.TextureLoader().load(src, (tex) => {
      if (!alive) return tex.dispose();
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      loaded = tex;
      setTexture(tex);
    });
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [src]);
  return texture;
}

function Frame({ slug, roomId }: { slug: string; roomId: RoomId }) {
  const product = findProduct(slug)!;
  const image = product.images[0];
  const photo = usePhoto(image?.src);
  if (product.model.kind !== "frame") return null;
  const slot = kits[rooms[roomId].kit].frameSlots[product.model.slot];
  const aspect = image ? image.width / image.height : 1;
  const h = FRAME_HEIGHT;
  const w = Math.min(h * aspect, 1.0);
  const border = 0.05;
  return (
    <group position={slot.position} rotation={[0, slot.rotationY, 0]}>
      {/* dark frame, 0.03 deep, photo plane just in front of it */}
      {/* slot positions sit on the wall surface, so push the frame out by half its depth */}
      <mesh castShadow position={[0, 0, 0.015]}>
        <boxGeometry args={[w + border * 2, h + border * 2, 0.03]} />
        <meshStandardMaterial color="#1a1815" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[w, h]} />
        {/* unlit so the client's photo shows true to the file, not re-lit by the room */}
        <meshBasicMaterial key={photo ? "photo" : "pending"} map={photo} color={photo ? "#e8e6e1" : "#8a8378"} />
      </mesh>
    </group>
  );
}

/** A floor plinth with a library shape on it. */
function Plinth({ slug, roomId }: { slug: string; roomId: RoomId }) {
  const product = findProduct(slug)!;
  if (product.model.kind !== "shape" || !isShapeName(product.model.shape)) return null;
  const room = rooms[roomId];
  const slot = kits[room.kit].displaySlots[product.model.slot];
  return (
    <group position={slot.position} rotation={[0, slot.rotationY, 0]}>
      <mesh castShadow receiveShadow position={[0, PLINTH_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.3, 0.32, PLINTH_HEIGHT, 36]} />
        <meshStandardMaterial color={room.theme.panel} roughness={0.75} />
      </mesh>
      <mesh position={[0, PLINTH_HEIGHT + 0.01, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.02, 36]} />
        <meshStandardMaterial color={room.theme.ink} roughness={0.5} />
      </mesh>
      <group position={[0, PLINTH_HEIGHT + 0.02, 0]}>
        <Shape shape={product.model.shape} colour={product.model.colour} />
      </group>
    </group>
  );
}

/** Renders every data-driven (frame) product of a room, plus its hotspots. */
export function CatalogueFrames({
  roomId,
  showHotspots,
  onOpen,
}: {
  roomId: RoomId;
  showHotspots: boolean;
  onOpen: (slug: string) => void;
}) {
  const products = rooms[roomId].productSlugs
    .map((slug) => findProduct(slug))
    .filter((p) => p?.model.kind === "frame" || p?.model.kind === "shape");
  return (
    <group>
      {products.map((product) => (
        <group key={product!.slug}>
          {product!.model.kind === "shape" ? (
            <Plinth slug={product!.slug} roomId={roomId} />
          ) : (
            <Frame slug={product!.slug} roomId={roomId} />
          )}
          {showHotspots ? <Hotspot product={product!} onOpen={onOpen} /> : null}
        </group>
      ))}
    </group>
  );
}
