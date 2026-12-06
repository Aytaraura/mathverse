import React, { useRef, useEffect } from 'react';

interface VisualRiemannProps {
  n: number;
  b: number;
  rule: number; // 0: Left, 1: Midpoint, 2: Right
}

export const VisualRiemannRenderer: React.FC<VisualRiemannProps> = ({ n, b, rule }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const a = 0;
  const f = (x: number) => x * x;
  const exactArea = (b ** 3) / 3;

  // Compute Riemann sum
  const dx = (b - a) / Math.max(1, n);
  let riemannSum = 0;
  for (let i = 0; i < n; i++) {
    let sampleX = a + i * dx;
    if (rule === 1) sampleX += dx / 2;
    else if (rule === 2) sampleX += dx;
    riemannSum += f(sampleX) * dx;
  }

  const ruleLabel = rule === 0 ? 'Left Sum' : rule === 1 ? 'Midpoint Sum' : 'Right Sum';
  const errorPct = exactArea > 0 ? Math.abs(((riemannSum - exactArea) / exactArea) * 100) : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const padL = 45;
    const padB = 40;
    const padT = 25;
    const padR = 25;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const maxX = Math.max(4, b + 0.5);
    const maxY = Math.max(10, f(maxX) * 0.9);

    const toX = (x: number) => padL + (x / maxX) * plotW;
    const toY = (y: number) => height - padB - (y / maxY) * plotH;

    // Grid
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= Math.ceil(maxX); gx++) {
      ctx.beginPath();
      ctx.moveTo(toX(gx), padT);
      ctx.lineTo(toX(gx), height - padB);
      ctx.stroke();
    }
    for (let gy = 0; gy <= maxY; gy += 3) {
      ctx.beginPath();
      ctx.moveTo(padL, toY(gy));
      ctx.lineTo(width - padR, toY(gy));
      ctx.stroke();
    }

    // Draw Riemann Rectangles
    for (let i = 0; i < n; i++) {
      const xLeft = a + i * dx;
      let sampleX = xLeft;
      if (rule === 1) sampleX += dx / 2;
      else if (rule === 2) sampleX += dx;
      const barH = f(sampleX);

      const cx = toX(xLeft);
      const cw = toX(xLeft + dx) - cx;
      const cy = toY(barH);
      const ch = toY(0) - cy;

      ctx.fillStyle = 'rgba(217, 70, 239, 0.32)';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = n > 32 ? 0.5 : 1.2;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeRect(cx, cy, cw, ch);
    }

    // Axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, height - padB);
    ctx.lineTo(width - padR, height - padB);
    ctx.stroke();

    // Axis ticks
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    for (let gx = 0; gx <= Math.floor(maxX); gx++) {
      ctx.fillText(gx.toString(), toX(gx) - 3, height - padB + 14);
    }

    // Smooth curve f(x) = x^2
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let px = 0; px <= maxX; px += 0.05) {
      const cx = toX(px);
      const cy = toY(f(px));
      if (px === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Limit marker b
    ctx.strokeStyle = '#38bdf8';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(toX(b), toY(0));
    ctx.lineTo(toX(b), toY(f(b)));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`b=${b}`, toX(b) - 10, toY(f(b)) - 8);
  }, [n, b, rule, dx]);

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden">
      <div className="flex flex-wrap items-center justify-between w-full text-xs font-mono mb-3 text-slate-300">
        <div>
          Method: <strong className="text-fuchsia-400">{ruleLabel}</strong> | Slices: <strong className="text-white">n = {n}</strong>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-fuchsia-300 font-bold">Approx: {riemannSum.toFixed(3)}</span>
          <span className="text-amber-400 font-bold">Exact ∫x²dx: {exactArea.toFixed(3)}</span>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-violet-500/20 bg-[#04030a] shadow-inner w-full flex justify-center">
        <canvas ref={canvasRef} width={520} height={300} className="w-full max-w-lg h-auto block" />
      </div>

      <div className="w-full mt-4 pt-3 border-t border-violet-500/20 grid grid-cols-3 gap-2 text-center text-xs font-mono">
        <div className="p-2 rounded-xl bg-fuchsia-950/30 border border-fuchsia-500/30">
          <span className="text-fuchsia-300 block text-[10px]">Riemann Sum S_n</span>
          <span className="text-white font-bold">{riemannSum.toFixed(3)}</span>
        </div>
        <div className="p-2 rounded-xl bg-amber-950/30 border border-amber-500/30">
          <span className="text-amber-300 block text-[10px]">Exact Integral</span>
          <span className="text-white font-bold">{exactArea.toFixed(3)}</span>
        </div>
        <div className="p-2 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
          <span className="text-emerald-300 block text-[10px]">Approximation Error</span>
          <span className="text-white font-bold">{errorPct.toFixed(2)}%</span>
        </div>
      </div>
    </div>
  );
};
