import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  PerspectiveCamera,
} from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import PhoneModel from "../components/PhoneModel";
import { models } from "../constants";
import { lerp, scrollState } from "./scrollState";
import { getChapterPose } from "./choreography";

function Atmosphere({ colorRef }) {
  const mesh = useRef();

  useFrame(() => {
    if (mesh.current && colorRef.current) {
      mesh.current.material.color.lerp(colorRef.current, 0.08);
    }
  });

  return (
    <mesh ref={mesh} position={[0, 0, -8]} scale={[30, 18, 1]}>
      <planeGeometry />
      <meshBasicMaterial color="#e8eef3" depthWrite={false} />
    </mesh>
  );
}

function StagePhone({ item, bgColor }) {
  const group = useRef();
  const keyLight = useRef();
  const rimLight = useRef();
  const ambient = useRef();
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const p = scrollState.smooth;
    const pose = getChapterPose(p, state.clock.elapsedTime, scrollState.width);
    if (!group.current) return;

    const k = 1 - Math.exp(-8 * delta);

    group.current.position.x = lerp(group.current.position.x, pose.position[0], k);
    group.current.position.y = lerp(group.current.position.y, pose.position[1], k);
    group.current.position.z = lerp(group.current.position.z, pose.position[2], k);

    // Tensor chapter needs snappy rotation follow; others smoother
    const rk = pose.chapter === 3 ? 1 - Math.exp(-14 * delta) : k;
    group.current.rotation.x = lerp(group.current.rotation.x, pose.rotation[0], rk);
    group.current.rotation.y = lerp(group.current.rotation.y, pose.rotation[1], rk);
    group.current.rotation.z = lerp(group.current.rotation.z, pose.rotation[2], rk);

    const s = lerp(group.current.scale.x || 1, pose.scale, k);
    group.current.scale.setScalar(s);

    // Camera
    const cam = state.camera;
    const ck = pose.chapter === 3 ? 1 - Math.exp(-10 * delta) : 1 - Math.exp(-6 * delta);
    cam.position.x = lerp(cam.position.x, pose.cam[0], ck);
    cam.position.y = lerp(cam.position.y, pose.cam[1], ck);
    cam.position.z = lerp(cam.position.z, pose.cam[2], ck);
    look.set(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2]);
    cam.lookAt(look);

    // Lights
    if (keyLight.current) {
      keyLight.current.intensity = lerp(keyLight.current.intensity, pose.keyIntensity, k);
    }
    if (rimLight.current) {
      rimLight.current.intensity = lerp(rimLight.current.intensity, pose.rimIntensity, k);
    }
    if (ambient.current) {
      ambient.current.intensity = lerp(ambient.current.intensity, pose.ambient, k);
    }

    bgColor.current.set(pose.bg);
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.85} />
      <directionalLight
        ref={keyLight}
        position={[4.5, 5.5, 3]}
        intensity={1.6}
        castShadow
      />
      <directionalLight
        ref={rimLight}
        position={[-4, 2.5, -2]}
        intensity={0.55}
        color="#7eb0d0"
      />
      <directionalLight position={[0, -3, 2]} intensity={0.25} color="#ffffff" />

      <group ref={group} position={[0.45, -0.05, 0]} rotation={[0.12, 0.35, 0.02]}>
        <PhoneModel item={item} scale={[15, 15, 15]} />
      </group>

      <ContactShadows
        position={[0, -1.25, 0]}
        opacity={0.38}
        scale={14}
        blur={2.6}
        far={4}
        color="#0f1a22"
      />
    </>
  );
}

function Scene({ item, bgColor }) {
  return (
    <>
      <color attach="background" args={["#e8eef3"]} />
      <Atmosphere colorRef={bgColor} />
      <Suspense fallback={null}>
        <StagePhone item={item} bgColor={bgColor} />
        <Environment preset="city" environmentIntensity={0.4} />
      </Suspense>
    </>
  );
}

export default function Universe() {
  const [item, setItem] = useState(models[0]);
  const bgColor = useRef(new THREE.Color("#e8eef3"));

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const p = scrollState.smooth;
      let idx = 0;
      if (p >= 0.72 && p < 0.88) {
        const local = (p - 0.72) / 0.16;
        idx = Math.min(3, Math.floor(local * 4));
      }
      setItem((prev) => (prev.id === models[idx].id ? prev : models[idx]));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="absolute inset-0 z-0">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          alpha: false,
        }}
      >
        <PerspectiveCamera makeDefault position={[0, 0.05, 4.4]} fov={38} />
        <Scene item={item} bgColor={bgColor} />
      </Canvas>
    </div>
  );
}
