import { RoundedBox } from "@react-three/drei";
import { useTexture } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

/**
 * Recognizable Google Pixel Pro silhouette:
 * flat matte body + signature horizontal camera bar + triple lenses.
 */
export default function PixelPhone({ item, scale = 1 }) {
  const texture = useTexture(item.img);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const body = useMemo(() => new THREE.Color(item.color[0]), [item.color]);
  const bar = useMemo(
    () => new THREE.Color(item.color[1] || item.color[0]),
    [item.color]
  );
  const dark = useMemo(() => new THREE.Color("#0c0c0e"), []);

  return (
    <group scale={scale} dispose={null}>
      {/* Main chassis */}
      <RoundedBox
        args={[0.78, 1.62, 0.095]}
        radius={0.07}
        smoothness={6}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={body}
          metalness={0.42}
          roughness={0.48}
        />
      </RoundedBox>

      {/* Inner plate for edge depth */}
      <RoundedBox args={[0.74, 1.58, 0.098]} radius={0.06} smoothness={5}>
        <meshStandardMaterial color={body} metalness={0.55} roughness={0.38} />
      </RoundedBox>

      {/* Display */}
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[0.68, 1.46]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.22}
          metalness={0.05}
        />
      </mesh>

      {/* Front punch-hole */}
      <mesh position={[0, 0.67, 0.052]}>
        <circleGeometry args={[0.018, 32]} />
        <meshStandardMaterial color={dark} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* ===== Pixel camera bar ===== */}
      <RoundedBox
        args={[0.7, 0.26, 0.085]}
        radius={0.05}
        smoothness={5}
        position={[0, 0.56, -0.07]}
        castShadow
      >
        <meshStandardMaterial color={bar} metalness={0.5} roughness={0.32} />
      </RoundedBox>

      {/* Bar gloss strip */}
      <mesh position={[0, 0.56, -0.112]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.62, 0.18]} />
        <meshStandardMaterial
          color={bar}
          metalness={0.75}
          roughness={0.18}
        />
      </mesh>

      {/* Triple cameras */}
      {[
        [-0.18, 0.56],
        [0.0, 0.56],
        [0.18, 0.56],
      ].map(([x, y], i) => (
        <group key={i} position={[x, y, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.058, 0.058, 0.045, 40]} />
            <meshStandardMaterial color="#141416" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.024, 0]}>
            <circleGeometry args={[0.04, 40]} />
            <meshStandardMaterial
              color="#071018"
              metalness={1}
              roughness={0.05}
              emissive="#1a3a55"
              emissiveIntensity={0.5}
            />
          </mesh>
          <mesh position={[0, 0.025, 0]}>
            <ringGeometry args={[0.028, 0.038, 40]} />
            <meshStandardMaterial color="#2a2a2e" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Flash / sensors */}
      <mesh position={[0.3, 0.56, -0.115]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.018, 24]} />
        <meshStandardMaterial
          color="#f2e6c9"
          emissive="#f2e6c9"
          emissiveIntensity={0.35}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[-0.3, 0.56, -0.115]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.012, 20]} />
        <meshStandardMaterial color="#222" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Side buttons */}
      <RoundedBox args={[0.02, 0.14, 0.04]} radius={0.006} position={[0.4, 0.22, 0]}>
        <meshStandardMaterial color={body} metalness={0.45} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.02, 0.08, 0.04]} radius={0.006} position={[0.4, 0.04, 0]}>
        <meshStandardMaterial color={body} metalness={0.45} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.02, 0.06, 0.035]} radius={0.005} position={[-0.4, 0.18, 0]}>
        <meshStandardMaterial color={body} metalness={0.45} roughness={0.4} />
      </RoundedBox>

      {/* USB-C hint */}
      <mesh position={[0, -0.8, 0]}>
        <boxGeometry args={[0.12, 0.02, 0.03]} />
        <meshStandardMaterial color="#111" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}
