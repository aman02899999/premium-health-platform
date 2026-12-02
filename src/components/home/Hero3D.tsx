"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Hero WebGL scene: a navy/red hex dumbbell (the logo colours) with orbiting rings and
// dust. Pointer tilts the scene, scroll spins the dumbbell. Rendering pauses
// when off-screen or the tab is hidden; reduced-motion renders one still frame.

function buildDumbbell(red: THREE.Material, navy: THREE.Material, chrome: THREE.Material) {
  const group = new THREE.Group();

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.3, 32), chrome);
  handle.rotation.z = Math.PI / 2;
  group.add(handle);

  // Knurled grip: thin rings along the centre of the handle.
  for (let i = -6; i <= 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 6, 24), red);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = i * 0.07;
    group.add(ring);
  }

  for (const side of [-1, 1]) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 32), red);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = side * 0.72;
    group.add(collar);

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.62, 12), navy);
    head.rotation.z = Math.PI / 2;
    head.position.x = side * 1.1;
    group.add(head);

    for (const offset of [-0.31, 0.31]) {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.06, 6), red);
      rim.rotation.z = Math.PI / 2;
      rim.position.x = side * 1.1 + offset;
      group.add(rim);
    }

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), chrome);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * 1.44;
    group.add(cap);
  }
  return group;
}

export default function Hero3D({ onReadyChange }: { onReadyChange?: (ready: boolean) => void }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    // Phones and low-end devices get a lighter scene: no MSAA, 1x pixels, cheaper materials, fewer particles, 30 fps.
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const lite = small || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || Boolean(nav.connection?.saveData);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: lite ? "low-power" : "high-performance" });
    } catch {
      return; // No WebGL — the CSS backdrop behind the canvas stays visible.
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envTarget = pmrem.fromScene(room, 0.04);
    room.dispose();
    const envTex = envTarget.texture;
    scene.environment = envTex;
    scene.environmentIntensity = 1.15;

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.4, small ? 8.2 : 7.2);

    const red = lite
      ? new THREE.MeshStandardMaterial({ color: 0xc39b52, metalness: 0.85, roughness: 0.28 })
      : new THREE.MeshPhysicalMaterial({ color: 0xc39b52, metalness: 0.85, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    const navy = lite
      ? new THREE.MeshStandardMaterial({ color: 0x263c54, metalness: 0.4, roughness: 0.34 })
      : new THREE.MeshPhysicalMaterial({ color: 0x263c54, metalness: 0.4, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xe6e6ee, metalness: 1, roughness: 0.12 });

    const rig = new THREE.Group();
    scene.add(rig);

    const dumbbell = buildDumbbell(red, navy, chrome);
    dumbbell.rotation.set(0.35, -0.5, 0.25);
    dumbbell.scale.setScalar(small ? 0.85 : 1.15);
    rig.add(dumbbell);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0x9abfdf, transparent: true, opacity: 0.5 });
    const rings = [2.2, 2.6, 3.05].map((r, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008 + i * 0.002, 8, 160), ringMat);
      ring.rotation.set(Math.PI / 2 + (i - 1) * 0.35, (i - 1) * 0.4, 0);
      rig.add(ring);
      return ring;
    });

    // Small red "plates" riding the rings.
    const orbiters = rings.map((ring, i) => {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.07 + i * 0.015), red);
      ring.add(m);
      return { mesh: m, radius: (ring.geometry as THREE.TorusGeometry).parameters.radius, speed: 0.5 - i * 0.12, phase: i * 2 };
    });

    const count = lite ? 300 : 1100;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      // Keep dust behind the model so no particle sits right in front of the camera.
      positions[i * 3 + 2] = Math.min(r * Math.cos(phi) - 2, 1.5);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    // Soft round sprite so points render as glowing dots instead of squares.
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    const ctx = dot.getContext("2d")!;
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.4, "rgba(255,255,255,.5)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    const dotTex = new THREE.CanvasTexture(dot);
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xbfe2ff, size: 0.06, map: dotTex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    scene.add(dust);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 4, 5);
    scene.add(key);
    // Broad cool fill brings out the dark plate faces without additional geometry or shadows.
    const fill = new THREE.DirectionalLight(0xc3dcff, 1.45);
    fill.position.set(-4, 2, 4);
    scene.add(fill);
    const rimLight = new THREE.PointLight(0xffc378, 30, 12);
    rimLight.position.set(-3, -1, -2);
    scene.add(rimLight);

    let contextLost = false;
    let ready = false;
    const markReady = (next: boolean) => {
      if (ready === next) return;
      ready = next;
      onReadyChange?.(next);
    };
    let redrawStill: (() => void) | undefined;
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      // Wide screens: push the model right, beside the headline.
      // Narrow screens: lift it into the empty top area above the text.
      camera.clearViewOffset();
      camera.position.z = Math.max(7.8, 7.8 / camera.aspect);
      // Center the object inside its dedicated showcase, not the entire hero.
      camera.updateProjectionMatrix();
      redrawStill?.();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reduced) loop();
    });
    io.observe(mount);

    const startedAt = performance.now();
    let raf = 0;
    const render = () => {
      const t = (performance.now() - startedAt) / 1000;
      const scroll = Math.max(0, Math.min((window.innerHeight - mount.getBoundingClientRect().top) / window.innerHeight, 1));
      dumbbell.rotation.y = -0.5 + t * 0.35 + scroll * 2.2;
      dumbbell.rotation.x = 0.35 + Math.sin(t * 0.6) * 0.12;
      dumbbell.position.y = Math.sin(t * 1.1) * 0.12 - scroll * 0.6;
      rig.rotation.y += (pointer.x * 0.35 - rig.rotation.y) * 0.05;
      rig.rotation.x += (pointer.y * 0.2 - rig.rotation.x) * 0.05;
      rings.forEach((ring, i) => (ring.rotation.z = t * (0.15 + i * 0.07) * (i % 2 ? -1 : 1)));
      orbiters.forEach((o) => {
        const a = t * o.speed + o.phase;
        o.mesh.position.set(Math.cos(a) * o.radius, Math.sin(a) * o.radius, 0);
        o.mesh.rotation.x = t * 2;
      });
      dust.rotation.y = t * 0.02;
      if (!contextLost) {
        renderer.render(scene, camera);
        markReady(true);
      }
    };
    // If the device can't keep up (average frame over ~45 ms after warm-up), stop animating and
    // keep the last frame: a still hero beats a janky page that blocks taps and scrolling.
    const minGap = lite ? 1000 / 30 : 0;
    let last = 0;
    let frames = 0;
    let slowSum = 0;
    let frozen = false;
    const loop = (now = performance.now()) => {
      cancelAnimationFrame(raf);
      if (reduced || frozen || contextLost || !visible || document.hidden) return;
      if (now - last >= minGap) {
        const start = performance.now();
        render();
        const cost = performance.now() - start + (last ? Math.max(0, now - last - minGap) : 0);
        last = now;
        frames++;
        if (frames > 10 && frames <= 55) slowSum += cost;
        if (frames === 55 && slowSum / 45 > 45) frozen = true;
      }
      raf = requestAnimationFrame(loop);
    };
    redrawStill = () => { if ((reduced || frozen) && !contextLost) renderer.render(scene, camera); };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      cancelAnimationFrame(raf);
      renderer.domElement.style.visibility = "hidden";
      markReady(false);
    };
    const onContextRestored = () => {
      contextLost = false;
      renderer.domElement.style.visibility = "";
      renderer.render(scene, camera);
      markReady(true);
      if (!reduced && !frozen) loop();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);
    const onVisibility = () => { if (!document.hidden && !reduced) loop(); };
    document.addEventListener("visibilitychange", onVisibility);

    if (reduced) render();
    else loop();

    return () => {
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) obj.geometry.dispose();
      });
      [red, navy, chrome, ringMat, dust.material as THREE.Material].forEach((m) => m.dispose());
      envTarget.dispose();
      dotTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onReadyChange]);

  return <div ref={mountRef} data-hero-3d className="absolute inset-0" />;
}
