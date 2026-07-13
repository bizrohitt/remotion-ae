/**
 * AI service — facade that picks the right provider and orchestrates
 * prompt building, generation, and validation.
 *
 * This is the single entry point for the rest of the app to call AI generation.
 * No AI-specific code should exist outside /modules/ai/.
 */
import type { AIProvider, ProviderName, SkillId } from './types';
import type { SceneJSON } from '../scene/schema';
import { createGroqProvider } from './providers/groqProvider';
import { createOllamaProvider } from './providers/ollamaProvider';
import { createOpenRouterProvider } from './providers/openRouterProvider';
import { buildSystemPrompt } from './promptBuilder';
import { validateOrRetry } from './jsonValidator';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('ai-service');

/** Factory: create a provider by name + config. */
export function createProvider(
  name: ProviderName,
  config: {
    groqApiKey?: string;
    groqModel?: string;
    openrouterApiKey?: string;
    openrouterModel?: string;
    ollamaBaseUrl?: string;
    ollamaModel?: string;
  },
): AIProvider {
  switch (name) {
    case 'groq':
      return createGroqProvider({
        apiKey: config.groqApiKey,
        model: config.groqModel,
      });
    case 'ollama':
      return createOllamaProvider({
        baseUrl: config.ollamaBaseUrl,
        model: config.ollamaModel,
      });
    case 'openrouter':
      return createOpenRouterProvider({
        apiKey: config.openrouterApiKey,
        model: config.openrouterModel,
      });
    default:
      throw new Error(`Unknown provider: ${name}`);
  }
}

/**
 * Generate a SceneJSON from a user prompt.
 *
 * @param prompt - The user's natural-language prompt.
 * @param skills - Which AI skill files to load (default: all).
 * @param provider - The AI provider instance to use.
 * @returns A validated SceneJSON.
 */
export async function generateSceneJSON(
  prompt: string,
  provider: AIProvider,
  skills: SkillId[] = ['animation', 'subtitles', 'motioncanvas', 'rendering', 'prompt_engineering'],
): Promise<SceneJSON> {
  log.info('Starting generation', { provider: provider.name, promptLength: prompt.length });

  // 1. Assemble the system prompt from master_prompt + skills + schema
  const systemPrompt = await buildSystemPrompt(skills);

  // 2. Call the provider
  const raw = await provider.generateScene(prompt, systemPrompt);

  // 3. Validate (with retry on failure)
  const sceneJSON = await validateOrRetry(raw, provider, prompt, systemPrompt);

  log.info('Generation successful', {
    title: sceneJSON.meta.title,
    scenes: sceneJSON.scenes.length,
    totalFrames: sceneJSON.meta.durationFrames,
  });

  return sceneJSON;
}

/**
 * Health-check a provider.
 */
export async function checkProviderHealth(provider: AIProvider): Promise<{ ok: boolean; detail: string }> {
  return provider.healthCheck();
}
