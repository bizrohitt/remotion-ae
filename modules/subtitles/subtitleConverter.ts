/**
 * Subtitle Timeline Converter — bridge between subtitle engine and scene compilation.
 *
 * Converts from SubtitleTimeline (millisecond-based from parsers) to
 * frame-based SubtitleCue format that SceneJSON uses.
 */

import type { SubtitleTimeline, SubtitleCue as TimelineSubtitleCue, SubtitleWord } from '@/modules/subtitles';
import type { SubtitleCueType, WordCueType } from '@/modules/scene/schema';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('subtitle-converter');

/**
 * Convert SubtitleTimeline (ms-based) to SceneJSON subtitle format (frame-based).
 *
 * @param timeline - Parsed subtitle timeline from subtitle engine
 * @param fps - Frames per second (from project meta)
 * @param sceneStartFrame - Optional: frame offset for scene start (default 0)
 * @returns Array of frame-based SubtitleCue objects for SceneJSON
 */
export function timelineToSceneSubtitles(
  timeline: SubtitleTimeline,
  fps: number = 30,
  sceneStartFrame: number = 0,
): SubtitleCueType[] {
  const msPerFrame = 1000 / fps;

  return timeline.cues.map((cue) => {
    const startFrame = Math.round(cue.startMs / msPerFrame) + sceneStartFrame;
    const endFrame = Math.round(cue.endMs / msPerFrame) + sceneStartFrame;

    // Convert word-level timing to frame-based if available
    const words = cue.words
      ? cue.words.map((word) => timelineWordToSceneWord(word, cue, startFrame, endFrame))
      : undefined;

    return {
      text: cue.text,
      startFrame,
      endFrame,
      words,
    };
  });
}

/**
 * Convert a word from timeline format to scene format.
 *
 * Word offsets are 0-1 fractions within the cue duration.
 * Convert them to absolute frame positions.
 */
function timelineWordToSceneWord(
  word: SubtitleWord,
  cue: TimelineSubtitleCue,
  startFrame: number,
  endFrame: number,
): WordCueType {
  const cueDurationFrames = endFrame - startFrame;

  return {
    text: word.word,
    startFrame: startFrame + Math.round(word.startOffset * cueDurationFrames),
    endFrame: startFrame + Math.round(word.endOffset * cueDurationFrames),
  };
}

/**
 * Extract words from a scene subtitle cue for word-level animations.
 *
 * Returns an array of words with their frame ranges.
 *
 * @param cue - Scene-format subtitle cue
 * @returns Array of words with timing
 */
export interface WordTiming {
  word: string;
  startFrame: number;
  endFrame: number;
  index: number;
}

export function extractWordsFromCue(cue: SubtitleCueType): SubtitleCueType['words'] | [] {
  // If the cue has pre-computed words, use them
  if (cue.words && cue.words.length > 0) {
    return cue.words;
  }

  // Otherwise, split text into words and distribute timing proportionally
  const words = cue.text
    .split(/\s+/)
    .filter((w) => w.length > 0);

  if (words.length === 0) {
    return [];
  }

  const cueDurationFrames = cue.endFrame - cue.startFrame;
  const framesPerWord = cueDurationFrames / words.length;

  return words.map((word, index) => ({
    text: word,
    startFrame: cue.startFrame + Math.round(index * framesPerWord),
    endFrame: cue.startFrame + Math.round((index + 1) * framesPerWord),
  }));
}

/**
 * Group words into segments for higher-level animations (phrases, sentences).
 *
 * @param words - Array of word cues
 * @param wordsPerSegment - How many words per segment (default 3)
 * @returns Array of segment timings
 */
export interface SegmentTiming {
  text: string;
  startFrame: number;
  endFrame: number;
  words: WordCueType[];
}

export function groupWordsIntoSegments(
  words: WordCueType[],
  wordsPerSegment: number = 3,
): SegmentTiming[] {
  const segments: SegmentTiming[] = [];

  for (let i = 0; i < words.length; i += wordsPerSegment) {
    const wordGroup = words.slice(i, i + wordsPerSegment);
    if (wordGroup.length === 0) continue;

    const text = wordGroup.map((w) => w.text).join(' ');
    const startFrame = wordGroup[0].startFrame;
    const endFrame = wordGroup[wordGroup.length - 1].endFrame;

    segments.push({
      text,
      startFrame,
      endFrame,
      words: wordGroup,
    });
  }

  return segments;
}

/**
 * Compute easing value for a word based on its position in cue.
 *
 * Useful for staggered animations where each word has slightly different easing.
 *
 * @param wordIndex - Index of the word
 * @param totalWords - Total words in cue
 * @param easingFunction - Easing function to apply (optional)
 * @returns Easing value (0-1)
 */
export function computeWordStagger(
  wordIndex: number,
  totalWords: number,
  easingFunction: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' = 'linear',
): number {
  const normalized = wordIndex / Math.max(1, totalWords - 1);

  switch (easingFunction) {
    case 'easeIn':
      return normalized * normalized;
    case 'easeOut':
      return 1 - (1 - normalized) * (1 - normalized);
    case 'easeInOut':
      return normalized < 0.5 ? 2 * normalized * normalized : 1 - 2 * (1 - normalized) * (1 - normalized);
    case 'linear':
    default:
      return normalized;
  }
}

/**
 * Validate that subtitle cues have valid frame ranges.
 *
 * @param cues - Array of subtitle cues
 * @returns Array of validation errors (empty if all valid)
 */
export function validateSubtitleCues(cues: SubtitleCueType[]): string[] {
  const errors: string[] = [];

  cues.forEach((cue, index) => {
    if (cue.startFrame < 0) {
      errors.push(`Cue ${index}: startFrame cannot be negative (got ${cue.startFrame})`);
    }
    if (cue.endFrame <= cue.startFrame) {
      errors.push(`Cue ${index}: endFrame must be > startFrame (${cue.startFrame})`);
    }
    if (!cue.text || cue.text.trim().length === 0) {
      errors.push(`Cue ${index}: text cannot be empty`);
    }
    if (cue.words) {
      cue.words.forEach((word, wordIndex) => {
        if (word.startFrame < cue.startFrame) {
          errors.push(
            `Cue ${index}, word ${wordIndex}: word startFrame (${word.startFrame}) before cue start (${cue.startFrame})`,
          );
        }
        if (word.endFrame > cue.endFrame) {
          errors.push(
            `Cue ${index}, word ${wordIndex}: word endFrame (${word.endFrame}) after cue end (${cue.endFrame})`,
          );
        }
      });
    }
  });

  return errors;
}
