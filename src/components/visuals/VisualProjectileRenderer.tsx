import React, { useRef, useEffect } from 'react';

interface VisualProjectileProps {
  angleDeg: number;
  velocity: number;
  releaseHeight: number;
}

export const VisualProjectileRenderer: React.FC<VisualProjectileProps> = ({
  angleDeg,
  velocity,
  releaseHeight
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const g = 9.81;
  const rad = (angleDeg * Math.PI) / 180;
  const vx = velocity * Math.cos(rad);
  const vy = velocity * Math.sin(rad);

  const hoopX = 7.24; // NBA 3-point distance (meters)
  const hoopY = 3.05; // 10 ft rim height (meters)

  // Evaluate y at hoopX
  const tAtHoop = vx > 0 ? hoopX / vx : 0;
  const yAtHoop = releaseHeight + vy * tAtHoop - 0.5 * g * tAtHoop * tAtHoop;
  const isSwish = Math.abs(yAtHoop - hoopY) < 0.35;
  const maxH = releaseHeight + (vy * vy) / (2 * g);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 40;
    const padB = 35;
    const scaleX = 48; // px per meter
    const scaleY = 48;

    const toX = (m: number) => padL + m * scaleX;
    const toY = (m: number) => h - padB - m * scaleY;

    // Court floor
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, toY(0));
    ctx.lineTo(w - 20, toY(0));
    ctx.stroke();

    // Backboard & Rim
    const rimPxX = toX(hoopX);
    const rimPxY = toY(hoopY);
    // Pole
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rimPxX + 26, toY(0));
    ctx.lineTo(rimPxX + 26, rimPxY - 35);
    ctx.stroke();
    // Backboard
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rimPxX + 18, rimPxY - 40);
    ctx.lineTo(rimPxX + 18, rimPxY + 8);
    ctx.stroke();
    // Rim
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(rimPxX - 10, rimPxY);
    ctx.lineTo(rimPxX + 14, rimPxY);
    ctx.stroke();

    // Shooter silhouette marker
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(toX(0) - 5, toY(releaseHeight), 10, releaseHeight * scaleY);

    // Parabolic trajectory & uniform horizontal time-dots
    ctx.strokeStyle = isSwish ? '#10b981' : '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= 9.2; x += 0.1) {
      const t = x / vx;
      const y = releaseHeight + vy * t - 0.5 * g * t * t;
      if (y < 0) break;
      const px = toX(x);
      const py = toY(y);
      if (x === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Time-step dots (every 0.15s) to illustrate constant vx
    for (let t = 0; t <= 2.0; t += 0.15) {
      const x = vx * t;
      const y = releaseHeight + vy * t - 0.5 * g * t * t;
      if (y < 0 || x > 9.2) break;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(toX(x), toY(y), 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Basketball at release point
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(toX(0), toY(releaseHeight), 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText(`3-Pt Line (${hoopX}m)`, rimPxX - 36, toY(0) + 15);
    ctx.fillText(`Rim (3.05m)`, rimPxX - 24, rimPxY - 12);
  }, [angleDeg, velocity, releaseHeight, vx, vy, isSwish]);

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden">
      <div className="flex flex-wrap items-center justify-between w-full text-xs font-mono mb-3 text-slate-300">
        <div>
          θ = <strong className="text-amber-400">{angleDeg}°</strong> | v₀ = <strong className="text-violet-300">{velocity} m/s</strong>
        </div>
        <div className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
          isSwish
            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
            : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
        }`}>
          {isSwish ? 'SWISH! On Target' : `At Rim: ${yAtHoop.toFixed(2)}m (Target: 3.05m)`}
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-violet-500/20 bg-[#04030a] shadow-inner w-full flex justify-center">
        <canvas ref={canvasRef} width={520} height={290} className="w-full max-w-lg h-auto block" />
      </div>

      <div className="w-full mt-4 pt-3 border-t border-violet-500/20 grid grid-cols-3 gap-2 text-center text-xs font-mono">
        <div className="p-2 rounded-xl bg-violet-950/30 border border-violet-500/30">
          <span className="text-violet-300 block text-[10px]">Constant v_x</span>
          <span className="text-white font-bold">{vx.toFixed(2)} m/s</span>
        </div>
        <div className="p-2 rounded-xl bg-fuchsia-950/30 border border-fuchsia-500/30">
          <span className="text-fuchsia-300 block text-[10px]">Peak Height</span>
          <span className="text-white font-bold">{maxH.toFixed(2)} m</span>
        </div>
        <div className="p-2 rounded-xl bg-amber-950/30 border border-amber-500/30">
          <span className="text-amber-300 block text-[10px]">Flight Time to Rim</span>
          <span className="text-white font-bold">{tAtHoop.toFixed(2)} s</span>
        </div>
      </div>
    </div>
  );
};
