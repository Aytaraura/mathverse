import React, { useRef, useEffect } from 'react';

interface VisualTangentProps {
  probeX: number; // point of tangency x
  deltaX: number; // secant step dx
  curvature?: number; // coefficient a in ax^2
  activeStep?: number;
}

export const VisualTangentRenderer: React.FC<VisualTangentProps> = ({
  probeX,
  deltaX,
  curvature = 1,
  activeStep = 1
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const f = (x: number) => curvature * x * x;
  const df = (x: number) => 2 * curvature * x;

  const y1 = f(probeX);
  const x2 = probeX + deltaX;
  const y2 = f(x2);
  const secantSlope = (y2 - y1) / deltaX;
  const tangentSlope = df(probeX);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Coordinate conversion
    const originX = width / 2;
    const originY = height - 50;
    const scaleX = 45;
    const scaleY = 22;

    const toCanvasX = (x: number) => originX + x * scaleX;
    const toCanvasY = (y: number) => originY - y * scaleY;

    // Grid lines
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 1;
    for (let x = -4; x <= 4; x++) {
      ctx.beginPath();
      ctx.moveTo(toCanvasX(x), 0);
      ctx.lineTo(toCanvasX(x), height);
      ctx.stroke();
    }
    for (let y = 0; y <= 12; y += 2) {
      ctx.beginPath();
      ctx.moveTo(0, toCanvasY(y));
      ctx.lineTo(width, toCanvasY(y));
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    for (let x = -3; x <= 3; x++) {
      if (x !== 0) ctx.fillText(x.toString(), toCanvasX(x) - 4, originY + 14);
    }

    // Plot Parabola f(x) = a*x^2
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let px = -3.8; px <= 3.8; px += 0.05) {
      const cx = toCanvasX(px);
      const cy = toCanvasY(f(px));
      if (px === -3.8) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Tangency Point P
    const pCanvasX = toCanvasX(probeX);
    const pCanvasY = toCanvasY(y1);

    // Secant Point Q
    const qCanvasX = toCanvasX(x2);
    const qCanvasY = toCanvasY(y2);

    // Draw Secant Line (Cyan dashed)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    const secXStart = probeX - 2;
    const secXEnd = x2 + 2;
    ctx.moveTo(toCanvasX(secXStart), toCanvasY(y1 + secantSlope * (secXStart - probeX)));
    ctx.lineTo(toCanvasX(secXEnd), toCanvasY(y1 + secantSlope * (secXEnd - probeX)));
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Tangent Line (Molten Gold solid)
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const tanXStart = probeX - 2.5;
    const tanXEnd = probeX + 2.5;
    ctx.moveTo(toCanvasX(tanXStart), toCanvasY(y1 + tangentSlope * (tanXStart - probeX)));
    ctx.lineTo(toCanvasX(tanXEnd), toCanvasY(y1 + tangentSlope * (tanXEnd - probeX)));
    ctx.stroke();

    // Right Triangle for Secant Slope (dx and dy)
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pCanvasX, pCanvasY);
    ctx.lineTo(qCanvasX, pCanvasY);
    ctx.lineTo(qCanvasX, qCanvasY);
    ctx.stroke();

    ctx.fillStyle = '#ec4899';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`Δx = ${deltaX.toFixed(2)}`, (pCanvasX + qCanvasX) / 2 - 15, pCanvasY + 12);
    ctx.fillText(`Δy = ${(y2 - y1).toFixed(2)}`, qCanvasX + 6, (pCanvasY + qCanvasY) / 2);

    // Draw Point P
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(pCanvasX, pCanvasY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillText(`P(${probeX.toFixed(1)}, ${y1.toFixed(1)})`, pCanvasX - 35, pCanvasY - 10);

    // Draw Point Q
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(qCanvasX, qCanvasY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillText(`Q(${x2.toFixed(1)}, ${y2.toFixed(1)})`, qCanvasX + 8, qCanvasY - 5);
  }, [probeX, deltaX, curvature]);

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden relative">
      <div className="flex flex-wrap items-center justify-between w-full text-xs font-mono mb-3 text-slate-300">
        <div>
          Point P: <strong className="text-amber-400">({probeX.toFixed(2)}, {y1.toFixed(2)})</strong> | Δx: <strong className="text-pink-400">{deltaX.toFixed(2)}</strong>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sky-300 font-bold">Secant Slope: {secantSlope.toFixed(2)}</span>
          <span className="text-amber-400 font-bold">True Tangent Slope: {tangentSlope.toFixed(2)}</span>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-violet-500/20 bg-[#04030a] shadow-inner">
        <canvas ref={canvasRef} width={520} height={320} className="w-full h-auto block" />
      </div>

      <div className="w-full mt-4 pt-3 border-t border-violet-500/20 flex flex-wrap items-center justify-between text-xs font-mono text-slate-300">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span>Derivative at x = {probeX.toFixed(1)}: <strong className="text-amber-300">f'({probeX.toFixed(1)}) = 2({probeX.toFixed(1)}) = {tangentSlope.toFixed(2)}</strong></span>
        </div>
        <div className="text-[11px] text-slate-400">
          As Δx → 0, Secant Slope ({secantSlope.toFixed(2)}) → Tangent Slope ({tangentSlope.toFixed(2)})
        </div>
      </div>
    </div>
  );
};
