import React, { useRef, useEffect } from 'react';

interface VisualUnitCircleProps {
  thetaDeg: number;
  amplitude?: number;
}

export const VisualUnitCircleRenderer: React.FC<VisualUnitCircleProps> = ({
  thetaDeg,
  amplitude = 1
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rad = (thetaDeg * Math.PI) / 180;
  const cosVal = Math.cos(rad);
  const sinVal = Math.sin(rad);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Left panel: Unit Circle (center 135, 150)
    const cx = 135;
    const cy = 150;
    const r = Math.min(85, 65 * amplitude);

    // Grid axes for circle
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(25, cy);
    ctx.lineTo(245, cy);
    ctx.moveTo(cx, 35);
    ctx.lineTo(cx, 265);
    ctx.stroke();

    // Circle
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Terminal point
    const px = cx + r * cosVal;
    const py = cy - r * sinVal;

    // Angle arc
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, -rad, true);
    ctx.stroke();

    // Cosine leg (horizontal, cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, cy);
    ctx.stroke();

    // Sine leg (vertical, magenta)
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Radius vector (gold)
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Point P
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();

    // Right panel: Synchronized Sine Wave (x from 270 to 530)
    const waveStartX = 275;
    const waveW = 240;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(waveStartX, cy);
    ctx.lineTo(waveStartX + waveW, cy);
    ctx.moveTo(waveStartX, 35);
    ctx.lineTo(waveStartX, 265);
    ctx.stroke();

    // Plot sin(t) from 0 to 2pi
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let deg = 0; deg <= 360; deg += 3) {
      const t = (deg * Math.PI) / 180;
      const wx = waveStartX + (deg / 360) * waveW;
      const wy = cy - r * Math.sin(t);
      if (deg === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // Plot cos(t) subtly in cyan
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let deg = 0; deg <= 360; deg += 3) {
      const t = (deg * Math.PI) / 180;
      const wx = waveStartX + (deg / 360) * waveW;
      const wy = cy - r * Math.cos(t);
      if (deg === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // Projection dashed line from Circle P to Wave P
    const wavePx = waveStartX + (thetaDeg / 360) * waveW;
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.65)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(wavePx, py);
    ctx.stroke();
    ctx.setLineDash([]);

    // Wave active dot
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(wavePx, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '10px monospace';
    ctx.fillText('UNIT CIRCLE', 100, 22);
    ctx.fillText('WAVE PROJECTION sin(θ)', 335, 22);
  }, [thetaDeg, amplitude, rad, cosVal, sinVal]);

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden">
      <div className="flex flex-wrap items-center justify-between w-full text-xs font-mono mb-3 text-slate-300">
        <div>
          Angle: <strong className="text-amber-400">{thetaDeg}°</strong> (<strong className="text-violet-300">{rad.toFixed(2)} rad</strong>)
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sky-400 font-bold">cos(θ) = {(cosVal * amplitude).toFixed(3)}</span>
          <span className="text-pink-400 font-bold">sin(θ) = {(sinVal * amplitude).toFixed(3)}</span>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-violet-500/20 bg-[#04030a] shadow-inner w-full flex justify-center">
        <canvas ref={canvasRef} width={540} height={290} className="w-full max-w-xl h-auto block" />
      </div>

      <div className="w-full mt-4 pt-3 border-t border-violet-500/20 flex flex-wrap items-center justify-between text-xs font-mono text-slate-300">
        <span>Identity Check: <strong className="text-emerald-400">cos²θ + sin²θ = {(cosVal ** 2 + sinVal ** 2).toFixed(3)}</strong></span>
        <span className="text-[11px] text-slate-400">Pink wave = sin(θ) • Cyan wave = cos(θ)</span>
      </div>
    </div>
  );
};
