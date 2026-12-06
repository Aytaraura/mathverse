import React, { useRef, useEffect } from 'react';

interface VisualCompoundInterestProps {
  principal: number;
  ratePct: number;
  years: number;
}

export const VisualCompoundInterestRenderer: React.FC<VisualCompoundInterestProps> = ({
  principal,
  ratePct,
  years
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const r = ratePct / 100;
  const simpleTotal = principal * (1 + r * years);
  const compoundMonthly = principal * Math.pow(1 + r / 12, 12 * years);
  const continuousTotal = principal * Math.exp(r * years);
  const doublingYears = r > 0 ? 72 / ratePct : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 55;
    const padR = 25;
    const padT = 25;
    const padB = 38;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxY = Math.max(continuousTotal * 1.1, principal * 2);
    const toX = (t: number) => padL + (t / years) * plotW;
    const toY = (val: number) => h - padB - (val / maxY) * plotH;

    // Grid
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gy = (maxY / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padL, toY(gy));
      ctx.lineTo(w - padR, toY(gy));
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px monospace';
      ctx.fillText(`$${Math.round(gy / 1000)}k`, 8, toY(gy) + 3);
    }

    // Axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, h - padB);
    ctx.lineTo(w - padR, h - padB);
    ctx.stroke();

    // Linear Simple Interest Curve (Sky Cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(principal));
    ctx.lineTo(toX(years), toY(simpleTotal));
    ctx.stroke();
    ctx.setLineDash([]);

    // Exponential Compound Interest Curve (Magenta + Fill)
    ctx.beginPath();
    for (let t = 0; t <= years; t += years / 60) {
      const val = principal * Math.pow(1 + r / 12, 12 * t);
      if (t === 0) ctx.moveTo(toX(t), toY(val));
      else ctx.lineTo(toX(t), toY(val));
    }
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 3;
    ctx.stroke();

    // End markers
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(toX(years), toY(compoundMonthly), 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(toX(years), toY(simpleTotal), 4, 0, Math.PI * 2);
    ctx.fill();

    // Legend
    ctx.font = '10px monospace';
    ctx.fillStyle = '#e879f9';
    ctx.fillText('Compound (Monthly)', padL + 12, padT + 14);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('Simple (Linear)', padL + 12, padT + 28);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`Year ${years}`, w - padR - 45, h - padB + 15);
  }, [principal, ratePct, years, r, simpleTotal, compoundMonthly, continuousTotal]);

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden">
      <div className="flex flex-wrap items-center justify-between w-full text-xs font-mono mb-3 text-slate-300">
        <div>
          P = <strong className="text-white">${principal.toLocaleString()}</strong> | r = <strong className="text-emerald-400">{ratePct}%</strong> | t = <strong className="text-amber-300">{years}y</strong>
        </div>
        <div className="text-fuchsia-300 font-bold">
          Rule of 72 Doubling: ~{doublingYears.toFixed(1)} yrs
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-violet-500/20 bg-[#04030a] shadow-inner w-full flex justify-center">
        <canvas ref={canvasRef} width={520} height={280} className="w-full max-w-lg h-auto block" />
      </div>

      <div className="w-full mt-4 pt-3 border-t border-violet-500/20 grid grid-cols-3 gap-2 text-center text-xs font-mono">
        <div className="p-2 rounded-xl bg-sky-950/30 border border-sky-500/30">
          <span className="text-sky-300 block text-[10px]">Simple Linear</span>
          <span className="text-white font-bold">${Math.round(simpleTotal).toLocaleString()}</span>
        </div>
        <div className="p-2 rounded-xl bg-fuchsia-950/30 border border-fuchsia-500/30">
          <span className="text-fuchsia-300 block text-[10px]">Monthly Compound</span>
          <span className="text-white font-bold">${Math.round(compoundMonthly).toLocaleString()}</span>
        </div>
        <div className="p-2 rounded-xl bg-amber-950/30 border border-amber-500/30">
          <span className="text-amber-300 block text-[10px]">Continuous (Pe^rt)</span>
          <span className="text-white font-bold">${Math.round(continuousTotal).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};
