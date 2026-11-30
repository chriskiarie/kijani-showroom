"use client";

import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { roomForKit } from "@/config/rooms";

const { wall: wallColor, ink, accent: brass } = roomForKit("boutique").theme;

export function Interior() {
  const maps = useTexture({
    map: "/textures/herringbone-diffuse.webp",
    normalMap: "/textures/herringbone-normal.webp",
    roughnessMap: "/textures/herringbone-arm.webp",
  });

  const floorMaps = useMemo(() => {
    const { map, normalMap, roughnessMap } = maps;
    for (const texture of [map, normalMap, roughnessMap]) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(3.4, 3.4);
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    }
    map.colorSpace = THREE.SRGBColorSpace;
    normalMap.colorSpace = THREE.NoColorSpace;
    roughnessMap.colorSpace = THREE.NoColorSpace;
    return maps;
  }, [maps]);

  return (
    <group>
      {/* floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.002, -4.8]}
        receiveShadow
      >
        <planeGeometry args={[9.2, 9.8]} />
        <meshStandardMaterial
          map={floorMaps.map}
          normalMap={floorMaps.normalMap}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          roughnessMap={floorMaps.roughnessMap}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.4, -4.8]}>
        <planeGeometry args={[9.2, 9.8]} />
        <meshStandardMaterial color="#f1e9dc" roughness={0.95} />
      </mesh>

      {/* walls */}
      <mesh position={[0, 1.7, -9.72]} receiveShadow>
        <boxGeometry args={[9.4, 3.4, 0.24]} />
        <meshStandardMaterial color={wallColor} roughness={0.95} />
      </mesh>
      {[-4.58, 4.58].map((x) => (
        <mesh key={x} position={[x, 1.7, -4.8]} receiveShadow>
          <boxGeometry args={[0.24, 3.4, 9.8]} />
          <meshStandardMaterial color={wallColor} roughness={0.95} />
        </mesh>
      ))}
      {/* front wall reveals, either side of the door opening */}
      {[-3.0, 3.0].map((x) => (
        <mesh key={x} position={[x, 1.7, 0]} receiveShadow>
          <boxGeometry args={[3.2, 3.4, 0.24]} />
          <meshStandardMaterial color={wallColor} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 3.1, 0]} receiveShadow>
        <boxGeometry args={[2.8, 0.6, 0.24]} />
        <meshStandardMaterial color={wallColor} roughness={0.95} />
      </mesh>

      {/* skirting */}
      {[
        { p: [0, 0.07, -9.58] as const, s: [9.1, 0.14, 0.04] as const },
        { p: [-4.44, 0.07, -4.8] as const, s: [0.04, 0.14, 9.5] as const },
        { p: [4.44, 0.07, -4.8] as const, s: [0.04, 0.14, 9.5] as const },
      ].map(({ p, s }, index) => (
        <mesh key={index} position={[p[0], p[1], p[2]]}>
          <boxGeometry args={[s[0], s[1], s[2]]} />
          <meshStandardMaterial color={ink} roughness={0.6} />
        </mesh>
      ))}

      {/* entry mat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -0.72]}>
        <planeGeometry args={[2.3, 1.15]} />
        <meshStandardMaterial color="#4b4a40" roughness={1} />
      </mesh>

      {/* pendant lamps */}
      {[
        [-1.55, -3.1],
        [1.55, -6.35],
      ].map(([x, z], index) => (
        <group key={index} position={[x, 0, z]}>
          <mesh position={[0, 3.05, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.65, 6]} />
            <meshStandardMaterial color={ink} roughness={0.6} />
          </mesh>
          <mesh position={[0, 2.66, 0]} castShadow>
            <coneGeometry args={[0.24, 0.28, 24, 1, true]} />
            <meshStandardMaterial
              color="#e6d7bf"
              roughness={0.55}
              side={THREE.DoubleSide}
              emissive="#f4c48b"
              emissiveIntensity={0.35}
            />
          </mesh>
          <mesh position={[0, 2.55, 0]}>
            <sphereGeometry args={[0.07, 12, 10]} />
            <meshStandardMaterial
              color="#ffe6c2"
              emissive="#ffd5a2"
              emissiveIntensity={3}
              toneMapped={false}
            />
          </mesh>
          <pointLight
            position={[0, 2.45, 0]}
            intensity={5.5}
            distance={5.5}
            decay={2}
            color="#ffd2a1"
          />
        </group>
      ))}

      {/* display plinth for the vase */}
      <group position={[-3.5, 0, -5]}>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.33, 0.36, 0.8, 28]} />
          <meshStandardMaterial color="#d9cbb7" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.815, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.03, 28]} />
          <meshStandardMaterial color={brass} roughness={0.35} metalness={0.8} />
        </mesh>
      </group>

      {/* console behind the candles */}
      <group position={[-3.65, 0, -8.05]}>
        <mesh position={[0, 1.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.09, 0.52]} />
          <meshStandardMaterial color="#4a4035" roughness={0.42} />
        </mesh>
        {[
          [-0.72, 0.26],
          [0.72, 0.26],
          [-0.72, -0.2],
          [0.72, -0.2],
        ].map(([x, z], index) => (
          <mesh key={index} position={[x, 0.53, z]} castShadow>
            <boxGeometry args={[0.05, 1.03, 0.05]} />
            <meshStandardMaterial color={ink} roughness={0.5} metalness={0.2} />
          </mesh>
        ))}
      </group>

      {/* low bench with folded textiles on the left wall */}
      <group position={[-4.18, 0, -6.7]}>
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.07, 1.95]} />
          <meshStandardMaterial color="#5b4a38" roughness={0.5} />
        </mesh>
        {[-0.8, 0.8].map((z) => (
          <mesh key={z} position={[0, 0.2, z]} castShadow>
            <boxGeometry args={[0.42, 0.4, 0.05]} />
            <meshStandardMaterial color={ink} roughness={0.55} />
          </mesh>
        ))}
        {[
          { y: 0.47, color: "#ded1bc", h: 0.06 },
          { y: 0.53, color: "#7d8166", h: 0.05 },
          { y: 0.58, color: "#b4694f", h: 0.05 },
        ].map((stack, index) => (
          <mesh
            key={index}
            position={[0, stack.y, 0.3 - index * 0.06]}
            rotation={[0, 0.05 * index, 0]}
            castShadow
          >
            <boxGeometry args={[0.42, stack.h, 0.72]} />
            <meshStandardMaterial color={stack.color} roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* rug beneath the pouf / chair */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.65, 0.01, -3.9]} receiveShadow>
        <planeGeometry args={[3.9, 2.9]} />
        <meshStandardMaterial color="#b9ab94" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.65, 0.012, -3.9]}>
        <planeGeometry args={[3.5, 2.5]} />
        <meshStandardMaterial color="#d6c9b4" roughness={1} />
      </mesh>

      {/* shelving on the right wall */}
      <group position={[4.26, 0, -5.6]}>
        {[1.08, 1.78, 2.48].map((y) => (
          <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.36, 0.05, 2.75]} />
            <meshStandardMaterial color="#4b4237" roughness={0.5} />
          </mesh>
        ))}
        {[-1.28, 1.28].map((z) => (
          <mesh key={z} position={[0, 1.24, z]} castShadow>
            <boxGeometry args={[0.36, 2.5, 0.05]} />
            <meshStandardMaterial color={ink} roughness={0.55} />
          </mesh>
        ))}
        {/* simple wares */}
        {[
          [1.16, -0.9, 0.11, "#cbbba3"],
          [1.16, -0.4, 0.09, "#a8a08d"],
          [1.86, 0.15, 0.12, "#d9cbb6"],
          [1.86, 0.72, 0.08, "#7d8166"],
          [2.56, -0.7, 0.1, "#b4694f"],
          [2.56, 0.55, 0.13, "#e0d5c3"],
        ].map(([y, z, r, color], index) => (
          <group key={index} position={[0.02, y as number, z as number]}>
            <mesh castShadow>
              <cylinderGeometry args={[r as number, (r as number) * 0.82, (r as number) * 2.4, 20]} />
              <meshStandardMaterial color={color as string} roughness={0.65} />
            </mesh>
          </group>
        ))}
      </group>

      {/* woven hanging + framed works on the back wall */}
      <group position={[-2.75, 1.95, -9.57]}>
        <mesh>
          <boxGeometry args={[1.5, 2.0, 0.04]} />
          <meshStandardMaterial color="#d8c9b2" roughness={1} />
        </mesh>
        {Array.from({ length: 11 }, (_, index) => (
          <mesh key={index} position={[-0.64 + index * 0.128, 0, 0.03]}>
            <boxGeometry args={[0.035, 1.86, 0.012]} />
            <meshStandardMaterial
              color={index % 3 === 0 ? "#8f4433" : index % 2 === 0 ? "#7a7d61" : "#efe4d2"}
              roughness={1}
            />
          </mesh>
        ))}
        <mesh position={[0, 1.08, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 1.6, 8]} />
          <meshStandardMaterial color={brass} roughness={0.35} metalness={0.8} />
        </mesh>
      </group>

      {[
        { x: 0.9, w: 0.95, h: 1.2, color: "#8b8c6d" },
        { x: 2.35, w: 0.72, h: 0.9, color: "#a9644c" },
      ].map((art) => (
        <group key={art.x} position={[art.x, 1.95, -9.56]}>
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[art.w + 0.1, art.h + 0.1, 0.05]} />
            <meshStandardMaterial color="#3a352e" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[art.w, art.h]} />
            <meshStandardMaterial color={art.color} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* ceiling light strips */}
      {[
        [-2.4, -3.0],
        [2.4, -6.4],
      ].map(([x, z], index) => (
        <mesh key={index} position={[x, 3.38, z]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.14, 1.8]} />
          <meshBasicMaterial color="#ffe9cd" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
