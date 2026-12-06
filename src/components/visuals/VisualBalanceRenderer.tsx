import React from 'react';

interface VisualBalanceProps {
  coefficient: number; // number of x boxes
  constantLeft: number; // constant on left pan
  rightSide: number; // total units on right pan
  activeStep?: number;
}

export const VisualBalanceRenderer: React.FC<VisualBalanceProps> = ({
  coefficient,
  constantLeft,
  rightSide,
  activeStep = 1
}) => {
  // If x = (rightSide - constantLeft) / coefficient
  const computedX = coefficient > 0 ? (rightSide - constantLeft) / coefficient : 0;
  
  // Calculate tilt angle for balance beam (0 if balanced)
  const leftWeight = coefficient * computedX + constantLeft;
  const rightWeight = rightSide;
  const diff = leftWeight - rightWeight;
  const tiltDeg = Math.max(-12, Math.min(12, diff * 1.5));

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden relative">
      <div className="absolute top-3 left-4 text-xs font-mono text-slate-400">
        Left Pan: <strong className="text-fuchsia-400">{coefficient}x + {constantLeft}</strong> | Right Pan: <strong className="text-amber-400">{rightSide}</strong>
      </div>

      {computedX > 0 && (
        <div className="absolute top-3 right-4 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono font-bold animate-pulse">
          x = {computedX.toFixed(1)}
        </div>
      )}

      {/* SVG Balance Scale */}
      <svg viewBox="0 0 500 280" className="w-full max-w-lg h-auto mt-6">
        {/* Fulcrum Stand */}
        <polygon points="250,110 225,230 275,230" fill="#1e163b" stroke="#8b5cf6" strokeWidth="2.5" />
        <rect x="180" y="230" width="140" height="14" rx="4" fill="#140f2d" stroke="#8b5cf6" strokeWidth="2" />
        {/* Center Pivot Pin */}
        <circle cx="250" cy="110" r="9" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />

        {/* Rotating Beam Group */}
        <g transform={`rotate(${tiltDeg}, 250, 110)`}>
          {/* Main Horizontal Beam */}
          <rect x="70" y="106" width="360" height="8" rx="4" fill="#a78bfa" stroke="#d946ef" strokeWidth="1.5" />
          <circle cx="90" cy="110" r="5" fill="#f59e0b" />
          <circle cx="410" cy="110" r="5" fill="#f59e0b" />

          {/* Left Pan Chains & Pan */}
          <line x1="90" y1="110" x2="65" y2="175" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="90" y1="110" x2="115" y2="175" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Left Pan Dish */}
          <path d="M 50 175 Q 90 190 130 175 Z" fill="#2e1065" stroke="#c084fc" strokeWidth="2" />

          {/* Left Pan Contents (x boxes in cyan/violet, units in amber) */}
          <g transform="translate(60, 140)">
            {/* Mystery x boxes */}
            {Array.from({ length: Math.min(coefficient, 5) }).map((_, i) => (
              <g key={`x-${i}`} transform={`translate(${i * 14}, 0)`}>
                <rect x="0" y="10" width="16" height="22" rx="3" fill="#8b5cf6" stroke="#c084fc" strokeWidth="1.5" />
                <text x="8" y="25" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">x</text>
              </g>
            ))}

            {/* Left constant unit weights */}
            {Array.from({ length: Math.min(constantLeft, 8) }).map((_, i) => (
              <g key={`cl-${i}`} transform={`translate(${(i % 4) * 12}, ${Math.floor(i / 4) * -12})`}>
                <circle cx="6" cy="30" r="5" fill="#f59e0b" stroke="#fbbf24" strokeWidth="1" />
                <text x="6" y="33" textAnchor="middle" fill="#000000" fontSize="7" fontWeight="bold">1</text>
              </g>
            ))}
          </g>

          {/* Right Pan Chains & Pan */}
          <line x1="410" y1="110" x2="385" y2="175" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="410" y1="110" x2="435" y2="175" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Right Pan Dish */}
          <path d="M 370 175 Q 410 190 450 175 Z" fill="#2e1065" stroke="#c084fc" strokeWidth="2" />

          {/* Right Pan Contents (unit weights) */}
          <g transform="translate(380, 135)">
            {Array.from({ length: Math.min(rightSide, 15) }).map((_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              return (
                <g key={`cr-${i}`} transform={`translate(${col * 11}, ${row * -11})`}>
                  <circle cx="6" cy="32" r="5" fill="#f59e0b" stroke="#fbbf24" strokeWidth="1" />
                  <text x="6" y="35" textAnchor="middle" fill="#000000" fontSize="7" fontWeight="bold">1</text>
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {/* Interactive Status Footer */}
      <div className="w-full mt-2 pt-3 border-t border-violet-500/20 flex flex-wrap items-center justify-between text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>Scale Equilibrium: <strong>{Math.abs(diff) < 0.01 ? 'Perfect Horizontal Balance' : 'Unbalanced'}</strong></span>
        </div>
        <div className="text-[11px] text-fuchsia-300 font-mono">
          Each Mystery Box (x) weighs exactly <strong>{computedX.toFixed(2)}</strong> units
        </div>
      </div>
    </div>
  );
};
