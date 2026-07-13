/**
 * JSON validator — validates raw AI output against the SceneJSON schema.
 *
 * On validation failure, retries once with the error fed back to the model.
 * This catches:
 * - Malformed JSON (parse errors)
 * - Missing/incorrect fields (Zod validation errors)
 * - Out-of-range values
 * - Animation bounds violations
 */
import { SceneJSONSchema, validateSceneJSON } from '../scene/schema';
import type { AIProvider } from './types';
import type { SkillId } from './types';
import { GenerationError } from './types';
import { buildSystemPrompt } from './promptBuilder';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('json-validator');

/**
 * Format Zod error issues into a human-readable string for retry feedback.
 */
function formatZodIssues(raw: unknown): string {
  try {
    const parsed = JSON.parse(raw as string);
    const result = SceneJSONSchema.safeParse(parsed);
    if (result.success) return '';
    return result.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
  } catch (e) {
    return String(e);
  }
}

/**
 * Validate raw JSON string against SceneJSON schema.
 * On failure, retry once with the error as feedback to the model.
 *
 * @param raw - The raw JSON string from the AI model.
 * @param provider - The provider to use for retry.
 * @param prompt - Original user prompt (for retry context).
 * @param systemPrompt - The assembled system prompt.
 * @returns Validated SceneJSON.
 * @throws GenerationError if validation fails after retry.
 */
export async function validateOrRetry(
  raw: string,
  provider: AIProvider,
  prompt: string,
  systemPrompt: string,
): Promise<import('../scene/schema').SceneJSON> {
  // Attempt 1: direct parse + validate
  try {
    return validateSceneJSON(JSON.parse(raw));
  } catch (firstError) {
    log.warn('First validation attempt failed', { error: String(firstError) });

    // Format error feedback
    let feedback: string;
    if (firstError instanceof SyntaxError) {
      feedback = `Your output is not valid JSON.\nParse error: ${firstError.message}\n\nOutput ONLY raw JSON. No markdown, no code fences.`;
    } else {
      feedback = `Your JSON does not conform to the SceneJSON schema.\nErrors:\n${formatZodIssues(raw)}`;
    }

    // Attempt 2: retry with error feedback
    log.info('Retrying generation with error feedback...');
    const retryPrompt = `${prompt}\n\n[YOUR PREVIOUS OUTPUT HAD ERRORS. FIX THEM:]\n${feedback}`;

    try {
      const retryRaw = await provider.generateScene(retryPrompt, systemPrompt);
      return validateSceneJSON(JSON.parse(retryRaw));
    } catch (retryError) {
      log.error('Retry also failed', { error: String(retryError) });
      throw new GenerationError(
        'AI output failed validation after retry. See details.',
        {
          firstError: String(firstError),
          retryError: String(retryError),
          raw: raw.slice(0, 2000), // truncate for logging
        },
      );
    }
  }
}
