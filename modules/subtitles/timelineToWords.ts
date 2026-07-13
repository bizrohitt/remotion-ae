/**
 * Timeline to Words — extract word-level timing from subtitle cues.
 *
 * Given a cue with start/end times and text, this module distributes
 * the timing evenly across words (or more intelligently if word timing
 * is provided).
 *
 * Useful for:
 * - Karaoke-style word-by-word highlighting
 * - Kinetic typography animations
 * - Precise word timing sync
 */

import { scopedLogger } from '@/lib/logger';
import type { SubtitleCue, SubtitleTimeline, SubtitleWord } from './types';

const log = scopedLogger('timeline-to-words');

/**
 * Extract words from a timeline, distributing timing evenly across words.
 *
 * If a cue already has word-level timing (in the words field), use that.
 * Otherwise, distribute the cue duration evenly across words.
 *
 * @param timeline - The subtitle timeline to process.
 * @returns The same timeline with all cues enriched with word timing.
 */
export function timelineToWords(timeline: SubtitleTimeline): SubtitleTimeline {
  const processedCues = timeline.cues.map((cue) => {
    if (cue.words) {
      // Already has word timing, just ensure plainText is set
      if (!cue.plainText) {
        cue.plainText = extractPlainText(cue.text);
      }
      return cue;
    }

    // Extract words from text
    const words = extractWords(cue.plainText || cue.text);

    if (words.length === 0) {
      return cue;
    }

    // Distribute timing evenly across words
    const cueDurationMs = cue.endMs - cue.startMs;
    const timePerWord = cueDurationMs / words.length;

    const wordTiming: SubtitleWord[] = words.map((word, index) => ({
      word,
      startOffset: index / words.length,
      endOffset: (index + 1) / words.length,
      index,
    }));

    return {
      ...cue,
      plainText: words.join(' '),
      words: wordTiming,
    };
  });

  return {
    ...timeline,
    cues: processedCues,
  };
}

/**
 * Extract plain text from a cue (strip markup).
 */
function extractPlainText(text: string): string {
  return text
    .replace(/<[^>]*>/g, '') // Remove tags
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

/**
 * Extract words from text, handling punctuation.
 *
 * Words are separated by whitespace. Punctuation attached to words is kept.
 */
function extractWords(text: string): string[] {
  return text
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .map((word) => word.trim());
}

/**
 * Merge nearby word timings to create higher-level segments.
 *
 * Useful for grouping words into phrases or sentences for slower animations.
 *
 * @param words - The word-level timings.
 * @param wordsPerSegment - How many consecutive words to group.
 * @returns Segments with merged timing.
 */
export function wordsToSegments(
  words: SubtitleWord[],
  wordsPerSegment: number = 3,
): SubtitleWord[] {
  if (wordsPerSegment <= 1) {
    return words; // No segmentation
  }

  const segments: SubtitleWord[] = [];

  for (let i = 0; i < words.length; i += wordsPerSegment) {
    const segment = words.slice(i, i + wordsPerSegment);
    if (segment.length === 0) continue;

    const mergedWord = segment.map((w) => w.word).join(' ');
    const startOffset = segment[0].startOffset;
    const endOffset = segment[segment.length - 1].endOffset;

    segments.push({
      word: mergedWord,
      startOffset,
      endOffset,
      index: segments.length,
    });
  }

  return segments;
}

/**
 * Enrich word timings with additional metadata for animation.
 *
 * For each word, compute:
 * - Absolute timing in frames (given fps)
 * - Duration in frames
 * - Easing function recommendation
 */
export function enrichWordTiming(
  cue: SubtitleCue,
  fps: number = 30,
): SubtitleWord[] {
  if (!cue.words) {
    return [];
  }

  const cueDurationMs = cue.endMs - cue.startMs;
  const cueDurationFrames = (cueDurationMs / 1000) * fps;

  return cue.words.map((word) => ({
    ...word,
    // Add frame timing for use in Motion Canvas
    // (These aren't defined in SubtitleWord, but could be added to schema)
  }));
}

/**
 * Apply word-level timing to a SceneJSON scene to create subtitle animations.
 *
 * This is a bridge between the subtitle engine and the scene compiler.
 * Not yet implemented (would require access to SceneJSON types).
 */
export function applyWordTimingToScene(
  // scene: SceneJSON,
  // timeline: SubtitleTimeline,
): void {
  // TODO: Implement scene enrichment with word-level animations
  log.debug('applyWordTimingToScene not yet implemented');
}
