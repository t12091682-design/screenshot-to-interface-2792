import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import phonePoster from "@/assets/phone.png.asset.json";

export function PhoneScene({ reduced }: { reduced: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [isPaused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let cleanup = () => {};
    void import("three").then((THREE) => {
      if (disposed) return;
      const css = getComputedStyle(element);
      const color = (token: string) => new THREE.Color(css.getPropertyValue(token).trim());
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0, 11);
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setClearAlpha(0);
      element.appendChild(renderer.domElement);
      const group = new THREE.Group(); scene.add(group);
      const rounded = (w: number, h: number, r: number, depth: number) => {
        const s = new THREE.Shape(); const x = -w / 2; const y = -h / 2;
        s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
        s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
        s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
        const geometry = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3, steps: 1 });
        geometry.translate(0, 0, -depth / 2); return geometry;
      };
      const metal = new THREE.MeshStandardMaterial({ color: color("--phone-metal"), metalness: 0.8, roughness: 0.22 });
      const glass = new THREE.MeshPhysicalMaterial({ color: color("--phone-glass"), metalness: 0.2, roughness: 0.1, clearcoat: 1 });
      const back = new THREE.MeshStandardMaterial({ color: color("--phone-back"), metalness: 0.45, roughness: 0.3 });
      group.add(new THREE.Mesh(rounded(2.05, 4.1, 0.26, 0.19), metal));
      const rear = new THREE.Mesh(rounded(1.98, 4.03, 0.24, 0.02), back); rear.position.z = 0.115; group.add(rear);
      const front = new THREE.Mesh(rounded(1.95, 4, 0.24, 0.02), glass); front.position.z = -0.12; group.add(front);
      const bump = new THREE.Mesh(rounded(0.93, 1.05, 0.19, 0.08), back); bump.position.set(-0.42, 1.31, 0.17); group.add(bump);
      for (const [x, y] of [[-0.64, 1.55], [-0.22, 1.32], [-0.64, 1.08]]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 32), metal);
        ring.rotation.x = Math.PI / 2; ring.position.set(x ?? 0, y ?? 0, 0.25); group.add(ring);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.012, 32), glass);
        lens.rotation.x = Math.PI / 2; lens.position.set(x ?? 0, y ?? 0, 0.302); group.add(lens);
      }
      const flash = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), new THREE.MeshStandardMaterial({ color: color("--phone-light") }));
      flash.position.set(-0.2, 1.62, 0.25); group.add(flash);
      const key = new THREE.DirectionalLight(color("--phone-light"), 5); key.position.set(-4, 5, 4); scene.add(key);
      const rim = new THREE.DirectionalLight(color("--phone-light"), 3); rim.position.set(4, -1, -3); scene.add(rim);
      scene.add(new THREE.AmbientLight(color("--phone-light"), 1.5));
      let visible = true; let frame = 0; let last = 0; let time = 0; let tilt = 0;
      const resize = () => { const w = element.clientWidth; const h = element.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
      const render = (now: number) => {
        if (disposed || !visible || document.hidden) { frame = 0; return; }
        const delta = Math.min((now - last) / 1000, 0.05); last = now;
        if (!paused.current && !reduced) time += delta;
        group.rotation.set(-0.08, -0.38 + Math.sin(time * 0.24) * 0.32 + tilt, -0.1);
        group.position.y = reduced ? 0 : Math.sin(time * 0.65) * 0.13;
        renderer.render(scene, camera);
        frame = reduced ? 0 : requestAnimationFrame(render);
      };
      const sync = () => { cancelAnimationFrame(frame); if (visible && !document.hidden) frame = requestAnimationFrame(render); };
      const observer = new ResizeObserver(() => { resize(); sync(); }); observer.observe(element);
      const intersection = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; sync(); }); intersection.observe(element);
      const move = (e: PointerEvent) => { if (!reduced) tilt = (e.clientX / innerWidth - 0.5) * 0.14; };
      window.addEventListener("pointermove", move); document.addEventListener("visibilitychange", sync);
      resize(); sync(); setReady(true);
      cleanup = () => { cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect(); window.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", sync); scene.traverse((object) => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); const materials = Array.isArray(object.material) ? object.material : [object.material]; materials.forEach((m) => m.dispose()); } }); renderer.dispose(); renderer.domElement.remove(); };
    }).catch(() => setReady(false));
    return () => { disposed = true; cleanup(); };
  }, [reduced]);
  return <>
    <div className="phone-scene" ref={host} role="img" aria-label="Floating silver smartphone with three rear cameras">
      {!ready && <img className="phone-scene-poster" src={phonePoster.url} alt="" />}
    </div>
    {!reduced && ready && <Button variant="outline" size="icon" className="phone-motion-control" aria-label={isPaused ? "Play phone animation" : "Pause phone animation"} title={isPaused ? "Play phone animation" : "Pause phone animation"} onClick={() => { paused.current = !paused.current; setPaused(paused.current); }}>{isPaused ? <Play /> : <Pause />}</Button>}
  </>;
}