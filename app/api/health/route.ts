import { NextResponse } from 'next/server';
import { createProvider, checkProviderHealth } from '@/modules/ai/aiService';
import type { ProviderName } from '@/modules/ai/types';
import { mcDevPort } from '@/lib/paths';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('api/health');

export async function GET() {
  const env = {
    providerName: (process.env.AI_PROVIDER ?? 'groq') as ProviderName,
    groqApiKey: process.env.GROQ_API_KEY,
    groqModel: process.env.GROQ_MODEL,
    openrouterApiKey: process.env.OPENROUTER_API_KEY,
    openrouterModel: process.env.OPENROUTER_MODEL,
    ollamaBaseUrl: process.env.OLLAMA_BASE_URL,
    ollamaModel: process.env.OLLAMA_MODEL,
  };

  const provider = createProvider(env.providerName, env);
  const aiHealth = await checkProviderHealth(provider).catch((e) => ({
    ok: false as const,
    detail: String(e),
  }));

  let ffmpegHealth: { ok: boolean; detail: string };
  try {
    const { execSync } = await import('node:child_process');
    const version = execSync('ffmpeg -version', { encoding: 'utf-8', timeout: 5000 }).split('\n')[0];
    ffmpegHealth = { ok: true, detail: version };
  } catch {
    const ffmpegPath = process.env.FFMPEG_PATH;
    if (ffmpegPath) {
      ffmpegHealth = { ok: true, detail: `From FFMPEG_PATH: ${ffmpegPath}` };
    } else {
      ffmpegHealth = { ok: false, detail: 'FFmpeg not found. Install FFmpeg or set FFMPEG_PATH in .env.local.' };
    }
  }

  let mcHealth: { ok: boolean; detail: string };
  try {
    const port = mcDevPort();
    const res = await fetch(`http://localhost:${port}`, {
      signal: AbortSignal.timeout(3000),
    });
    mcHealth = res.ok
      ? { ok: true, detail: `Editor running on port ${port}` }
      : { ok: false, detail: `Editor returned HTTP ${res.status}` };
  } catch {
    mcHealth = { ok: false, detail: `Editor not running on port ${mcDevPort()}. Run: npm run mc:dev` };
  }

  return NextResponse.json({
    ai: {
      provider: env.providerName,
      ...aiHealth,
    },
    ffmpeg: ffmpegHealth,
    motionCanvas: mcHealth,
    timestamp: new Date().toISOString(),
  });
}
