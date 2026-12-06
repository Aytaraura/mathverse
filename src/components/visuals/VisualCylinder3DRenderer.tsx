import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface VisualCylinder3DProps {
  radius: number;
  height: number;
  sliceZ?: number;
  initialShape?: 'cylinder' | 'cube' | 'sphere' | 'cone' | 'pyramid' | 'prism' | 'dodecahedron';
}

export const VisualCylinder3DRenderer: React.FC<VisualCylinder3DProps> = ({
  radius,
  height,
  sliceZ = 0,
  initialShape = 'cylinder'
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [shape, setShape] = useState<'cylinder' | 'cube' | 'sphere' | 'cone' | 'pyramid' | 'prism' | 'dodecahedron'>(initialShape);
  const [zoomScale, setZoomScale] = useState<number>(1);

  // Volume, Surface Area, and Euler Topology calculations
  const calcStats = () => {
    const r = radius;
    const h = height;
    switch (shape) {
      case 'cube': {
        const s = r * 1.5;
        return { volume: s ** 3, lateral: 4 * s * s, total: 6 * s * s, v: 8, e: 12, f: 6 };
      }
      case 'sphere': {
        return {
          volume: (4 / 3) * Math.PI * r ** 3,
          lateral: 4 * Math.PI * r * r,
          total: 4 * Math.PI * r * r,
          v: '∞',
          e: '0',
          f: '1 (Curved)'
        };
      }
      case 'cone': {
        const slant = Math.sqrt(r * r + h * h);
        return {
          volume: (1 / 3) * Math.PI * r * r * h,
          lateral: Math.PI * r * slant,
          total: Math.PI * r * (r + slant),
          v: 1,
          e: 1,
          f: 2
        };
      }
      case 'pyramid': {
        const s = r * 1.5;
        const slant = Math.sqrt((s / 2) ** 2 + h * h);
        return {
          volume: (1 / 3) * s * s * h,
          lateral: 2 * s * slant,
          total: s * s + 2 * s * slant,
          v: 5,
          e: 8,
          f: 5
        };
      }
      case 'prism': {
        const s = r * 1.5;
        const baseA = (Math.sqrt(3) / 4) * s * s;
        return {
          volume: baseA * h,
          lateral: 3 * s * h,
          total: 2 * baseA + 3 * s * h,
          v: 6,
          e: 9,
          f: 5
        };
      }
      case 'dodecahedron': {
        const s = r;
        const vol = ((15 + 7 * Math.sqrt(5)) / 4) * s ** 3;
        const tsa = 3 * Math.sqrt(25 + 10 * Math.sqrt(5)) * s * s;
        return { volume: vol, lateral: tsa, total: tsa, v: 20, e: 30, f: 12 };
      }
      case 'cylinder':
      default: {
        const baseArea = Math.PI * r * r;
        const lateralArea = 2 * Math.PI * r * h;
        return {
          volume: baseArea * h,
          lateral: lateralArea,
          total: lateralArea + 2 * baseArea,
          v: 0,
          e: 2,
          f: 3
        };
      }
    }
  };

  const stats = calcStats();

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 4, 12 / zoomScale);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2);
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xd946ef, 1.5);
    dirLight2.position.set(-5, -5, -3);
    scene.add(dirLight2);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    const solidGroup = new THREE.Group();
    scene.add(solidGroup);

    const rScaled = radius * 0.65;
    const hScaled = height * 0.65;
    let geometry: THREE.BufferGeometry;

    switch (shape) {
      case 'cube':
        geometry = new THREE.BoxGeometry(rScaled * 1.6, rScaled * 1.6, rScaled * 1.6);
        break;
      case 'sphere':
        geometry = new THREE.SphereGeometry(rScaled * 1.1, 36, 36);
        break;
      case 'cone':
        geometry = new THREE.ConeGeometry(rScaled, hScaled, 40);
        break;
      case 'pyramid':
        geometry = new THREE.ConeGeometry(rScaled * 1.1, hScaled, 4);
        break;
      case 'prism':
        geometry = new THREE.CylinderGeometry(rScaled, rScaled, hScaled, 3);
        break;
      case 'dodecahedron':
        geometry = new THREE.DodecahedronGeometry(rScaled * 1.1, 0);
        break;
      case 'cylinder':
      default:
        geometry = new THREE.CylinderGeometry(rScaled, rScaled, hScaled, 48, 16);
        break;
    }

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6,
      emissive: 0x3b0764,
      emissiveIntensity: 0.35,
      metalness: 0.6,
      roughness: 0.2,
      clearcoat: 0.8,
      wireframe,
      transparent: true,
      opacity: 0.85
    });
    const mesh = new THREE.Mesh(geometry, mat);
    solidGroup.add(mesh);

    // Highlight Edges for polyhedra
    const edgesGeo = new THREE.EdgesGeometry(geometry);
    const edgesMat = new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.45 });
    const edgesLine = new THREE.LineSegments(edgesGeo, edgesMat);
    solidGroup.add(edgesLine);

    // Cross-Section Plane
    const sliceGeo = new THREE.PlaneGeometry(rScaled * 3, rScaled * 3);
    const sliceMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.38
    });
    const slicePlane = new THREE.Mesh(sliceGeo, sliceMat);
    slicePlane.rotation.x = Math.PI / 2;
    slicePlane.position.y = sliceZ * 0.5;
    solidGroup.add(slicePlane);

    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      solidGroup.rotation.y += dx * 0.01;
      solidGroup.rotation.x += dy * 0.01;
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const handleMouseUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging) {
        solidGroup.rotation.y += 0.005;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      mat.dispose();
      edgesGeo.dispose();
      edgesMat.dispose();
      sliceGeo.dispose();
      sliceMat.dispose();
      renderer.dispose();
    };
  }, [radius, height, sliceZ, wireframe, shape, zoomScale]);

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden relative">
      {/* Shape Selector & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-full mb-3 text-xs font-mono text-slate-300">
        <div className="flex flex-wrap gap-1">
          {(['cylinder', 'cube', 'sphere', 'cone', 'pyramid', 'prism', 'dodecahedron'] as const).map(s => (
            <button
              key={s}
              onClick={() => setShape(s)}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase transition-all border ${
                shape === s
                  ? 'bg-violet-600 text-white border-violet-400'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoomScale(z => Math.max(0.6, +(z - 0.15).toFixed(2)))}
            className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-[10px] hover:text-white"
          >
            -
          </button>
          <span className="text-[10px] text-slate-400">{Math.round(zoomScale * 100)}%</span>
          <button
            onClick={() => setZoomScale(z => Math.min(1.6, +(z + 0.15).toFixed(2)))}
            className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-[10px] hover:text-white"
          >
            +
          </button>
          <button
            onClick={() => setWireframe(!wireframe)}
            className="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-violet-500/30 text-[10px] font-bold text-violet-300 hover:text-white"
          >
            {wireframe ? 'Solid' : 'Wireframe'}
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas */}
      <div className="w-full h-64 bg-[#05030e] rounded-xl border border-violet-500/20 relative cursor-grab active:cursor-grabbing overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />
        <div className="absolute top-2 right-3 px-2 py-0.5 rounded bg-slate-950/80 border border-violet-500/30 text-[10px] font-mono text-amber-300">
          V: {stats.v} • E: {stats.e} • F: {stats.f}
        </div>
        <div className="absolute bottom-2 left-3 text-[10px] text-slate-500 font-mono">
          Drag to rotate 3D solid • Blue plane = Cross-section
        </div>
      </div>

      {/* Numerical Metrics Summary */}
      <div className="w-full mt-4 pt-3 border-t border-violet-500/20 grid grid-cols-3 gap-2 text-center text-xs font-mono">
        <div className="p-2.5 rounded-xl bg-violet-950/40 border border-violet-500/30">
          <span className="text-violet-400 block text-[10px] uppercase font-bold">Volume</span>
          <span className="text-white font-black text-sm">{stats.volume.toFixed(1)} cm³</span>
        </div>
        <div className="p-2.5 rounded-xl bg-fuchsia-950/40 border border-fuchsia-500/30">
          <span className="text-fuchsia-400 block text-[10px] uppercase font-bold">Lateral Area</span>
          <span className="text-white font-black text-sm">{stats.lateral.toFixed(1)} cm²</span>
        </div>
        <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/30">
          <span className="text-amber-400 block text-[10px] uppercase font-bold">Total Surface Area</span>
          <span className="text-white font-black text-sm">{stats.total.toFixed(1)} cm²</span>
        </div>
      </div>
    </div>
  );
};
