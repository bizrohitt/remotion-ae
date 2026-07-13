/**
 * Scene Subtitle Injection Service — inject parsed subtitles into scenes.
 *
 * Bridges the subtitle engine (which produces millisecond-based timelines)
 * and the scene compilation system (which uses frame-based cues).
 */

import {
  parseSubtitles,
  parseSubtitlesFile,
  timelineToWords,
  type SubtitleTimeline,
} from '@/modules/subtitles';
import {
  timelineToSceneSubtitles,
  extractWordsFromCue,
  validateSubtitleCues,
} from '@/modules/subtitles/subtitleConverter';
import type { SceneJSON, SceneType, TemplateHintType } from '@/modules/scene/schema';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('scene-subtitle-injector');

/**
 * Options for injecting subtitles into scenes.
 */
export interface SubtitleInjectionOptions {
  /** Frames per second (from project meta) */
  fps: number;
  /** Optional: Only inject into scenes matching this ID pattern */
  sceneIdFilter?: string | RegExp;
  /** Whether to extract word-level timing (default: true) */
  extractWords?: boolean;
  /** Optional: Scene start frame offset (default: 0) */
  sceneStartFrame?: number;
  /** Optional: Template to apply after injection (e.g., 'subtitle-pop', 'word-highlight') */
  templateHint?: TemplateHintType;
}

/**
 * Parse subtitles from various sources and inject into a SceneJSON.
 *
 * @param sceneJSON - The scene to inject subtitles into
 * @param subtitleSource - Subtitle content (string), File object, or URL
 * @param format - Subtitle format ('auto', 'srt', 'vtt', 'json')
 * @param options - Injection options
 * @returns Modified SceneJSON with subtitles injected
 * @throws Error if parsing or injection fails
 */
export async function injectSubtitlesIntoScene(
  sceneJSON: SceneJSON,
  subtitleSource: string | File | URL,
  format: 'auto' | 'srt' | 'vtt' | 'json' = 'auto',
  options: SubtitleInjectionOptions = { fps: 30 },
): Promise<SceneJSON> {
  try {
    let timeline: SubtitleTimeline;

    // Parse subtitles from source
    if (subtitleSource instanceof File) {
      timeline = await parseSubtitlesFile(subtitleSource, format);
    } else if (subtitleSource instanceof URL) {
      const { parseSubtitlesURL } = await import('@/modules/subtitles');
      timeline = await parseSubtitlesURL(subtitleSource.toString(), format);
    } else {
      // String source
      timeline = parseSubtitles(subtitleSource, format);
    }

    // Extract word-level timing if requested
    if (options.extractWords !== false) {
      timeline = timelineToWords(timeline);
    }

    // Convert to scene format (frame-based)
    const sceneSubtitles = timelineToSceneSubtitles(
      timeline,
      options.fps,
      options.sceneStartFrame || 0,
    );

    // Validate cues
    const validationErrors = validateSubtitleCues(sceneSubtitles);
    if (validationErrors.length > 0) {
      log.warn('Subtitle validation warnings', { errors: validationErrors });
    }

    // Inject into matching scenes
    const modifiedScenes = sceneJSON.scenes.map((scene) => {
      if (options.sceneIdFilter) {
        const pattern = typeof options.sceneIdFilter === 'string'
          ? new RegExp(options.sceneIdFilter)
          : options.sceneIdFilter;

        if (!pattern.test(scene.id)) {
          return scene; // Skip this scene
        }
      }

      // Inject subtitles into all matched scenes
      return {
        ...scene,
        subtitles: sceneSubtitles,
      };
    });

    // Create modified scene JSON
    const modified: SceneJSON = {
      ...sceneJSON,
      scenes: modifiedScenes,
    };

    // Add template hint if provided
    if (options.templateHint) {
      modified.templateHints = [options.templateHint, ...(sceneJSON.templateHints || [])];
    }

    log.info('Successfully injected subtitles', {
      cueCount: sceneSubtitles.length,
      wordCount: sceneSubtitles.reduce((acc, cue) => acc + (cue.words?.length || 0), 0),
      scenesModified: modifiedScenes.length,
    });

    return modified;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    log.error('Failed to inject subtitles', { error: message });
    throw new Error(`Subtitle injection failed: ${message}`);
  }
}

/**
 * Enrich an existing SceneJSON with subtitle information.
 *
 * Useful when a scene already has subtitles but needs word-level extraction or validation.
 *
 * @param sceneJSON - The scene with existing subtitles
 * @param options - Enrichment options
 * @returns Modified scene with enriched subtitle data
 */
export function enrichSceneSubtitles(
  sceneJSON: SceneJSON,
  options: { extractWords?: boolean } = {},
): SceneJSON {
  const modifiedScenes = sceneJSON.scenes.map((scene) => {
    if (!scene.subtitles || scene.subtitles.length === 0) {
      return scene;
    }

    // Extract word-level timing if not already present
    if (options.extractWords !== false) {
      const enrichedSubtitles = scene.subtitles.map((cue) => {
        if (cue.words && cue.words.length > 0) {
          return cue; // Already has words
        }

        // Extract words from cue text
        const words = extractWordsFromCue(cue);
        return {
          ...cue,
          words: words && words.length > 0 ? words : undefined,
        };
      });

      return {
        ...scene,
        subtitles: enrichedSubtitles,
      };
    }

    return scene;
  });

  return {
    ...sceneJSON,
    scenes: modifiedScenes,
  };
}

/**
 * Extract scene duration from its subtitles.
 *
 * Useful for auto-adjusting scene duration based on subtitle timing.
 *
 * @param scene - The scene with subtitles
 * @returns Duration in frames needed to cover all subtitles, or 0 if no subtitles
 */
export function getSubtitleDuration(scene: SceneType): number {
  if (!scene.subtitles || scene.subtitles.length === 0) {
    return 0;
  }

  const lastCue = scene.subtitles[scene.subtitles.length - 1];
  return lastCue.endFrame;
}

/**
 * Ensure scene duration is at least as long as needed for subtitles.
 *
 * @param scene - The scene to check/modify
 * @returns Modified scene with sufficient duration
 */
export function ensureSceneFitsSubtitles(scene: SceneType): SceneType {
  const subtitleDuration = getSubtitleDuration(scene);

  if (subtitleDuration > 0 && subtitleDuration > scene.durationFrames) {
    log.info('Extending scene duration for subtitles', {
      original: scene.durationFrames,
      required: subtitleDuration,
    });

    return {
      ...scene,
      durationFrames: subtitleDuration,
    };
  }

  return scene;
}
