/**
 * Official Google Gemini API Streaming & Fallback Service
 * Verified against ai.google.dev/gemini-api/docs/models & rate-limits:
 * - Primary Free-Tier Model: gemini-3.8-flash (65,536 max output tokens)
 * - Eligible Free-Tier Fallbacks: gemini-3.6-flash, gemini-3.5-flash-lite
 * - Never requires paid billing; never silently switches models without reporting activeModel.
 */

export interface GeminiMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GeminiStreamResult {
  text: string;
  activeModel: string;
  usedFallback: boolean;
  fallbackNotice?: string;
}

const GEMINI_KEY_STORAGE = 'mathverse_gemini_api_key';

export function getGeminiApiKey(): string {
  try {
    const stored = localStorage.getItem(GEMINI_KEY_STORAGE);
    if (stored && stored.trim()) return stored.trim();
  } catch {
    // ignore storage errors
  }
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof envKey === 'string' ? envKey.trim() : '';
}

export function saveGeminiApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

export function getConfiguredGeminiModels(): {
  primary: string;
  fallbacks: string[];
  maxOutputTokens: number;
} {
  const primary =
    (typeof import.meta.env.VITE_GEMINI_PRIMARY_MODEL === 'string' &&
      import.meta.env.VITE_GEMINI_PRIMARY_MODEL.trim()) ||
    'gemini-3.8-flash';

  const fallbackRaw =
    (typeof import.meta.env.VITE_GEMINI_FALLBACK_MODELS === 'string' &&
      import.meta.env.VITE_GEMINI_FALLBACK_MODELS.trim()) ||
    'gemini-3.6-flash,gemini-3.5-flash-lite';

  const fallbacks = fallbackRaw
    .split(',')
    .map((m: string) => m.trim())
    .filter((m: string) => m.length > 0 && m !== primary);

  const envMax = Number(import.meta.env.VITE_GEMINI_MAX_OUTPUT_TOKENS);
  const maxOutputTokens =
    Number.isFinite(envMax) && envMax > 0 ? Math.min(envMax, 65536) : 65536;

  return { primary, fallbacks, maxOutputTokens };
}

/**
 * Optimizes conversation history for token efficiency & strict user/model alternation
 */
function buildOptimizedContents(history: GeminiMessage[]): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> {
  const MAX_TURNS = 14;
  const MAX_CHARS = 18000;

  const recent = history.slice(-MAX_TURNS);
  const normalized: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (const msg of recent) {
    const cleanText = msg.text.trim();
    if (!cleanText) continue;

    const last = normalized[normalized.length - 1];
    if (last && last.role === msg.role) {
      last.parts[0].text += `\n\n${cleanText}`;
    } else {
      normalized.push({ role: msg.role, parts: [{ text: cleanText }] });
    }
  }

  // Gemini requires the first turn in contents to be 'user'
  while (normalized.length > 0 && normalized[0].role !== 'user') {
    normalized.shift();
  }

  // Trim oldest pairs if total character budget exceeds threshold
  let totalChars = normalized.reduce((acc, m) => acc + m.parts[0].text.length, 0);
  while (totalChars > MAX_CHARS && normalized.length > 2) {
    const removed = normalized.shift();
    totalChars -= removed ? removed.parts[0].text.length : 0;
    while (normalized.length > 0 && normalized[0].role !== 'user') {
      const r2 = normalized.shift();
      totalChars -= r2 ? r2.parts[0].text.length : 0;
    }
  }

  return normalized;
}

async function streamSingleGeminiModel(
  modelId: string,
  apiKey: string,
  systemInstruction: string,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  maxOutputTokens: number,
  onTokenChunk: (accumulatedText: string) => void
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelId
  )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemInstruction }]
      },
      contents,
      generationConfig: {
        temperature: 0.65,
        maxOutputTokens
      }
    })
  });

  if (!response.ok) {
    let errDetail = `HTTP ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) errDetail = `${response.status}: ${errJson.error.message}`;
    } catch {
      // ignore json parse error
    }
    const err = new Error(errDetail) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  if (!response.body) {
    throw new Error('Streaming response body unavailable');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;

      try {
        const parsed = JSON.parse(jsonStr);
        const parts = parsed?.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
          for (const part of parts) {
            if (typeof part?.text === 'string' && !part?.thought) {
              fullText += part.text;
              onTokenChunk(fullText);
            }
          }
        }
      } catch {
        // ignore partial SSE JSON frame
      }
    }
  }

  if (!fullText.trim()) {
    throw new Error(`Empty response from ${modelId}`);
  }

  return fullText.trim();
}

/**
 * Streams response from primary free-tier Gemini model with automatic transparent fallback.
 */
export async function streamGeminiWithFallback(
  history: GeminiMessage[],
  systemInstruction: string,
  onProgress: (partialText: string, activeModel: string, usedFallback: boolean, fallbackNotice?: string) => void
): Promise<GeminiStreamResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('NO_GEMINI_KEY');
  }

  const { primary, fallbacks, maxOutputTokens } = getConfiguredGeminiModels();
  const candidateModels = [primary, ...fallbacks];
  const contents = buildOptimizedContents(history);

  let lastError: Error | null = null;
  let fallbackNotice: string | undefined;

  for (let i = 0; i < candidateModels.length; i++) {
    const modelId = candidateModels[i];
    const isFallback = i > 0;

    try {
      const finalText = await streamSingleGeminiModel(
        modelId,
        apiKey,
        systemInstruction,
        contents,
        maxOutputTokens,
        (partial) => onProgress(partial, modelId, isFallback, fallbackNotice)
      );

      return {
        text: finalText,
        activeModel: modelId,
        usedFallback: isFallback,
        fallbackNotice
      };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const nextModel = candidateModels[i + 1];
      if (nextModel) {
        fallbackNotice = `Switched from ${modelId} (${lastError.message.slice(0, 60)}) to ${nextModel}`;
      }
    }
  }

  throw lastError ?? new Error('All configured Gemini models failed');
}
