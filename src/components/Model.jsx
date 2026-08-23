import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  OrbitControls,
  PerspectiveCamera,
} from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { models, sizes } from "../constants";
import PixelPhone from "./PixelPhone";
import Loader from "./Loader";

const Model = () => {
  const [size, setSize] = useState("small");
  const [model, setModel] = useState(models[0]);
  const [inView, setInView] = useState(false);
  const groupRef = useRef(null);
  const sectionRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const booted = useRef(false);

  useEffect(() => {
    const el = canvasWrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.12, rootMargin: "10% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(() => {
    gsap.from(".model-copy > *", {
      y: 40,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 70%",
      },
    });
  }, []);

  useEffect(() => {
    if (!groupRef.current) return;
    if (!booted.current) {
      booted.current = true;
      return;
    }
    gsap.to(groupRef.current.scale, {
      x: size === "large" ? 1.14 : 1,
      y: size === "large" ? 1.14 : 1,
      z: size === "large" ? 1.14 : 1,
      duration: 0.75,
      ease: "power2.inOut",
    });
    gsap.to(groupRef.current.rotation, {
      y: groupRef.current.rotation.y + Math.PI * 0.45,
      duration: 0.75,
      ease: "power2.inOut",
    });
  }, [size]);

  return (
    <section id="explore" ref={sectionRef} className="relative atmosphere common-padding">
      <div className="screen-max-width">
        <div className="model-copy mb-10 md:mb-14 max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-steel mb-4">Explore</p>
          <h2 className="display text-4xl md:text-6xl font-semibold text-ink">
            Take a closer look.
          </h2>
          <p className="mt-5 text-slate text-base md:text-lg leading-relaxed">
            Drag to rotate the Pixel camera bar. Choose a finish and size — the object responds in
            real time.
          </p>
        </div>

        <div
          ref={canvasWrapRef}
          className="w-full h-[62vh] md:h-[78vh] overflow-hidden relative rounded-[1.5rem] md:rounded-[2rem] bg-[#dfe7ed] border border-ink/5"
        >
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            frameloop={inView ? "always" : "never"}
            style={{ touchAction: "none" }}
          >
            <color attach="background" args={["#dfe7ed"]} />
            <PerspectiveCamera makeDefault position={[0, 0.05, 3.15]} fov={40} />
            <ambientLight intensity={1.05} />
            <directionalLight position={[4, 5, 3]} intensity={1.6} />
            <directionalLight position={[-3, 2, 2]} intensity={0.55} color="#29648e" />
            <directionalLight position={[0, -2, -3]} intensity={0.35} />
            <OrbitControls
              makeDefault
              enableZoom={false}
              enablePan={false}
              rotateSpeed={0.5}
              minPolarAngle={Math.PI / 3.2}
              maxPolarAngle={Math.PI / 1.65}
              target={[0, 0, 0]}
            />
            <Suspense fallback={<Loader />}>
              <group
                ref={groupRef}
                position={[0, -0.08, 0]}
                rotation={[0.18, Math.PI + 0.45, 0.04]}
              >
                <PixelPhone key={model.id} item={model} scale={1.08} />
              </group>
              <ContactShadows
                position={[0, -1.05, 0]}
                opacity={0.35}
                scale={10}
                blur={2.8}
                far={2.5}
                color="#0f1a22"
              />
              <Environment preset="city" environmentIntensity={0.35} />
            </Suspense>
          </Canvas>
        </div>

        <div className="mx-auto w-full mt-8">
          <p className="text-sm font-medium text-center text-ink mb-5">{model.title}</p>
          <div className="flex-center flex-wrap gap-3">
            <ul className="color-container">
              {models.map((item) => (
                <li
                  key={item.id}
                  className={`w-6 h-6 rounded-full mx-1.5 cursor-pointer border transition-transform hover:scale-110 ${
                    model.id === item.id ? "border-steel ring-2 ring-steel/30" : "border-ink/20"
                  }`}
                  style={{ backgroundColor: item.color[0] }}
                  onClick={() => setModel(item)}
                  aria-label={item.title}
                />
              ))}
            </ul>
            <div className="size-btn-container">
              {sizes.map(({ label, value }) => (
                <button
                  key={label}
                  type="button"
                  className="size-btn"
                  style={{
                    backgroundColor: size === value ? "#29648e" : "transparent",
                    color: size === value ? "#f4f6f8" : "#0f1a22",
                  }}
                  onClick={() => setSize(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-slate text-xs text-center mt-4">
            Drag to rotate · Camera bar · 6.3″ / 6.8″
          </p>
        </div>
      </div>
    </section>
  );
};

export default Model;
