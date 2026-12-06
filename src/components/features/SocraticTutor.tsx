import React, { useState, useRef, useEffect } from 'react';
import { sound } from '../../services/audio';
import { MathView } from '../common/MathView';
import { VisualExplanationCanvas } from '../visuals/VisualExplanationCanvas';
import {
  generateSocraticResponse,
  SocraticContext,
  StudentLevel,
  TeachingStyle
} from '../../services/socraticEngine';
import { VisualModelConfig } from '../../types/visualEngine';
import {
  Bot, Send, Sparkles, RefreshCw, Lightbulb, Compass,
  GraduationCap, Brain, Eye, EyeOff, Globe, HelpCircle, CheckCircle2
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'tutor' | 'student';
  text: string;
  latex?: string;
  steps?: { label: string; content: string; latex?: string }[];
  guidingQuestion?: string;
  progressiveHints?: string[];
  analogy?: string;
  interdisciplinaryLink?: string;
  visualModel?: VisualModelConfig;
  detectedIntent?: string;
  timestamp: Date;
}

const INITIAL_CONTEXT: SocraticContext = {
  activeDiscipline: 'mathematics',
  activeTopic: 'Foundational Inquiry',
  studentLevel: 'intermediate',
  teachingStyle: 'balanced',
  turnCount: 0,
  strengths: [],
  knowledgeGaps: []
};

const CROSS_DISCIPLINARY_PROMPTS = [
  { label: 'Calculus: Derivatives', query: 'Why does the derivative equal 0 at the peak of a curve?' },
  { label: 'Algebra: (a+b)²', query: 'Why is (a+b)^2 not equal to a^2 + b^2?' },
  { label: 'Olympiad Proofs', query: 'Teach me how invariants work in Olympiad math' },
  { label: 'Physics: Projectiles', query: 'Explain horizontal vs vertical motion in projectile physics' },
  { label: 'Chemistry: pH & Logs', query: 'How does stoichiometry and the pH logarithmic scale work?' },
  { label: 'Biology: Genetics', query: 'Explain DNA transcription and Mendelian genetics probability' },
  { label: 'English: Thesis', query: 'How do I write a strong analytical essay thesis?' },
  { label: 'CS: Big-O & Binary Search', query: 'Why is Binary Search O(log n) in computer science?' }
];

export const SocraticTutor: React.FC = () => {
  const [context, setContext] = useState<SocraticContext>(INITIAL_CONTEXT);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm_init',
      sender: 'tutor',
      text: "Welcome to **THEOREM**. I am **Socratic AI**, your personal adaptive tutor.\n\nInstead of simply handing out answers, I reason through problems *with* you—adapting to your pace across **Mathematics, Physics, Chemistry, Biology, Earth Science, English, and Computer Science**. Ask a question, share what you've tried, or tell me if you're stuck.",
      guidingQuestion: 'What concept, problem, or big question would you like to explore together today?',
      timestamp: new Date()
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [expandedVisuals, setExpandedVisuals] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = (textToSend?: string) => {
    const text = (textToSend ?? inputValue).trim();
    if (!text || isTyping) return;

    sound.playClick();
    const studentMsg: ChatMessage = {
      id: `s_${Date.now()}`,
      sender: 'student',
      text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, studentMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateSocraticResponse(text, context);
      setContext(reply.updatedContext);

      const tutorMsg: ChatMessage = {
        id: `t_${Date.now()}`,
        sender: 'tutor',
        text: reply.text,
        latex: reply.latex,
        steps: reply.steps,
        guidingQuestion: reply.guidingQuestion,
        progressiveHints: reply.progressiveHints,
        analogy: reply.analogy,
        interdisciplinaryLink: reply.interdisciplinaryLink,
        visualModel: reply.visualModel,
        detectedIntent: reply.detectedIntent,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, tutorMsg]);
      setIsTyping(false);
      sound.playSuccess();
    }, 400);
  };

  const clearChat = () => {
    sound.playClick();
    setContext(INITIAL_CONTEXT);
    setRevealedHints({});
    setExpandedVisuals({});
    setMessages([
      {
        id: `m_reset_${Date.now()}`,
        sender: 'tutor',
        text: "Conversation reset. Our slate is clean—what subject or problem shall we tackle next?",
        timestamp: new Date()
      }
    ]);
  };

  const revealNextHint = (msgId: string, max: number) => {
    sound.playClick();
    setRevealedHints(prev => ({
      ...prev,
      [msgId]: Math.min((prev[msgId] || 0) + 1, max)
    }));
  };

  return (
    <div className="space-y-6 py-4 animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-[#070514] via-[#150b33]/75 to-[#070514] border border-violet-500/25 shadow-[0_0_50px_rgba(139,92,246,0.14)] backdrop-blur-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30 flex items-center gap-1.5">
              <Brain size={14} /> Socratic AI • Personal Tutor of THEOREM
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Adaptive • Multi-Disciplinary
            </span>
          </div>
          <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight font-cinzel">
            Socratic AI Mentor
          </h1>
          <p className="text-slate-300 text-xs md:text-sm max-w-2xl">
            Articulate, context-aware tutoring across Mathematics, Sciences, English, and Computer Science—built to cultivate independent thinkers.
          </p>
        </div>

        {/* Adaptive Teaching & Level Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-950/90 border border-violet-500/30 p-1 rounded-xl text-xs">
            <span className="text-[10px] font-bold text-slate-400 px-2 uppercase">Level:</span>
            {(['beginner', 'intermediate', 'advanced'] as StudentLevel[]).map(lvl => (
              <button
                key={lvl}
                onClick={() => {
                  sound.playClick();
                  setContext(prev => ({ ...prev, studentLevel: lvl }));
                }}
                className={`px-2.5 py-1 rounded-lg font-bold capitalize transition-all ${
                  context.studentLevel === lvl
                    ? 'bg-violet-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-slate-950/90 border border-violet-500/30 p-1 rounded-xl text-xs">
            <span className="text-[10px] font-bold text-slate-400 px-2 uppercase">Style:</span>
            {(['socratic', 'balanced', 'direct'] as TeachingStyle[]).map(st => (
              <button
                key={st}
                onClick={() => {
                  sound.playClick();
                  setContext(prev => ({ ...prev, teachingStyle: st }));
                }}
                className={`px-2.5 py-1 rounded-lg font-bold capitalize transition-all ${
                  context.teachingStyle === st
                    ? 'bg-fuchsia-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={clearChat}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Context Memory Bar */}
      <div className="px-5 py-3 rounded-2xl bg-[#070514]/90 border border-violet-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-slate-400">
            Discipline: <strong className="text-fuchsia-300 uppercase">{context.activeDiscipline.replace('_', ' ')}</strong>
          </span>
          <span className="text-slate-400">
            Active Focus: <strong className="text-white">{context.activeTopic}</strong>
          </span>
          <span className="text-slate-400 font-mono">
            Turns: <strong className="text-amber-300">{context.turnCount}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {context.strengths.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] flex items-center gap-1">
              <CheckCircle2 size={11} /> Strengths: {context.strengths.length}
            </span>
          )}
          {context.knowledgeGaps.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px]">
              Reviewing: {context.knowledgeGaps[context.knowledgeGaps.length - 1]}
            </span>
          )}
        </div>
      </div>

      {/* Main Grid: Conversation + Cross-Disciplinary Quick Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chat Stream */}
        <div className="lg:col-span-3 rounded-3xl bg-[#070514]/90 border border-violet-500/25 shadow-2xl flex flex-col h-[650px] overflow-hidden backdrop-blur-xl">
          <div className="flex-1 p-5 md:p-6 overflow-y-auto space-y-5 custom-scrollbar">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'tutor' && (
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-fuchsia-600/20 mt-1">
                    <Bot size={18} />
                  </div>
                )}

                <div
                  className={`max-w-2xl p-5 rounded-3xl space-y-3 ${
                    msg.sender === 'student'
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-tr-sm shadow-md'
                      : 'bg-slate-950/90 border border-violet-500/25 text-slate-200 rounded-tl-sm shadow-lg'
                  }`}
                >
                  {/* Prose */}
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </div>

                  {/* Key Formula */}
                  {msg.latex && (
                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-violet-500/30 text-center overflow-x-auto">
                      <MathView math={msg.latex} block />
                    </div>
                  )}

                  {/* Analogy */}
                  {msg.analogy && (
                    <div className="p-3 rounded-2xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
                      <strong className="text-amber-300 uppercase tracking-wider text-[10px] block mb-1">
                        Intuitive Analogy
                      </strong>
                      {msg.analogy}
                    </div>
                  )}

                  {/* Reasoning Steps */}
                  {msg.steps && msg.steps.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-800">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300 block">
                        Logical Reasoning Steps
                      </span>
                      {msg.steps.map((st, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-xs space-y-1">
                          <div className="font-bold text-violet-300">{st.label}</div>
                          <div className="text-slate-300">{st.content}</div>
                          {st.latex && (
                            <div className="pt-1 overflow-x-auto">
                              <MathView math={st.latex} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interdisciplinary Link */}
                  {msg.interdisciplinaryLink && (
                    <div className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-200 leading-relaxed flex items-start gap-2">
                      <Globe size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-emerald-300 uppercase tracking-wider text-[10px] block mb-0.5">
                          Cross-Disciplinary Connection
                        </strong>
                        {msg.interdisciplinaryLink}
                      </div>
                    </div>
                  )}

                  {/* Socratic Guiding Question */}
                  {msg.guidingQuestion && (
                    <div className="p-3.5 rounded-2xl bg-fuchsia-950/30 border border-fuchsia-500/40 text-xs text-fuchsia-100 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-300 flex items-center gap-1">
                        <HelpCircle size={12} /> Think Through This
                      </span>
                      <p className="font-medium leading-relaxed">{msg.guidingQuestion}</p>
                    </div>
                  )}

                  {/* Progressive Hints */}
                  {msg.progressiveHints && msg.progressiveHints.length > 0 && (
                    <div className="pt-2 border-t border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                          <Lightbulb size={12} /> Progressive Hints ({revealedHints[msg.id] || 0}/{msg.progressiveHints.length})
                        </span>
                        {(revealedHints[msg.id] || 0) < msg.progressiveHints.length && (
                          <button
                            onClick={() => revealNextHint(msg.id, msg.progressiveHints!.length)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-bold"
                          >
                            Reveal Hint {(revealedHints[msg.id] || 0) + 1}
                          </button>
                        )}
                      </div>
                      {(revealedHints[msg.id] || 0) > 0 && (
                        <div className="space-y-1.5">
                          {msg.progressiveHints.slice(0, revealedHints[msg.id]).map((h, i) => (
                            <div key={i} className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-800/40 text-xs text-amber-200">
                              <strong>Hint {i + 1}:</strong> {h}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Optional Interactive Visual Model */}
                  {msg.visualModel && (
                    <div className="pt-2 border-t border-violet-500/20 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-fuchsia-300 uppercase tracking-wider flex items-center gap-1">
                          <Sparkles size={12} /> Interactive Visual Available
                        </span>
                        <button
                          onClick={() => {
                            sound.playClick();
                            setExpandedVisuals(prev => ({ ...prev, [msg.id]: !prev[msg.id] }));
                          }}
                          className="px-2.5 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-500/40 text-fuchsia-200 text-[11px] font-bold flex items-center gap-1"
                        >
                          {expandedVisuals[msg.id] ? <EyeOff size={11} /> : <Eye size={11} />}
                          <span>{expandedVisuals[msg.id] ? 'Hide Visual' : 'Open Interactive Visual'}</span>
                        </button>
                      </div>
                      {expandedVisuals[msg.id] && (
                        <VisualExplanationCanvas config={msg.visualModel} compact />
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-fuchsia-300 font-semibold p-2">
                <Sparkles size={14} className="animate-spin" />
                <span>Socratic AI is reasoning through your question...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <div className="p-4 bg-slate-950/90 border-t border-violet-500/20 flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') sendMessage();
              }}
              placeholder="Ask anything, answer Socratic AI's question, or say 'I'm confused'..."
              className="flex-1 bg-slate-900 border border-violet-500/30 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
            />
            <button
              onClick={() => sendMessage()}
              disabled={!inputValue.trim() || isTyping}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-fuchsia-600/25"
            >
              <span>Send</span>
              <Send size={14} />
            </button>
          </div>
        </div>

        {/* Cross-Disciplinary Quick Prompts */}
        <div className="space-y-4">
          <div className="p-5 rounded-3xl bg-[#070514]/90 border border-violet-500/25 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-400 flex items-center gap-1.5">
              <Compass size={12} /> Cross-Disciplinary Explorations
            </span>
            <div className="space-y-2">
              {CROSS_DISCIPLINARY_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => sendMessage(item.query)}
                  className="w-full text-left p-3 rounded-2xl bg-slate-950/80 hover:bg-violet-950/40 border border-slate-800 hover:border-violet-500/40 transition-all space-y-0.5"
                >
                  <span className="text-[10px] font-bold text-violet-300 uppercase block">{item.label}</span>
                  <span className="text-xs text-slate-300 leading-snug block">"{item.query}"</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
