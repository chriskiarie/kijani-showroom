"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { roomForKit } from "@/config/rooms";

const brass = roomForKit("boutique").theme.accent;
import { smoothstep } from "@/lib/format";

/**
 * Glass pivot door. Hinged at the left edge of the opening and driven by
 * `open` (0 closed … 1 fully open), which the player rig eases in and out
 * as the visitor walks up to the door.
 */
export function GlassDoor({ open }: { open: React.RefObject<number> }) {
  const pivot = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!pivot.current) return;
    const eased = smoothstep(0, 1, open.current ?? 0);
    pivot.current.rotation.y = eased * 1.95;
  });

  return (
    <group position={[-1.28, 0, 0.06]}>
      {/* Static frame + threshold live outside the pivot group. The group sits
          on the hinge, so shift the frame back to the centre of the opening. */}
      <group position={[1.28, 0, 0]}>
        <DoorFrame />
      </group>
      <group ref={pivot}>
        <group position={[0, 1.3, 0]}>
          {/* leaf: local x runs 0 → 2.56 from the hinge */}
          <mesh position={[1.28, 0, 0]} castShadow>
            <boxGeometry args={[2.42, 2.48, 0.018]} />
            <meshPhysicalMaterial
              color="#b7cfc6"
              roughness={0.08}
              metalness={0}
              transparent
              opacity={0.24}
              envMapIntensity={1.6}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* dark bronze frame */}
          {[
            { x: 0.04, y: 0, w: 0.08, h: 2.56 },
            { x: 2.52, y: 0, w: 0.08, h: 2.56 },
            { x: 1.28, y: 1.26, w: 2.56, h: 0.08 },
            { x: 1.28, y: -1.26, w: 2.56, h: 0.08 },
          ].map((part) => (
            <mesh key={`${part.x}-${part.y}`} position={[part.x, part.y, 0]} castShadow>
              <boxGeometry args={[part.w, part.h, 0.06]} />
              <meshStandardMaterial color="#2b2823" roughness={0.42} metalness={0.45} />
            </mesh>
          ))}

          {/* brass pull */}
          <group position={[2.33, 0, 0.075]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.018, 0.018, 0.46, 12]} />
              <meshStandardMaterial color={brass} roughness={0.28} metalness={0.9} />
            </mesh>
            <mesh position={[0, 0.2, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 0.09, 10]} />
              <meshStandardMaterial color={brass} roughness={0.28} metalness={0.9} />
            </mesh>
            <mesh position={[0, -0.2, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 0.09, 10]} />
              <meshStandardMaterial color={brass} roughness={0.28} metalness={0.9} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

function DoorFrame() {
  return (
    <group>
      {/* jamb faces */}
      {[-1.34, 1.34].map((x) => (
        <mesh key={x} position={[x, 1.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.12, 2.7, 0.34]} />
          <meshStandardMaterial color="#2b2823" roughness={0.5} metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2.66, 0]} castShadow>
        <boxGeometry args={[2.8, 0.12, 0.34]} />
        <meshStandardMaterial color="#2b2823" roughness={0.5} metalness={0.35} />
      </mesh>
      {/* brass threshold */}
      <mesh position={[0, 0.012, 0.05]} receiveShadow>
        <boxGeometry args={[2.7, 0.024, 0.42]} />
        <meshStandardMaterial color={brass} roughness={0.32} metalness={0.85} />
      </mesh>
    </group>
  );
}
