/**
 * Script: list-models.ts
 * Lists available models from configured AI providers.
 * Run: npx tsx scripts/list-models.ts
 */
import { scopedLogger } from '../lib/logger';

const log = scopedLogger('list-models');

async function main() {
  // Check Ollama (local)
  log.info('Checking Ollama (localhost:11434)...');
  try {
    const res = await fetch('http://localhost:11434/api/tags', { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      const models = (data.models ?? []).map((m: { name: string }) => m.name);
      log.info(`Ollama models: ${models.length > 0 ? models.join(', ') : '(none pulled)'}`);
    } else {
      log.warn('Ollama running but returned error — is it healthy?');
    }
  } catch {
    log.warn('Ollama not reachable at localhost:11434. Run "ollama serve" if you want local AI.');
  }

  // Check Groq (requires API key)
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    log.info(`Groq API key configured (${groqKey.slice(0, 8)}...)`);
  } else {
    log.warn('GROQ_API_KEY not set. Set it in .env.local for Groq provider.');
  }

  // Check OpenRouter
  const orKey = process.env.OPENROUTER_API_KEY;
  if (orKey) {
    log.info(`OpenRouter API key configured (${orKey.slice(0, 8)}...)`);
  } else {
    log.warn('OPENROUTER_API_KEY not set. Set it in .env.local for OpenRouter provider.');
  }

  log.info('Done. Set AI_PROVIDER in .env.local to choose the active provider.');
}

main().catch((e) => {
  log.error('Failed', { error: String(e) });
  process.exit(1);
});
