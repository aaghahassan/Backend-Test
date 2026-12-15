import * as THREE from "three";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { LABELS, PART_DETAILS } from "./config.js";
import { smoothstep } from "./geometries.js";
import { createPixel10Pro } from "./phone.js";
import { bindMobileOrbitScroll } from "./mobileTouch.js";

gsap.registerPlugin(ScrollTrigger);

/**
 * Mount the full Pixel 10 Pro interactive 3D teardown into a DOM root.
 * @returns {{ destroy: () => void }}
 */
export function mountPixel3D(root, { lenis: externalLenis, minLoaderMs = 2000 } = {}) {
  const canvas = root.querySelector("#scene");
  const loader = root.querySelector("#loader");
  loader?.classList.remove("done");
  const loaderStartedAt = performance.now();
  let loaderHideTimer = null;
  const progressFill = root.querySelector("#progress-fill");
  const inspectEl = root.querySelector("#inspect");
  const inspectKicker = root.querySelector("#inspect-kicker");
  const inspectTitle = root.querySelector("#inspect-title");
  const inspectBody = root.querySelector("#inspect-body");
  const inspectSpecs = root.querySelector("#inspect-specs");
  const inspectClose = root.querySelector("#inspect-close");
  const explodeSlider = root.querySelector("#explode-slider");
  const labelLayer = root.querySelector("#label-layer");

  const state = {
    progress: 0,
    color: "obsidian",
    inspectId: null,
    hovering: null,
    dirty: true,
    lastSlider: -1,
    anyLabelVisible: false,
  };

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.5, 900);
  camera.position.set(95, 18, 230);

  const labelRenderer = new CSS2DRenderer({ element: labelLayer });
  labelRenderer.setSize(window.innerWidth, window.innerHeight);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI - 0.25;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.55;
  controls.target.set(0, 2, 0);
  controls.touches.ONE = THREE.TOUCH.ROTATE;
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
  scene.environmentIntensity = 1.25;

  const key = new THREE.DirectionalLight(0xfff4e8, 2.6);
  key.position.set(80, 120, 90);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 10;
  key.shadow.camera.far = 400;
  key.shadow.camera.left = -120;
  key.shadow.camera.right = 120;
  key.shadow.camera.top = 120;
  key.shadow.camera.bottom = -120;
  key.shadow.bias = -0.0002;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xa8c4ff, 0.75);
  fill.position.set(-120, 40, 40);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffffff, 1.35);
  rim.position.set(20, 30, -140);
  scene.add(rim);

  const ambient = new THREE.AmbientLight(0x6a7380, 0.3);
  scene.add(ambient);

  // Bottom-edge key so USB-C / speaker / SIM read clearly
  const bottomFill = new THREE.DirectionalLight(0xfff0e0, 1.15);
  bottomFill.position.set(0, -160, 40);
  scene.add(bottomFill);
  const bottomRim = new THREE.PointLight(0xa8c4ff, 1.4, 280, 1.6);
  bottomRim.position.set(0, -110, 30);
  scene.add(bottomRim);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(90, 48),
    new THREE.MeshStandardMaterial({
      color: 0x07080b,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0.9,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -92;
  floor.receiveShadow = true;
  scene.add(floor);

  const SCENE_THEMES = {
    dark: {
      clear: 0x07080b,
      fogNear: 280,
      fogFar: 620,
      floor: 0x07080b,
      floorOpacity: 0.9,
      ambient: 0.3,
      key: 2.6,
      exposure: 1.12,
    },
    light: {
      clear: 0xe8eef2,
      fogNear: 320,
      fogFar: 720,
      floor: 0xd8e0e8,
      floorOpacity: 0.85,
      ambient: 0.55,
      key: 2.1,
      exposure: 1.05,
    },
  };

  function applySceneTheme(mode) {
    const t = SCENE_THEMES[mode === "light" ? "light" : "dark"];
    renderer.setClearColor(t.clear, 1);
    if (scene.fog) {
      scene.fog.color.setHex(t.clear);
      scene.fog.near = t.fogNear;
      scene.fog.far = t.fogFar;
    } else {
      scene.fog = new THREE.Fog(t.clear, t.fogNear, t.fogFar);
    }
    floor.material.color.setHex(t.floor);
    floor.material.opacity = t.floorOpacity;
    ambient.intensity = t.ambient;
    key.intensity = t.key;
    renderer.toneMappingExposure = t.exposure;
    root.dataset.sceneTheme = mode === "light" ? "light" : "dark";
  }

  applySceneTheme(
    typeof document !== "undefined" && document.documentElement.dataset.theme === "light"
      ? "light"
      : "dark"
  );

  const phone = createPixel10Pro("obsidian");
  scene.add(phone.root);

  const spinAxis = new THREE.Vector3(0.2, 1, 0.08).normalize();
  const rollAxis = new THREE.Vector3(0, 0, 1);
  const qSpin = new THREE.Quaternion();
  const qBase = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05, 0, 0));
  const qRoll = new THREE.Quaternion();
  const qOut = new THREE.Quaternion();

  const labelObjects = [];
  const isMobile = () => window.innerWidth < 820;
  const worldPos = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const box = new THREE.Box3();
  const scratchBox = new THREE.Box3();
  const boxSize = new THREE.Vector3();
  const boxCenter = new THREE.Vector3();

  for (const meta of LABELS) {
    const el = document.createElement("div");
    el.className = "part-label";
    el.innerHTML = `<div class="card"><div class="dot"></div><strong>${meta.title}</strong><span>${meta.spec}</span></div>`;
    el.style.opacity = "0";
    el.addEventListener("click", (event) => {
      event.stopPropagation();
      enterInspect(meta.id);
    });
    const obj = new CSS2DObject(el);
    obj.userData = meta;
    const part = phone.parts[meta.id];
    if (part) {
      scene.add(obj);
      labelObjects.push({ obj, el, meta, part });
    }
  }

  function explodeCurve(p) {
    if (p < 0.42) return 0;
    if (p > 0.9) return smoothstep(1, 0.9, p);
    return smoothstep(0.42, 0.76, p);
  }

  function smootherstep(t) {
    const x = Math.min(1, Math.max(0, t));
    return x * x * x * (x * (x * 6 - 15) + 10);
  }

  function spinCurve(p) {
    return Math.min(1, Math.max(0, (p - 0.02) / 0.36));
  }

  function spinTurn(p) {
    const t = Math.min(1, Math.max(0, spinCurve(p)));
    if (t < 0.58) return 0.5 * smootherstep(t / 0.58);
    return 0.5 + 0.5 * smootherstep((t - 0.58) / 0.42);
  }

  function desiredDistance(p) {
    const explode = explodeCurve(p);
    const turn = spinTurn(p);
    const base = isMobile() ? 330 : 268;
    const closeUp = Math.sin(turn * Math.PI) * 24;
    return base - closeUp + explode * 150;
  }

  const PORT_IDS = new Set(["usbC", "speakerGrill", "simTray", "bottomMic", "antennaLine"]);
  const labelProj = new THREE.Vector3();
  const camOffset = new THREE.Vector3();
  const visibleLabels = [];
  const CARD_W = 190;
  const CARD_H = 68;

  function clampLabelToView(obj) {
    labelProj.copy(obj.position).project(camera);
    const w = window.innerWidth;
    const h = window.innerHeight;
    let x = (labelProj.x * 0.5 + 0.5) * w;
    let y = (-labelProj.y * 0.5 + 0.5) * h;
    const halfW = CARD_W / 2;
    const halfH = CARD_H / 2;
    x = THREE.MathUtils.clamp(x, 18 + halfW, w - 58 - halfW);
    y = THREE.MathUtils.clamp(y, 76 + halfH, h - 24 - halfH);
    labelProj.x = (x / w) * 2 - 1;
    labelProj.y = -(y / h) * 2 + 1;
    labelProj.unproject(camera);
    obj.position.copy(labelProj);
    return { x, y, h: CARD_H };
  }

  function separateLabels(entries) {
    entries.sort((a, b) => a.y - b.y);
    const h = window.innerHeight;
    for (let i = 1; i < entries.length; i++) {
      const prev = entries[i - 1];
      const cur = entries[i];
      if (Math.abs(cur.x - prev.x) >= 160) continue;
      const gap = (prev.h + cur.h) * 0.5 + 10;
      if (cur.y - prev.y < gap) {
        cur.y = prev.y + gap;
        const maxY = h - 24 - cur.h / 2;
        if (cur.y > maxY) {
          const overflow = cur.y - maxY;
          for (let j = 0; j <= i; j++) entries[j].y -= overflow;
        }
      }
    }
    for (const item of entries) {
      item.y = THREE.MathUtils.clamp(item.y, 76 + item.h / 2, h - 24 - item.h / 2);
      labelProj.copy(item.obj.position).project(camera);
      labelProj.y = -(item.y / h) * 2 + 1;
      labelProj.unproject(camera);
      item.obj.position.copy(labelProj);
    }
  }

  function updateLabels(p) {
    const amount = explodeCurve(p);
    const compact = isMobile();
    visibleLabels.length = 0;

    for (const { obj, el, meta, part } of labelObjects) {
      const show = !state.inspectId && p >= meta.appear && p < meta.hide && amount > 0.2;
      if (el.dataset.show !== (show ? "1" : "0")) {
        el.dataset.show = show ? "1" : "0";
        el.style.opacity = show ? "1" : "0";
        el.style.visibility = show ? "visible" : "hidden";
        el.style.pointerEvents = show ? "auto" : "none";
      }
      if (!show) continue;
      part.getWorldPosition(worldPos);
      const side = meta.side === "left" ? -1 : 1;
      obj.position.set(
        worldPos.x + side * (compact ? 20 : 34),
        worldPos.y + (meta.nudgeY || 0),
        worldPos.z
      );
      const placed = clampLabelToView(obj);
      visibleLabels.push({ obj, el, x: placed.x, y: placed.y, h: placed.h });
    }

    state.anyLabelVisible = visibleLabels.length > 0;
    if (visibleLabels.length > 1) separateLabels(visibleLabels);
  }

  function fitDistance() {
    camOffset.copy(camera.position).sub(controls.target);
    const current = camOffset.length();
    const next = THREE.MathUtils.lerp(current, desiredDistance(state.progress), 0.06);
    camOffset.setLength(next);
    camera.position.copy(controls.target).add(camOffset);
  }

  function applySpin(p) {
    const turn = spinTurn(p);
    const angle = turn * Math.PI * 2;
    const lift = Math.sin(turn * Math.PI) * 7;
    const roll = Math.sin(turn * Math.PI * 2) * 0.11;

    qSpin.setFromAxisAngle(spinAxis, angle);
    qRoll.setFromAxisAngle(rollAxis, roll);
    qOut.copy(qBase).multiply(qRoll).multiply(qSpin);
    phone.root.quaternion.copy(qOut);
    phone.root.position.y = lift;
  }

  function updateScene(p) {
    const explode = explodeCurve(p);
    phone.setExplode(explode);
    if (!state.inspectId) {
      applySpin(p);
      phone.root.position.y -= explode * 8;
    }
    const pull = 0.7 - explode * 0.16;
    phone.root.scale.setScalar(isMobile() ? pull * 0.78 : pull);
    if (!state.inspectId) fitDistance();
    if (progressFill) progressFill.style.width = `${p * 100}%`;
    const sliderVal = Math.round(p * 100);
    if (explodeSlider && document.activeElement !== explodeSlider && sliderVal !== state.lastSlider) {
      state.lastSlider = sliderVal;
      explodeSlider.value = String(sliderVal);
    }
    if (p > 0.02) controls.autoRotate = false;
  }

  function setHighlight(partId, on) {
    const obj = phone.parts[partId];
    if (!obj) return;
    obj.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = [].concat(child.material);
      for (const m of mats) {
        if (!m.emissive) continue;
        if (on) {
          if (m.userData._emInt == null) {
            m.userData._emInt = m.emissiveIntensity;
            m.userData._emColor = m.emissive.getHex();
          }
          m.emissive.lerp(new THREE.Color(0x7aa8ff), 0.45);
          m.emissiveIntensity = Math.max(m.emissiveIntensity, 0.45);
        } else if (m.userData._emInt != null) {
          m.emissive.setHex(m.userData._emColor);
          m.emissiveIntensity = m.userData._emInt;
        }
      }
    });
  }

  function enterInspect(partId) {
    const part = phone.parts[partId];
    const info = PART_DETAILS[partId];
    if (!part || !info) return;

    if (state.inspectId && state.inspectId !== partId) setHighlight(state.inspectId, false);
    state.inspectId = partId;
    setHighlight(partId, true);
    controls.autoRotate = false;
    inspectEl.hidden = false;
    inspectKicker.textContent = info.kicker;
    inspectTitle.textContent = info.title;
    inspectBody.textContent = info.body;
    inspectSpecs.innerHTML = info.specs.map((s) => `<li>${s}</li>`).join("");

    part.updateWorldMatrix(true, true);
    box.makeEmpty();
    part.traverse((child) => {
      if (!child.isMesh || child.userData.helper || !child.geometry) return;
      if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
      scratchBox.copy(child.geometry.boundingBox).applyMatrix4(child.matrixWorld);
      box.union(scratchBox);
    });
    if (box.isEmpty()) box.setFromObject(part);
    box.getCenter(boxCenter);
    box.getSize(boxSize);
    const isPort = PORT_IDS.has(partId);
    const radius = isPort
      ? Math.max(boxSize.length() * 1.35, 12)
      : Math.max(boxSize.length() * 0.7, 18);
    const side = camera.position.z >= 0 ? 0.42 : -0.42;
    const dir = isPort
      ? new THREE.Vector3(0, -0.84, side).normalize()
      : camera.position.clone().sub(controls.target).normalize();
    const dest = boxCenter.clone().add(dir.multiplyScalar(isPort ? radius * 1.55 : radius * 2.15));

    gsap.to(controls.target, {
      x: boxCenter.x,
      y: boxCenter.y,
      z: boxCenter.z,
      duration: 0.85,
      ease: "power3.inOut",
    });
    gsap.to(camera.position, {
      x: dest.x,
      y: dest.y,
      z: dest.z,
      duration: 0.85,
      ease: "power3.inOut",
    });
  }

  function exitInspect() {
    if (!state.inspectId) return;
    setHighlight(state.inspectId, false);
    state.inspectId = null;
    inspectEl.hidden = true;
    applySpin(state.progress);

    const destLen = desiredDistance(state.progress);
    const dir = camera.position.clone().sub(controls.target).normalize();
    const dest = dir.multiplyScalar(destLen);
    gsap.to(controls.target, { x: 0, y: 2, z: 0, duration: 0.8, ease: "power3.inOut" });
    gsap.to(camera.position, {
      x: dest.x,
      y: dest.y + 2,
      z: dest.z,
      duration: 0.8,
      ease: "power3.inOut",
    });
  }

  function pickPart(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(phone.root, true);
    if (!hits.length) return null;

    const firstDist = hits[0].distance;
    for (const hit of hits) {
      if (hit.distance - firstDist > 4) break;
      const id = hit.object.userData.partId;
      if (id && PORT_IDS.has(id) && PART_DETAILS[id]) return id;
    }
    for (const hit of hits) {
      const id = hit.object.userData.partId;
      if (id && PART_DETAILS[id]) return id;
    }
    return null;
  }

  let drag = null;
  let pendingPointer = null;
  let lastPickAt = 0;
  canvas.style.cursor = "grab";

  const onPointerDown = (event) => {
    controls.autoRotate = false;
    canvas.style.cursor = "grabbing";
    drag = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event) => {
    canvas.style.cursor = state.hovering ? "pointer" : "grab";
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const wasClick = dx * dx + dy * dy < 16;
    drag = null;
    if (!wasClick) return;
    if (event.target.closest(".topbar, .inspect, .copy, .swatch, .explode-slider, header")) return;
    const id = pickPart(event.clientX, event.clientY);
    if (id) enterInspect(id);
    else if (state.inspectId) exitInspect();
  };

  const onPointerMove = (event) => {
    if (drag) return;
    pendingPointer = event;
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape") exitInspect();
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointermove", onPointerMove);
  inspectClose.addEventListener("click", exitInspect);
  window.addEventListener("keydown", onKeyDown);

  const onSliderInput = () => {
    const t = Number(explodeSlider.value) / 100;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (lenis) lenis.scrollTo(Math.max(0, t * max), { immediate: true });
    else window.scrollTo(0, Math.max(0, t * max));
  };
  explodeSlider.addEventListener("input", onSliderInput);

  let ownsLenis = false;
  let lenis = externalLenis || null;
  let removeTicker = null;
  if (!lenis) {
    ownsLenis = true;
    lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(500, 33);
    removeTicker = () => gsap.ticker.remove(onTick);
  }

  const unbindMobileTouch = bindMobileOrbitScroll(canvas, controls, {
    getLenis: () => lenis,
  });

  const scrollTrigger = ScrollTrigger.create({
    trigger: root.querySelector("#scroll-root"),
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      state.progress = self.progress;
      state.dirty = true;
    },
  });

  root.querySelectorAll(".swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.querySelectorAll(".swatch").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      phone.setColorway(btn.dataset.color);
    });
  });

  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    labelRenderer.setSize(w, h);
    updateScene(state.progress);
  };
  window.addEventListener("resize", onResize);

  let raf = 0;
  let running = true;
  function tick(now) {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    controls.update();
    if (state.dirty) {
      updateScene(state.progress);
      state.dirty = false;
    } else if (!state.inspectId) {
      fitDistance();
    }

    updateLabels(state.progress);

    if (pendingPointer && now - lastPickAt > 48) {
      lastPickAt = now;
      const event = pendingPointer;
      pendingPointer = null;
      const id = pickPart(event.clientX, event.clientY);
      if (id !== state.hovering) {
        if (state.hovering && state.hovering !== state.inspectId) setHighlight(state.hovering, false);
        if (id && id !== state.inspectId) setHighlight(id, true);
        state.hovering = id;
        canvas.style.cursor = id ? "pointer" : "grab";
      }
    }

    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
  }

  updateScene(0);
  tick(performance.now());

  let resolveReady = null;
  const ready = new Promise((resolve) => {
    resolveReady = resolve;
  });
  const revealExperience = () => {
    if (!running) return;
    loader?.classList.add("done");
    resolveReady?.();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  // Keep the "Building Pixel 10 Pro" screen up for at least minLoaderMs
  // (on route enter and hard refresh of /3d only).
  requestAnimationFrame(() => {
    const elapsed = performance.now() - loaderStartedAt;
    const wait = Math.max(0, minLoaderMs - elapsed);
    loaderHideTimer = window.setTimeout(revealExperience, wait);
  });

    // --- Deep-link / AI support: scroll to the opened-up state, then inspect one part ---
  let focusTimer = null;
  function focusPart(partId, progress) {
    if (!phone.parts[partId] || !PART_DETAILS[partId]) return false;
    const label = LABELS.find((l) => l.id === partId);
    const p = progress ?? (label ? Math.min(0.8, label.appear + 0.2) : 0.78);
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const y = Math.min(1, Math.max(0, p)) * max;
    window.clearTimeout(focusTimer);
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
    focusTimer = window.setTimeout(() => {
      if (running) enterInspect(partId);
    }, 1300);
    return true;
  }

  function destroy() {
    window.clearTimeout(focusTimer);
    running = false;
    cancelAnimationFrame(raf);
    if (loaderHideTimer) window.clearTimeout(loaderHideTimer);
    scrollTrigger.kill();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("keydown", onKeyDown);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    explodeSlider.removeEventListener("input", onSliderInput);
    inspectClose.removeEventListener("click", exitInspect);
    unbindMobileTouch?.();
    removeTicker?.();
    if (ownsLenis && lenis) lenis.destroy();
    controls.dispose();
    pmrem.dispose();
    renderer.dispose();
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose?.();
      if (obj.material) {
        const mats = [].concat(obj.material);
        mats.forEach((m) => {
          m.map?.dispose?.();
          m.emissiveMap?.dispose?.();
          m.dispose?.();
        });
      }
    });
  }

  return { destroy, setTheme: applySceneTheme, focusPart, ready };
}
