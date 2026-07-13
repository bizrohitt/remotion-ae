/**
 * JSON Timeline parser — parse custom JSON-based subtitle timelines.
 *
 * Format:
 * ```json
 * {
 *   "name": "Custom Timeline",
 *   "language": "en",
 *   "cues": [
 *     {
 *       "id": "cue-1",
 *       "startMs": 1000,
 *       "endMs": 5000,
 *       "text": "Hello world",
 *       "words": [...]  // optional word-level timing
 *     }
 *   ]
 * }
 * ```
 */

import { scopedLogger } from '@/lib/logger';
import type { SubtitleCue, SubtitleTimeline } from './types';
import { SubtitleParseError } from './types';

const log = scopedLogger('json-timeline-parser');

/**
 * Parse a JSON timeline string and return a SubtitleTimeline.
 *
 * @param jsonText - The raw JSON text.
 * @returns Parsed SubtitleTimeline.
 * @throws SubtitleParseError if parsing or validation fails.
 */
export function parseJSONTimeline(jsonText: string): SubtitleTimeline {
  try {
    const data = JSON.parse(jsonText) as Record<string, unknown>;

    // Validate required fields
    if (!data.cues || !Array.isArray(data.cues)) {
      throw new SubtitleParseError('Missing or invalid "cues" array');
    }

    // Parse cues
    const cues: SubtitleCue[] = [];
    for (let i = 0; i < (data.cues as unknown[]).length; i++) {
      const cueData = (data.cues as Record<string, unknown>[])[i];

      const cue = validateAndNormalizeCue(cueData, i);
      cues.push(cue);
    }

    if (cues.length === 0) {
      log.warn('No cues in JSON timeline');
    }

    const durationMs = cues.length > 0 ? Math.max(...cues.map((c) => c.endMs)) : 0;

    return {
      name: (data.name as string) || 'JSON Timeline',
      language: (data.language as string) || undefined,
      cues,
      durationMs,
      meta: {
        source: 'json',
        format: 'json',
        importedAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    if (err instanceof SubtitleParseError) {
      throw err;
    }
    if (err instanceof SyntaxError) {
      throw new SubtitleParseError(`Invalid JSON: ${err.message}`);
    }
    throw new SubtitleParseError(err instanceof Error ? err.message : String(err));
  }
}

/**
 * Validate and normalize a cue object from JSON.
 */
function validateAndNormalizeCue(
  data: Record<string, unknown>,
  index: number,
): SubtitleCue {
  const id = (data.id as string) || `cue-${index}`;
  const startMs = data.startMs as number | undefined;
  const endMs = data.endMs as number | undefined;
  const text = (data.text as string) || '';

  if (typeof startMs !== 'number' || typeof endMs !== 'number') {
    throw new SubtitleParseError(
      `Cue ${id} has invalid timing (startMs, endMs must be numbers)`,
      index,
    );
  }

  if (!text) {
    throw new SubtitleParseError(`Cue ${id} has no text content`, index);
  }

  if (endMs <= startMs) {
    throw new SubtitleParseError(
      `Cue ${id} has invalid timing (endMs <= startMs)`,
      index,
    );
  }

  return {
    id,
    startMs,
    endMs,
    text,
    plainText: (data.plainText as string) || text,
    words: (data.words as SubtitleCue['words']) || undefined,
    style: (data.style as Record<string, unknown>) || undefined,
  };
}

/**
 * Serialize a SubtitleTimeline to JSON string.
 */
export function serializeJSONTimeline(timeline: SubtitleTimeline): string {
  return JSON.stringify(timeline, null, 2);
}
