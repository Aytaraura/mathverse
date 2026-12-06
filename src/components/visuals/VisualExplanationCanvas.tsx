import React, { useState, useEffect } from 'react';
import { VisualModelConfig } from '../../types/visualEngine';
import { MathView } from '../common/MathView';
import { sound } from '../../services/audio';
import { VisualBalanceRenderer } from './VisualBalanceRenderer';
import { VisualIdentityRenderer } from './VisualIdentityRenderer';
import { VisualCylinder3DRenderer } from './VisualCylinder3DRenderer';
import { VisualTangentRenderer } from './VisualTangentRenderer';
import { VisualRiemannRenderer } from './VisualRiemannRenderer';
import { VisualUnitCircleRenderer } from './VisualUnitCircleRenderer';
import { VisualNormalDistRenderer } from './VisualNormalDistRenderer';
import { VisualProjectileRenderer } from './VisualProjectileRenderer';
import { VisualCompoundInterestRenderer } from './VisualCompoundInterestRenderer';
import {
  Play, Pause, SkipBack, SkipForward, RotateCcw, Sliders,
  Globe, AlertTriangle, CheckCircle2, Sparkles, Eye, EyeOff
} from 'lucide-react';

interface VisualExplanationCanvasProps {
  config: VisualModelConfig;
  compact?: boolean;
}

export const VisualExplanationCanvas: React.FC<VisualExplanationCanvasProps> = ({
  config,
  compact = false
}) => {
  const [params, setParams] = useState<Record<string, number>>(config.currentParams);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showMisconception, setShowMisconception] = useState<boolean>(false);
  const [showRealWorld, setShowRealWorld] = useState<boolean>(!compact);

  // Reset state when config changes
  useEffect(() => {
    setParams(config.currentParams);
    setActiveStepIdx(0);
    setIsPlaying(false);
    setShowMisconception(false);
  }, [config.id]);

  // Synchronized Step Auto-Playback
  useEffect(() => {
    if (!isPlaying || config.steps.length === 0) return;
    const timer = setInterval(() => {
      setActiveStepIdx(prev => {
        const next = (prev + 1) % config.steps.length;
        const stepParams = config.steps[next]?.dynamicParams;
        if (stepParams) {
          setParams(curr => ({ ...curr, ...stepParams }));
        }
        return next;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [isPlaying, config.steps]);

  const handleSelectStep = (idx: number) => {
    sound.playClick();
    setIsPlaying(false);
    setActiveStepIdx(idx);
    const stepParams = config.steps[idx]?.dynamicParams;
    if (stepParams) {
      setParams(curr => ({ ...curr, ...stepParams }));
    }
  };

  const handleReset = () => {
    sound.playClick();
    setIsPlaying(false);
    setParams(config.currentParams);
    setActiveStepIdx(0);
    setShowMisconception(false);
  };

  const updateParam = (key: string, value: number) => {
    setIsPlaying(false);
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const activeStep = config.steps[activeStepIdx];

  const renderVisualization = () => {
    switch (config.type) {
      case 'algebra_balance':
        return (
          <VisualBalanceRenderer
            coefficient={params.coefficient ?? 2}
            constantLeft={params.constantLeft ?? 4}
            rightSide={params.rightSide ?? 10}
            activeStep={activeStepIdx + 1}
          />
        );
      case 'algebra_geometric_identity':
        return (
          <VisualIdentityRenderer
            a={params.a ?? 5}
            b={params.b ?? 3}
            showMisconception={showMisconception}
          />
        );
      case 'geometry_3d_solid':
        return (
          <VisualCylinder3DRenderer
            radius={params.radius ?? 3}
            height={params.height ?? 6}
            sliceZ={params.sliceZ ?? 0}
          />
        );
      case 'calculus_tangent_derivative':
        return (
          <VisualTangentRenderer
            probeX={params.probeX ?? 1.5}
            deltaX={params.deltaX ?? 0.8}
            curvature={params.curvature ?? 1}
            activeStep={activeStepIdx + 1}
          />
        );
      case 'calculus_riemann_integral':
        return (
          <VisualRiemannRenderer
            n={params.n ?? 8}
            b={params.b ?? 3}
            rule={params.rule ?? 1}
          />
        );
      case 'trig_unit_circle':
        return (
          <VisualUnitCircleRenderer
            thetaDeg={params.thetaDeg ?? 45}
            amplitude={params.amplitude ?? 1}
          />
        );
      case 'stats_normal_distribution':
        return (
          <VisualNormalDistRenderer
            mean={params.mean ?? 100}
            sd={params.sd ?? 15}
            cutoffX={params.cutoffX ?? 115}
          />
        );
      case 'realworld_projectile':
        return (
          <VisualProjectileRenderer
            angleDeg={params.angleDeg ?? 52}
            velocity={params.velocity ?? 8.8}
            releaseHeight={params.releaseHeight ?? 2.1}
          />
        );
      case 'realworld_compound_interest':
        return (
          <VisualCompoundInterestRenderer
            principal={params.principal ?? 5000}
            ratePct={params.ratePct ?? 8}
            years={params.years ?? 20}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="rounded-3xl bg-[#070514]/95 border border-violet-500/30 p-5 md:p-6 space-y-5 shadow-[0_0_40px_rgba(139,92,246,0.12)] backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-violet-500/20">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 flex items-center gap-1">
              <Sparkles size={11} /> AI Visual Explanation
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-900 text-slate-400 border border-slate-800">
              {config.topic.replace('_', ' ')}
            </span>
          </div>
          <h3 className="text-base md:text-lg font-black text-white">{config.title}</h3>
          <p className="text-xs text-slate-400">{config.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {config.misconception && (
            <button
              onClick={() => {
                sound.playClick();
                setShowMisconception(!showMisconception);
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 ${
                showMisconception
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-rose-500/40'
              }`}
            >
              <AlertTriangle size={13} />
              <span>{showMisconception ? 'Hide Error Comparison' : 'Compare Mistake vs Correct'}</span>
            </button>
          )}
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            title="Reset Visual Parameters"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Main Interactive Visual Viewport */}
      {renderVisualization()}

      {/* Parameter Sliders */}
      {config.params.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-violet-500/20 space-y-3">
          <div className="text-[11px] font-bold text-violet-300 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders size={13} /> Interactive Parameter Controls (Drag to Observe Live Changes)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {config.params.map(p => (
              <div key={p.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">{p.label}</span>
                  <span className="font-mono font-bold text-fuchsia-300">
                    {params[p.key] ?? p.defaultVal} {p.unit || ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={p.min}
                  max={p.max}
                  step={p.step}
                  value={params[p.key] ?? p.defaultVal}
                  onChange={e => updateParam(p.key, parseFloat(e.target.value))}
                  className="w-full accent-fuchsia-500 cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Synchronized Step-by-Step Animated Walkthrough */}
      {config.steps.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-violet-500/20 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              Synchronized Step-by-Step Walkthrough ({activeStepIdx + 1}/{config.steps.length})
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleSelectStep(Math.max(0, activeStepIdx - 1))}
                disabled={activeStepIdx === 0}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40"
              >
                <SkipBack size={13} />
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  setIsPlaying(!isPlaying);
                }}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 border transition-all ${
                  isPlaying
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-violet-600 text-white border-violet-400'
                }`}
              >
                {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                <span>{isPlaying ? 'Pause' : 'Animate Steps'}</span>
              </button>
              <button
                onClick={() => handleSelectStep((activeStepIdx + 1) % config.steps.length)}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              >
                <SkipForward size={13} />
              </button>
            </div>
          </div>

          {/* Step Selector Pills */}
          <div className="flex flex-wrap gap-1.5">
            {config.steps.map((st, idx) => (
              <button
                key={st.stepNumber}
                onClick={() => handleSelectStep(idx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                  idx === activeStepIdx
                    ? 'bg-violet-600/30 text-white border-violet-400'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                Step {st.stepNumber}: {st.title}
              </button>
            ))}
          </div>

          {/* Active Step Card */}
          {activeStep && (
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-violet-500/30 space-y-2 animate-fadeIn">
              <div className="text-xs font-bold text-white">{activeStep.title}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{activeStep.description}</p>
              <div className="p-2 bg-slate-950 rounded-lg border border-slate-800 text-center">
                <MathView math={activeStep.mathLatex} block />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Visual Comparison: Correct vs Incorrect Solution */}
      {showMisconception && config.misconception && (
        <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/40 space-y-3 animate-fadeIn">
          <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
            <AlertTriangle size={14} /> Common Pitfall: {config.misconception.title}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 space-y-1">
              <span className="text-[10px] font-bold uppercase text-rose-400">Incorrect Approach</span>
              <MathView math={config.misconception.wrongMath} block />
            </div>
            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-1">
              <span className="text-[10px] font-bold uppercase text-emerald-400 flex items-center gap-1">
                <CheckCircle2 size={11} /> Mathematically Verified
              </span>
              <MathView math={config.misconception.correctMath} block />
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{config.misconception.explanation}</p>
        </div>
      )}

      {/* Real-World Application Section */}
      {config.realWorld && (
        <div className="rounded-2xl bg-emerald-950/20 border border-emerald-500/30 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <Globe size={14} /> Real-World Application: {config.realWorld.field}
            </span>
            <button
              onClick={() => setShowRealWorld(!showRealWorld)}
              className="text-[11px] text-emerald-400 hover:text-emerald-200 flex items-center gap-1"
            >
              {showRealWorld ? <EyeOff size={12} /> : <Eye size={12} />}
              <span>{showRealWorld ? 'Collapse' : 'Expand'}</span>
            </button>
          </div>
          {showRealWorld && (
            <div className="space-y-2 pt-1 animate-fadeIn">
              <div className="text-xs font-bold text-white">{config.realWorld.headline}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{config.realWorld.story}</p>
              <div className="p-2 bg-slate-950/80 rounded-xl border border-emerald-500/20 text-center">
                <MathView math={config.realWorld.latexFormulation} block />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
