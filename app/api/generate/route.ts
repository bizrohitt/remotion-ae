/**
 * POST /api/generate
 *
 * Accepts a user prompt, calls the AI adapter, returns a validated SceneJSON.
 *
 * Body: { prompt: string, skills?: SkillId[] }
 * Returns: { sceneJSON: SceneJSON }
 * Errors: 400 (bad input), 422 (AI validation fail), 502 (provider error), 503 (provider unreachable)
 */
import { NextRequest, NextResponse } from 'next/server';
import { generateSceneJSON, createProvider, checkProviderHealth } from '@/modules/ai/aiService';
import type { SkillId, ProviderName } from '@/modules/ai/types';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('api/generate');

/** Read provider config from environment. */
function getEnvConfig() {
  return {
    providerName: (process.env.AI_PROVIDER ?? 'groq') as ProviderName,
    groqApiKey: process.env.GROQ_API_KEY,
    groqModel: process.env.GROQ_MODEL,
    openrouterApiKey: process.env.OPENROUTER_API_KEY,
    openrouterModel: process.env.OPENROUTER_MODEL,
    ollamaBaseUrl: process.env.OLLAMA_BASE_URL,
    ollamaModel: process.env.OLLAMA_MODEL,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prompt = body?.prompt;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json({ error: 'prompt is required (non-empty string)' }, { status: 400 });
    }

    const skills: SkillId[] = Array.isArray(body?.skills)
      ? body.skills
      : ['animation', 'subtitles', 'motioncanvas', 'rendering', 'prompt_engineering'];

    const env = getEnvConfig();
    const provider = createProvider(env.providerName, env);

    // Quick health check
    const health = await checkProviderHealth(provider);
    if (!health.ok) {
      log.warn('Provider health check failed', { provider: env.providerName, detail: health.detail });
      return NextResponse.json({ error: `AI provider unavailable: ${health.detail}` }, { status: 503 });
    }

    const sceneJSON = await generateSceneJSON(prompt.trim(), provider, skills);

    return NextResponse.json({ sceneJSON });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = message.includes('rate limit') ? 429
      : message.includes('validation') ? 422
      : message.includes('not configured') ? 400
      : 502;

    log.error('Generation failed', { error: message, status });
    return NextResponse.json({ error: message, details: (error as Record<string, unknown>)?.details }, { status });
  }
}
