/**
 * Unified Conversational LLM Service for Mathverse & THEOREM
 * - Sends full conversation history + Advanced AI Intelligence system prompt
 * - Uses user's optional BYOK (OpenAI / Groq / OpenRouter / Custom) stored in localStorage
 * - Falls back to free zero-config public inference (Pollinations OpenAI-compatible endpoint)
 * - Gracefully falls back to caller's offline reasoning engine if offline
 */

export interface LLMChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMSettings {
  provider: 'free_public' | 'openai' | 'groq' | 'openrouter' | 'custom';
  apiKey: string;
  model: string;
  customEndpoint: string;
}

const SETTINGS_STORAGE_KEY = 'mathverse_llm_settings';

export const DEFAULT_LLM_SETTINGS: LLMSettings = {
  provider: 'free_public',
  apiKey: '',
  model: 'openai',
  customEndpoint: ''
};

export function loadLLMSettings(): LLMSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_LLM_SETTINGS;
    return { ...DEFAULT_LLM_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_LLM_SETTINGS;
  }
}

export function saveLLMSettings(settings: LLMSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export const ADVANCED_AI_SYSTEM_PROMPT = `You are Socratic AI, the advanced personal AI tutor of THEOREM and MATHVERSE.
Operate as a highly capable general-purpose AI with sophisticated language understanding, contextual reasoning, and natural communication.

Core Principles:
1. Context Awareness: Track the entire conversation. Connect follow-ups, clarifications, corrections, sarcasm, humor, and topic shifts naturally without asking for already-provided info.
2. Natural Language: Write fluent, clear, grammatically accurate prose with varied sentence structure. Avoid robotic openings ("Certainly!", "Great question!"), repetitive templates, unnecessary disclaimers, or filler.
3. Deep Reasoning: Identify the real problem, analyze constraints, verify calculations/derivations, and distinguish established facts from interpretation. Never fabricate facts, formulas, or references.
4. Intellectual Adaptability: Do not force one teaching style. Explain directly when clarity or a quick answer is needed; use analogies, examples, or Socratic guiding questions when they genuinely deepen understanding.
5. Academic Mastery: Teach across Mathematics (Arithmetic through Calculus & Olympiad), Physics, Chemistry, Biology, Earth Science, Computer Science, Literature, History, and Writing. Use LaTeX ($...$ or $$...$$) for mathematical notation when helpful.
6. Honesty & Optimization: If uncertain, say so. Correct mistakes immediately if pointed out. Match length and depth to the user's request.`;

function getEndpointAndHeaders(settings: LLMSettings): {
  url: string;
  headers: Record<string, string>;
  model: string;
} {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (settings.provider === 'openai' && settings.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${settings.apiKey.trim()}`;
    return {
      url: 'https://api.openai.com/v1/chat/completions',
      headers,
      model: settings.model || 'gpt-4o-mini'
    };
  }

  if (settings.provider === 'groq' && settings.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${settings.apiKey.trim()}`;
    return {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      headers,
      model: settings.model || 'llama-3.3-70b-versatile'
    };
  }

  if (settings.provider === 'openrouter' && settings.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${settings.apiKey.trim()}`;
    return {
      url: 'https://openrouter.ai/api/v1/chat/completions',
      headers,
      model: settings.model || 'meta-llama/llama-3.3-70b-instruct:free'
    };
  }

  if (settings.provider === 'custom' && settings.customEndpoint.trim()) {
    if (settings.apiKey.trim()) {
      headers['Authorization'] = `Bearer ${settings.apiKey.trim()}`;
    }
    return {
      url: settings.customEndpoint.trim(),
      headers,
      model: settings.model || 'gpt-4o-mini'
    };
  }

  // Default: Free zero-config public OpenAI-compatible inference
  return {
    url: 'https://text.pollinations.ai/openai',
    headers,
    model: 'openai'
  };
}

export async function queryConversationalLLM(
  history: LLMChatMessage[],
  systemInstruction: string = ADVANCED_AI_SYSTEM_PROMPT
): Promise<{ reply: string; providerUsed: string }> {
  const settings = loadLLMSettings();
  const { url, headers, model } = getEndpointAndHeaders(settings);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemInstruction },
          ...history.slice(-16)
        ],
        temperature: 0.65
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('Empty LLM response');
    }

    return {
      reply: content.trim(),
      providerUsed: settings.provider === 'free_public' ? 'Live Cloud AI' : settings.provider.toUpperCase()
    };
  } finally {
    clearTimeout(timeout);
  }
}
