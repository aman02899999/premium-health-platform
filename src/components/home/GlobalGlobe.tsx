"use client";

import { useEffect, useRef, useState } from "react";
import { Globe2 } from "lucide-react";

export function GlobalGlobe() {
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!active || !host.current) return;
    const mount = host.current;
    let stopped = false;
    let cleanup = () => {};
    async function start() {
      const T = await import("three");
      if (stopped) return;
      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(38, 1, 0.1, 30);
      camera.position.set(0, 0, 6.8);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);
      const group = new T.Group();
      scene.add(group);
      const globe = new T.Mesh(new T.SphereGeometry(1.38, 48, 32), new T.MeshStandardMaterial({ color: 0x172d45, metalness: .5, roughness: .38 }));
      group.add(globe);
      const lineMaterial = new T.LineBasicMaterial({ color: 0xe5c78b, transparent: true, opacity: .42 });
      function line(points: InstanceType<typeof T.Vector3>[]) {
        group.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(points), lineMaterial));
      }
      for (let i = -3; i <= 3; i++) {
        const phi = i * Math.PI / 8;
        line(Array.from({length: 96}, (_, j) => { const a = j * Math.PI / 48; return new T.Vector3(1.39 * Math.cos(phi) * Math.cos(a), 1.39 * Math.sin(phi), 1.39 * Math.cos(phi) * Math.sin(a)); }));
      }
      for (let i = 0; i < 8; i++) {
        const theta = i * Math.PI / 8;
        line(Array.from({length: 96}, (_, j) => { const a = j * Math.PI / 48; return new T.Vector3(1.39 * Math.cos(a) * Math.cos(theta), 1.39 * Math.sin(a), 1.39 * Math.cos(a) * Math.sin(theta)); }));
      }
      const ring = new T.Mesh(new T.TorusGeometry(1.86, .012, 8, 120), new T.MeshBasicMaterial({color: 0xe5c78b}));
      ring.rotation.set(1.1, .25, -.4);
      scene.add(ring);
      scene.add(new T.HemisphereLight(0xcce6ff, 0x28324b, 2));
      const key = new T.DirectionalLight(0xffdfa4, 3);
      key.position.set(3, 3, 4);
      scene.add(key);
      group.rotation.set(.15, -.5, -.18);
      let frame = 0, visible = true, lost = false;
      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const render = () => { if (!lost) renderer.render(scene, camera); };
      const resize = () => {
        const w = mount.clientWidth, h = mount.clientHeight;
        if (!w || !h || lost) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.position.z = Math.max(6.8, 6.8 / camera.aspect);
        camera.updateProjectionMatrix();
        render();
      };
      const tick = () => {
        frame = 0;
        if (stopped || lost || !visible || document.hidden || motion.matches) return;
        group.rotation.y += .004;
        render();
        frame = requestAnimationFrame(tick);
      };
      const sync = () => {
        cancelAnimationFrame(frame); frame = 0;
        if (!stopped && !lost && visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
      };
      const pointer = (e: PointerEvent) => {
        if (motion.matches || lost || e.pointerType !== "mouse") return;
        const box = mount.getBoundingClientRect();
        group.rotation.x = .15 + ((e.clientY - box.top) / Math.max(box.height, 1) - .5) * .65;
        render();
      };
      const onLoss = (e: Event) => { e.preventDefault(); lost = true; sync(); setUnavailable(true); setActive(false); };
      const ro = new ResizeObserver(resize);
      const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
      cleanup = () => {
        cancelAnimationFrame(frame); ro.disconnect(); io.disconnect();
        mount.removeEventListener("pointermove", pointer);
        document.removeEventListener("visibilitychange", sync);
        motion.removeEventListener("change", sync);
        renderer.domElement.removeEventListener("webglcontextlost", onLoss);
        const materials = new Set<InstanceType<typeof T.Material>>();
        scene.traverse(obj => {
          if (obj instanceof T.Mesh || obj instanceof T.Line) {
            obj.geometry.dispose();
            (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => materials.add(m));
          }
        });
        materials.forEach(m => m.dispose());
        renderer.dispose(); renderer.domElement.remove();
      };
      mount.appendChild(renderer.domElement);
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.addEventListener("webglcontextlost", onLoss);
      mount.addEventListener("pointermove", pointer, {passive:true});
      document.addEventListener("visibilitychange", sync);
      motion.addEventListener("change", sync);
      ro.observe(mount); io.observe(mount); resize(); sync();
    }
    start().catch(() => { cleanup(); if (!stopped) {setUnavailable(true); setActive(false);} });
    return () => { stopped = true; cleanup(); };
  }, [active]);

  return <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-[#e5c78b]/20 bg-[radial-gradient(ellipse_at_center,#2b4560,#101925_65%,#080f1b)]">
    <div className="relative aspect-[5/4]">
      {!active && <svg aria-hidden="true" viewBox="0 0 320 256" className="absolute inset-0 h-full w-full">
        <defs><radialGradient id="rfc-globe-fill"><stop stopColor="#354e68"/><stop offset="1" stopColor="#101925"/></radialGradient></defs>
        <g transform="translate(160 128)">
          <circle r="88" fill="url(#rfc-globe-fill)" stroke="#e5c78b" strokeOpacity=".65"/>
          {[26,58,88].map(r=><ellipse key={r} rx={r} ry="88" fill="none" stroke="#e5c78b" opacity=".35"/>)}
          {[-55,-28,0,28,55].map(y=><ellipse key={y} cy={y} rx={Math.sqrt(88*88-y*y)} ry="10" fill="none" stroke="#e5c78b" opacity=".35"/>)}
          <ellipse rx="135" ry="32" transform="rotate(-22)" fill="none" stroke="#e5c78b" strokeOpacity=".85"/>
        </g>
      </svg>}
      <div ref={host} aria-hidden="true" className="absolute inset-0"/>
    </div>
    <div className="flex flex-col items-center gap-2 px-4 pb-5">
      <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#e5c78b]">Global coaching / visual experience</p>
      <button type="button" disabled={unavailable} aria-pressed={active} onClick={()=>setActive(v=>!v)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e5c78b]/45 bg-[#101925] px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-white disabled:opacity-60"><Globe2 aria-hidden className="h-4 w-4"/>{unavailable?"Static view":active?"Close 3D globe":"Explore 3D globe"}</button>
      <span className="sr-only" role="status">{unavailable?"Interactive graphics are unavailable; static illustration shown.":active?"Interactive globe enabled.":""}</span>
    </div>
  </div>;
}
