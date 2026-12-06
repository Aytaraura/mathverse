import React, { useState } from 'react';

interface VisualIdentityProps {
  a: number;
  b: number;
  showMisconception?: boolean;
}

export const VisualIdentityRenderer: React.FC<VisualIdentityProps> = ({
  a,
  b,
  showMisconception = false
}) => {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  const totalSide = a + b;
  const aScale = (a / totalSide) * 260;
  const bScale = (b / totalSide) * 260;

  const aSquared = (a * a).toFixed(1);
  const bSquared = (b * b).toFixed(1);
  const ab = (a * b).toFixed(1);
  const totalArea = (totalSide * totalSide).toFixed(1);

  return (
    <div className="w-full bg-[#080614] border border-violet-500/20 rounded-2xl p-6 flex flex-col items-center select-none overflow-hidden relative">
      <div className="flex flex-wrap items-center justify-between w-full text-xs font-mono mb-4 text-slate-300">
        <div>
          Side Length: <strong className="text-white">(a + b) = {totalSide.toFixed(1)}</strong> | Total Area: <strong className="text-fuchsia-400">{totalArea}</strong>
        </div>
        <div className="text-[11px] text-slate-400">
          Hover over regions to inspect individual sub-areas
        </div>
      </div>

      {/* SVG Geometric Area Proof */}
      <svg viewBox="0 0 320 320" className="w-full max-w-sm h-auto">
        {/* Outer Square Border */}
        <rect x="30" y="30" width="260" height="260" fill="none" stroke="#6b21a8" strokeWidth="2" rx="4" />

        {/* Region 1: a^2 (Top-Left Large Square) */}
        <g 
          onMouseEnter={() => setHoveredRegion('a2')} 
          onMouseLeave={() => setHoveredRegion(null)}
          className="cursor-pointer transition-opacity"
        >
          <rect
            x="30"
            y="30"
            width={aScale}
            height={aScale}
            fill="#7c3aed"
            fillOpacity={hoveredRegion === 'a2' ? 0.9 : 0.65}
            stroke="#a78bfa"
            strokeWidth="2"
          />
          <text
            x={30 + aScale / 2}
            y={30 + aScale / 2 - 4}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="14"
            fontWeight="bold"
          >
            a²
          </text>
          <text
            x={30 + aScale / 2}
            y={30 + aScale / 2 + 12}
            textAnchor="middle"
            fill="#e9d5ff"
            fontSize="10"
            fontFamily="monospace"
          >
            {aSquared}
          </text>
        </g>

        {/* Region 2: ab (Top-Right Rectangle) */}
        <g 
          onMouseEnter={() => setHoveredRegion('ab1')} 
          onMouseLeave={() => setHoveredRegion(null)}
          className={`cursor-pointer transition-opacity ${showMisconception ? 'opacity-20' : ''}`}
        >
          <rect
            x={30 + aScale}
            y="30"
            width={bScale}
            height={aScale}
            fill="#d946ef"
            fillOpacity={hoveredRegion === 'ab1' ? 0.9 : 0.65}
            stroke="#f472b6"
            strokeWidth="2"
          />
          <text
            x={30 + aScale + bScale / 2}
            y={30 + aScale / 2 - 4}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="13"
            fontWeight="bold"
          >
            ab
          </text>
          <text
            x={30 + aScale + bScale / 2}
            y={30 + aScale / 2 + 12}
            textAnchor="middle"
            fill="#fce7f3"
            fontSize="9"
            fontFamily="monospace"
          >
            {ab}
          </text>
        </g>

        {/* Region 3: ab (Bottom-Left Rectangle) */}
        <g 
          onMouseEnter={() => setHoveredRegion('ab2')} 
          onMouseLeave={() => setHoveredRegion(null)}
          className={`cursor-pointer transition-opacity ${showMisconception ? 'opacity-20' : ''}`}
        >
          <rect
            x="30"
            y={30 + aScale}
            width={aScale}
            height={bScale}
            fill="#ec4899"
            fillOpacity={hoveredRegion === 'ab2' ? 0.9 : 0.65}
            stroke="#f472b6"
            strokeWidth="2"
          />
          <text
            x={30 + aScale / 2}
            y={30 + aScale + bScale / 2 - 4}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="13"
            fontWeight="bold"
          >
            ab
          </text>
          <text
            x={30 + aScale / 2}
            y={30 + aScale + bScale / 2 + 12}
            textAnchor="middle"
            fill="#fce7f3"
            fontSize="9"
            fontFamily="monospace"
          >
            {ab}
          </text>
        </g>

        {/* Region 4: b^2 (Bottom-Right Small Square) */}
        <g 
          onMouseEnter={() => setHoveredRegion('b2')} 
          onMouseLeave={() => setHoveredRegion(null)}
          className="cursor-pointer transition-opacity"
        >
          <rect
            x={30 + aScale}
            y={30 + aScale}
            width={bScale}
            height={bScale}
            fill="#f59e0b"
            fillOpacity={hoveredRegion === 'b2' ? 0.9 : 0.65}
            stroke="#fde047"
            strokeWidth="2"
          />
          <text
            x={30 + aScale + bScale / 2}
            y={30 + aScale + bScale / 2 - 4}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="12"
            fontWeight="bold"
          >
            b²
          </text>
          <text
            x={30 + aScale + bScale / 2}
            y={30 + aScale + bScale / 2 + 10}
            textAnchor="middle"
            fill="#fef08a"
            fontSize="8"
            fontFamily="monospace"
          >
            {bSquared}
          </text>
        </g>

        {/* Dimension Labels */}
        <text x={30 + aScale / 2} y="22" textAnchor="middle" fill="#c084fc" fontSize="12" fontWeight="bold">a = {a}</text>
        <text x={30 + aScale + bScale / 2} y="22" textAnchor="middle" fill="#f472b6" fontSize="12" fontWeight="bold">b = {b}</text>
        <text x="20" y={30 + aScale / 2} textAnchor="middle" fill="#c084fc" fontSize="12" fontWeight="bold">a</text>
        <text x="20" y={30 + aScale + bScale / 2} textAnchor="middle" fill="#f472b6" fontSize="12" fontWeight="bold">b</text>
      </svg>

      {/* Misconception Warning Banner if active */}
      {showMisconception && (
        <div className="w-full mt-3 p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-center justify-between">
          <span>❌ Missing 2ab: Without the two pink rectangles (2 × {ab} = {(2 * a * b).toFixed(1)}), a giant hole is left in the area!</span>
        </div>
      )}

      {/* Formula Summary Breakdown */}
      <div className="w-full mt-4 pt-3 border-t border-violet-500/20 grid grid-cols-4 gap-2 text-center text-xs font-mono">
        <div className="p-2 rounded-lg bg-violet-950/40 border border-violet-500/30">
          <span className="text-violet-300 block text-[10px]">a²</span>
          <span className="text-white font-bold">{aSquared}</span>
        </div>
        <div className="p-2 rounded-lg bg-fuchsia-950/40 border border-fuchsia-500/30">
          <span className="text-fuchsia-300 block text-[10px]">ab</span>
          <span className="text-white font-bold">{ab}</span>
        </div>
        <div className="p-2 rounded-lg bg-pink-950/40 border border-pink-500/30">
          <span className="text-pink-300 block text-[10px]">ab</span>
          <span className="text-white font-bold">{ab}</span>
        </div>
        <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-500/30">
          <span className="text-amber-300 block text-[10px]">b²</span>
          <span className="text-white font-bold">{bSquared}</span>
        </div>
      </div>
    </div>
  );
};
