/**
 * Ollama AI provider — local fallback.
 *
 * Uses Ollama's native /api/chat endpoint with JSON format.
 * No API key needed; requires Ollama running locally.
 *
 * Endpoint: http://localhost:11434/api/chat
 */
import type { AIProvider, ProviderConfig, ProviderHealth } from '../types';
import { GenerationError } from '../types';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('ollama-provider');

const DEFAULT_BASE_URL = 'http://localhost:11434/api/chat';
const DEFAULT_MODEL = 'qwen2.5-coder:7b';
const TIMEOUT_MS = 120_000; // local inference is slower

export function createOllamaProvider(config: ProviderConfig): AIProvider {
  const baseUrl = config.baseUrl ?? DEFAULT_BASE_URL;
  const model = config.model ?? DEFAULT_MODEL;

  return {
    name: 'Ollama',

    async generateScene(prompt: string, systemPrompt: string): Promise<string> {
      log.info('Generating scene (local)', { model, promptLength: prompt.length });

      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          format: 'json',
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 4096,
          },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      if (!response.ok) {
        const body = await response.text();
        throw new GenerationError(`Ollama error ${response.status}`, { status: response.status, body });
      }

      const data = await response.json();
      const content = data?.message?.content;

      if (!content || typeof content !== 'string') {
        throw new GenerationError('Ollama returned empty or non-string content', { raw: data });
      }

      log.info('Generation complete (local)', { contentLength: content.length });
      return content;
    },

    async healthCheck(): Promise<ProviderHealth> {
      try {
        const res = await fetch('http://localhost:11434/api/tags', {
          signal: AbortSignal.timeout(5_000),
        });
        if (!res.ok) {
          return { ok: false, detail: `Ollama running but returned HTTP ${res.status}` };
        }
        const data = await res.json();
        const models: string[] = (data.models ?? []).map((m: { name: string }) => m.name);
        const hasModel = models.some((m) => m.startsWith(model.split(':')[0]));
        if (!hasModel) {
          return { ok: false, detail: `Model "${model}" not pulled. Run: ollama pull ${model}` };
        }
        return { ok: true, detail: `Running, model "${model}" available` };
      } catch {
        return { ok: false, detail: 'Ollama not reachable at localhost:11434' };
      }
    },
  };
}
