import React, { useState } from 'react';
import { VisualModelConfig } from '../../types/visualEngine';
import { PRESET_VISUAL_MODELS, matchVisualModelFromPrompt } from '../../services/visualExplanationService';
import { VisualExplanationCanvas } from '../visuals/VisualExplanationCanvas';
import { sound } from '../../services/audio';
import { Sparkles, Search, Bot, Layers, Compass, Activity, Globe } from 'lucide-react';

interface VisualLearningStudioProps {
  onAskAI?: (prompt: string) => void;
}

export const VisualLearningStudio: React.FC<VisualLearningStudioProps> = ({ onAskAI }) => {
  const [activeModel, setActiveModel] = useState<VisualModelConfig>(PRESET_VISUAL_MODELS[0]);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [promptQuery, setPromptQuery] = useState<string>('');

  const handleAnalyzePrompt = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!promptQuery.trim()) return;
    sound.playSuccess();
    const matched = matchVisualModelFromPrompt(promptQuery);
    setActiveModel(matched);
    setTopicFilter('all');
  };

  const filteredModels = PRESET_VISUAL_MODELS.filter(
    m => topicFilter === 'all' || m.topic === topicFilter
  );

  return (
    <div className="space-y-6 py-4 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-[#070514] via-[#170b36]/75 to-[#070514] border border-violet-500/25 p-8 backdrop-blur-2xl shadow-[0_0_50px_rgba(139,92,246,0.15)] overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-fuchsia-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-xs font-bold border border-fuchsia-500/30">
            <Sparkles size={14} className="animate-pulse" /> AI-Powered Visual Learning & Explanation Engine
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight font-cinzel">
            Interactive Visual Math Studio
          </h1>

          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Type any mathematical concept or problem below to automatically generate an interactive 2D/3D visual model, synchronized step-by-step animation, real-world story, and mistake-vs-correct comparison.
          </p>

          {/* Natural Language Visual Generator Input */}
          <form onSubmit={handleAnalyzePrompt} className="flex flex-col sm:flex-row gap-2 pt-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-4 top-3.5 text-slate-400" />
              <input
                type="text"
                value={promptQuery}
                onChange={e => setPromptQuery(e.target.value)}
                placeholder='Try: "NBA basketball shot", "Why is (a+b)^2 not a^2+b^2?", "Riemann sum", "3D cylinder volume"...'
                className="w-full bg-slate-950/90 border border-violet-500/30 rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold text-xs shadow-lg shadow-fuchsia-600/25 transition-all flex items-center justify-center gap-2 shrink-0"
            >
              <Sparkles size={15} />
              <span>Generate Visual Model</span>
            </button>
          </form>
        </div>
      </div>

      {/* Topic Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Visuals' },
            { id: 'algebra', label: 'Algebra' },
            { id: 'geometry', label: '3D Geometry' },
            { id: 'calculus', label: 'Calculus' },
            { id: 'trigonometry', label: 'Trigonometry' },
            { id: 'statistics', label: 'Statistics' },
            { id: 'physics_realworld', label: 'Real-World Physics & Finance' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                sound.playClick();
                setTopicFilter(tab.id);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                topicFilter === tab.id
                  ? 'bg-violet-600 text-white border-violet-400 shadow-md shadow-violet-600/25'
                  : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {onAskAI && (
          <button
            onClick={() => onAskAI(activeModel.title)}
            className="px-4 py-2 rounded-xl bg-slate-900 border border-fuchsia-500/40 text-fuchsia-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <Bot size={14} />
            <span>Discuss "{activeModel.title.split(':')[0]}" with Hypatia AI</span>
          </button>
        )}
      </div>

      {/* Main Split View: Model Selector + Live Visual Explanation Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1 block">
            Interactive Visual Modules ({filteredModels.length})
          </span>
          <div className="space-y-2 max-h-[720px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredModels.map(model => {
              const isSelected = model.id === activeModel.id;
              return (
                <button
                  key={model.id}
                  onClick={() => {
                    sound.playClick();
                    setActiveModel(model);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all space-y-1 ${
                    isSelected
                      ? 'bg-violet-600/20 border-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/10'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-violet-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-400">
                      {model.topic.replace('_', ' ')}
                    </span>
                    {model.realWorld && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                        {model.realWorld.field.split('&')[0].trim()}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold text-white">{model.title}</div>
                  <div className="text-[11px] text-slate-400 line-clamp-2">{model.subtitle}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8">
          <VisualExplanationCanvas config={activeModel} />
        </div>
      </div>
    </div>
  );
};
