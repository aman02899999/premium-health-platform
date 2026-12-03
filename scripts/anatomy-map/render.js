import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
const GROUPS = { chest:0xff0000, back:0x00ff00, shoulders:0x0000ff, biceps:0xffff00, triceps:0xff00ff, quads:0x00ffff, hamstrings:0xff8000, glutes:0x8000ff, calves:0x0080ff, core:0x80ff00 };
window.go = async (W, H) => {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const [m, b] = await Promise.all(["/anatomy/muscles.glb", "/anatomy/bones.glb"].map((u) => loader.loadAsync(u).then((g) => g.scene)));
  const scene = new THREE.Scene(); scene.add(m); scene.add(b);
  m.updateMatrixWorld(true); b.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(m).union(new THREE.Box3().setFromObject(b));
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  const hh = sz.y * 0.52, hw = hh * W / H;
  const cam = new THREE.OrthographicCamera(-hw, hw, hh, -hh, 0.001, 100);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(W, H); r.setPixelRatio(1); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  const muscles = [], bones = [];
  m.traverse((o) => { if (o.isMesh) { o.geometry.computeVertexNormals(); const g = (o.userData.group ?? o.parent?.userData?.group); o.userData.g = g; muscles.push(o); } });
  b.traverse((o) => { if (o.isMesh) { o.geometry.computeVertexNormals(); bones.push(o); } });
  const lights = new THREE.Group(); scene.add(lights);
  lights.add(new THREE.HemisphereLight(0xfff4ee, 0x2a1a1a, 1.1));
  const out = {};
  for (const view of ["front", "back"]) {
    const dir = view === "front" ? 1 : -1;
    cam.position.set(c.x, c.y, c.z + dir * 10); cam.lookAt(c); cam.updateProjectionMatrix();
    lights.children.slice(1).forEach((l) => lights.remove(l));
    const k = new THREE.DirectionalLight(0xffffff, 2.4); k.position.set(c.x + 3, c.y + 4, c.z + dir * 6); lights.add(k);
    const f = new THREE.DirectionalLight(0xffe0d8, 0.8); f.position.set(c.x - 4, c.y + 1, c.z + dir * 4); lights.add(f);
    // realistic pass
    const mm = new THREE.MeshPhysicalMaterial({ color: 0xa4383a, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color(0xff8a7a) });
    const bm = new THREE.MeshStandardMaterial({ color: 0xe9e0cc, roughness: 0.6 });
    muscles.forEach((o) => (o.material = mm)); bones.forEach((o) => { o.material = bm; o.visible = true; });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.render(scene, cam); out[view] = r.domElement.toDataURL("image/png");
    // id pass
    r.toneMapping = THREE.NoToneMapping;
    const black = new THREE.MeshBasicMaterial({ color: 0x000000 });
    muscles.forEach((o) => (o.material = GROUPS[o.userData.g] !== undefined ? new THREE.MeshBasicMaterial({ color: new THREE.Color(GROUPS[o.userData.g]).convertLinearToSRGB() }) : new THREE.MeshBasicMaterial({ color: 0x404040 })));
    bones.forEach((o) => (o.material = black));
    r.setClearColor(0x000000, 0); r.render(scene, cam); out[view + "_id"] = r.domElement.toDataURL("image/png");
  }
  return out;
};
