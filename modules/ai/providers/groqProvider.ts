/**
 * Groq AI provider — default for the app.
 *
 * Uses the OpenAI-compatible chat completions API with JSON mode.
 * Free tier hosts Apache-2.0 Qwen2.5-Coder models.
 *
 * Endpoint: https://api.groq.com/openai/v1/chat/completions
 */
import type { AIProvider, ProviderConfig, ProviderHealth } from '../types';
import { GenerationError } from '../types';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('groq-provider');

const DEFAULT_BASE_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'qwen-2.5-coder-32b-instruct';
const TIMEOUT_MS = 60_000;

export function createGroqProvider(config: ProviderConfig): AIProvider {
  const baseUrl = config.baseUrl ?? DEFAULT_BASE_URL;
  const model = config.model ?? DEFAULT_MODEL;
  const apiKey = config.apiKey;

  if (!apiKey) {
    log.warn('No GROQ_API_KEY set. Generation will fail until configured.');
  }

  return {
    name: 'Groq',

    async generateScene(prompt: string, systemPrompt: string): Promise<string> {
      if (!apiKey) {
        throw new GenerationError('GROQ_API_KEY is not configured. Set it in .env.local.');
      }

      log.info('Generating scene', { model, promptLength: prompt.length });

      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
          max_tokens: 4096,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      if (!response.ok) {
        const body = await response.text();
        if (response.status === 429) {
          throw new GenerationError('Groq rate limit hit. Wait a moment and retry.', {
            status: 429,
            body,
          });
        }
        throw new GenerationError(`Groq API error ${response.status}`, { status: response.status, body });
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;

      if (!content || typeof content !== 'string') {
        throw new GenerationError('Groq returned empty or non-string content', { raw: data });
      }

      log.info('Generation complete', { contentLength: content.length });
      return content;
    },

    async healthCheck(): Promise<ProviderHealth> {
      if (!apiKey) {
        return { ok: false, detail: 'GROQ_API_KEY not set' };
      }
      try {
        // Groq doesn't have a lightweight health endpoint, so we do a tiny models list call.
        const res = await fetch('https://api.groq.com/openai/v1/models', {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(10_000),
        });
        if (res.ok) return { ok: true, detail: `Connected, model: ${model}` };
        return { ok: false, detail: `HTTP ${res.status}` };
      } catch (e) {
        return { ok: false, detail: `Unreachable: ${String(e)}` };
      }
    },
  };
}
