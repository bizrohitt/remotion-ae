/**
 * AI provider interface and shared types.
 *
 * All providers (Groq, Ollama, OpenRouter) implement AIProvider.
 * The aiService facade picks the right one from settings.
 */
import type { SceneJSON } from '../scene/schema';

/** Skill IDs that map to /skills/*.skill.md files. */
export type SkillId =
  | 'animation'
  | 'subtitles'
  | 'motioncanvas'
  | 'rendering'
  | 'prompt_engineering';

/** Health check result. */
export interface ProviderHealth {
  ok: boolean;
  detail: string;
}

/**
 * The contract every AI provider must fulfill.
 *
 * Providers are stateless — they receive a prompt + skills, call the
 * model, and return validated JSON. Configuration (API keys, model names)
 * is passed via the constructor/factory, not held as global state.
 */
export interface AIProvider {
  /** Human-readable provider name (e.g. "Groq", "Ollama"). */
  name: string;

  /**
   * Generate a SceneJSON from a user prompt.
   * The provider is responsible for:
   * 1. Building the chat completion request (system = assembled prompt, user = prompt).
   * 2. Forcing JSON output.
   * 3. Returning the raw JSON string (validation happens in jsonValidator).
   */
  generateScene(prompt: string, systemPrompt: string): Promise<string>;

  /** Check if the provider is reachable and configured. */
  healthCheck(): Promise<ProviderHealth>;
}

/** Configuration needed to create a provider. */
export interface ProviderConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

/** Generation error with details for the UI. */
export class GenerationError extends Error {
  constructor(message: string, public readonly details?: Record<string, unknown>) {
    super(message);
    this.name = 'GenerationError';
  }
}

/** All known provider names (matches env AI_PROVIDER values). */
export type ProviderName = 'groq' | 'ollama' | 'openrouter';
