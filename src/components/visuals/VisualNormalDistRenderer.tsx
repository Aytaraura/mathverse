import React, { useRef, useEffect } from 'react';

interface VisualNormalDistProps {
  mean: number;
  sd: number;
  cutoffX: number;
}

// Standard normal CDF approximation (Abramowitz & Stegun)
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.39894228 * Math.exp((-z * z) / 2);
  const prob = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - prob : prob;
}

export const VisualNormalDistRenderer: React.FC<VisualNormalDistProps> = ({
  mean,
  sd,
  cutoffX
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const zScore = (cutoffX - mean) / Math.max(0.1, sd);
  const cumProb = normalCdf(zScore);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 35;
    const padR = 35;
    const padB = 45;
    const padT = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const minX = mean - 4 * sd;
    const maxX = mean + 4 * sd;
    const toX = (x: number) => padL + ((x - minX) / (maxX - minX)) * plotW;

    const pdf = (x: number) => {
      const z = (x - mean) / sd;
      return (1 / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
    };
    const peakY = pdf(mean);
    const toY = (y: number) => h - padB - (y / peakY) * plotH;

    // Shaded cumulative probability P(X <= cutoffX)
    ctx.fillStyle = 'rgba(139, 92, 246, 0.35)';
    ctx.beginPath();
    ctx.moveTo(toX(minX), toY(0));
    const clampCutoff = Math.max(minX, Math.min(maxX, cutoffX));
    for (let x = minX; x <= clampCutoff; x += (maxX - minX) / 140) {
      ctx.lineTo(toX(x), toY(pdf(x)));
    }
    ctx.lineTo(toX(clampCutoff), toY(pdf(clampCutoff)));
    ctx.lineTo(toX(clampCutoff), toY(0));
    ctx.closePath();
    ctx.fill();

    // Standard deviation markers (-2sd, -1sd, mean, +1sd, +2sd)
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.setLineDash([3, 3]);
    [-2, -1, 0, 1, 2].forEach(k => {
      const xVal = mean + k * sd;
      ctx.beginPath();
      ctx.moveTo(toX(xVal), toY(0));
      ctx.lineTo(toX(xVal), toY(pdf(xVal)));
      ctx.stroke();

      ctx.fillStyle = k === 0 ? '#fbbf24' : '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(k === 0 ? `μ=${mean}` : `${k > 0 ? '+' : ''}${k}σ`, toX(xVal) - 12, h - padB + 15);
    });
    ctx.setLineDash([]);

    // Baseline
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, toY(0));
    ctx.lineTo(w - padR, toY(0));
    ctx.stroke();

    // Bell Curve
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = minX; x <= maxX; x += (maxX - minX) / 180) {
      const cx = toX(x);
      const cy = toY(pdf(x));
      if (x === minX) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Cutoff Threshold Line
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(toX(clampCutoff), toY(0));
    ctx.lineTo(toX(clampCutoff), padT);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`X=${cutoffX}`, toX(clampCutoff) + 4, padT + 14);
  }, [mean, sd, cutoffX]);

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden">
      <div className="flex flex-wrap items-center justify-between w-full text-xs font-mono mb-3 text-slate-300">
        <div>
          μ = <strong className="text-amber-400">{mean}</strong> | σ = <strong className="text-violet-300">{sd}</strong>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sky-300 font-bold">Z-Score: {zScore >= 0 ? '+' : ''}{zScore.toFixed(2)}</span>
          <span className="text-fuchsia-300 font-bold">P(X ≤ {cutoffX}): {(cumProb * 100).toFixed(2)}%</span>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-violet-500/20 bg-[#04030a] shadow-inner w-full flex justify-center">
        <canvas ref={canvasRef} width={520} height={290} className="w-full max-w-lg h-auto block" />
      </div>

      <div className="w-full mt-4 pt-3 border-t border-violet-500/20 grid grid-cols-3 gap-2 text-center text-xs font-mono">
        <div className="p-2 rounded-xl bg-violet-950/30 border border-violet-500/30">
          <span className="text-violet-300 block text-[10px]">68% Band (±1σ)</span>
          <span className="text-white font-bold">[{mean - sd}, {mean + sd}]</span>
        </div>
        <div className="p-2 rounded-xl bg-fuchsia-950/30 border border-fuchsia-500/30">
          <span className="text-fuchsia-300 block text-[10px]">95% Band (±2σ)</span>
          <span className="text-white font-bold">[{mean - 2 * sd}, {mean + 2 * sd}]</span>
        </div>
        <div className="p-2 rounded-xl bg-sky-950/30 border border-sky-500/30">
          <span className="text-sky-300 block text-[10px]">Cumulative Area</span>
          <span className="text-white font-bold">{(cumProb * 100).toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
};
