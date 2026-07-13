/**
 * POST /api/generate/with-subtitles
 *
 * Extended generate endpoint that accepts optional subtitle content.
 *
 * Body: {
 *   prompt: string,
 *   subtitles?: string (raw SRT/VTT/JSON content),
 *   subtitlesFormat?: 'auto' | 'srt' | 'vtt' | 'json',
 *   subtitleTemplate?: 'subtitle-pop' | 'word-highlight' | 'kinetic-typography',
 *   skills?: string[]
 * }
 *
 * Returns: { sceneJSON: SceneJSON (with subtitles injected if provided) }
 * Errors: 400 (bad input), 422 (validation fail), 502/503 (provider error)
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateSceneJSON, createProvider, checkProviderHealth } from '@/modules/ai/aiService';
import { injectSubtitlesIntoScene, ensureSceneFitsSubtitles } from '@/modules/scene/sceneSubtitleInjector';
import type { SkillId, ProviderName } from '@/modules/ai/types';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('api/generate-with-subtitles');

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
    const { prompt, subtitles, subtitlesFormat = 'auto', subtitleTemplate, skills: skillsParam } = body;

    // Validate prompt
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: 'prompt is required (non-empty string)' },
        { status: 400 },
      );
    }

    // Validate subtitle format if provided
    if (subtitles && !['auto', 'srt', 'vtt', 'json'].includes(subtitlesFormat)) {
      return NextResponse.json(
        { error: 'subtitlesFormat must be one of: auto, srt, vtt, json' },
        { status: 400 },
      );
    }

    const skills: SkillId[] = Array.isArray(skillsParam)
      ? skillsParam
      : ['animation', 'subtitles', 'motioncanvas', 'rendering', 'prompt_engineering'];

    const env = getEnvConfig();
    const provider = createProvider(env.providerName, env);

    // Health check
    const health = await checkProviderHealth(provider);
    if (!health.ok) {
      log.warn('Provider health check failed', { provider: env.providerName, detail: health.detail });
      return NextResponse.json(
        { error: `AI provider unavailable: ${health.detail}` },
        { status: 503 },
      );
    }

    // Generate scene
    log.info('Generating scene with prompt', { promptLen: prompt.length, hasSubtitles: !!subtitles });
    let sceneJSON = await generateSceneJSON(prompt.trim(), provider, skills);

    // If subtitles provided, inject them
    if (subtitles && typeof subtitles === 'string' && subtitles.trim().length > 0) {
      log.info('Injecting subtitles into scene', {
        format: subtitlesFormat,
        template: subtitleTemplate,
        subtitleLen: subtitles.length,
      });

      const fps = sceneJSON.meta.fps || 30;
      sceneJSON = await injectSubtitlesIntoScene(sceneJSON, subtitles, subtitlesFormat, {
        fps,
        templateHint: subtitleTemplate,
      });

      // Ensure scenes are long enough for subtitles
      sceneJSON.scenes = sceneJSON.scenes.map((scene) => ensureSceneFitsSubtitles(scene));
    }

    return NextResponse.json({ sceneJSON });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = message.includes('rate limit')
      ? 429
      : message.includes('validation')
        ? 422
        : message.includes('not configured')
          ? 400
          : 502;

    log.error('Generation with subtitles failed', { error: message, status });
    return NextResponse.json(
      { error: message, details: (error as Record<string, unknown>)?.details },
      { status },
    );
  }
}
