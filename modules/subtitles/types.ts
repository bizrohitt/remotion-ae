/**
 * Subtitle types — common data structures for all subtitle formats.
 *
 * A subtitle system in this app supports:
 * - SRT (SubRip) files (.srt)
 * - WebVTT (Video Text Tracks) files (.vtt)
 * - Custom JSON timelines
 *
 * All are normalized to a common timeline representation.
 */

/**
 * A single subtitle cue with timing and content.
 */
export interface SubtitleCue {
  /** Unique identifier for this cue (e.g., sequence number or UUID). */
  id: string;

  /** Start time in milliseconds. */
  startMs: number;

  /** End time in milliseconds. */
  endMs: number;

  /** The subtitle text (may contain formatting). */
  text: string;

  /**
   * Optional: parsed text content (stripped of HTML/formatting).
   * Populated by timelineToWords().
   */
  plainText?: string;

  /**
   * Optional: word-level timing information.
   * Populated by timelineToWords().
   */
  words?: SubtitleWord[];

  /**
   * Optional: styling hints (bold, italic, color, etc.).
   * Format-specific; can be ignored by renderers.
   */
  style?: Record<string, unknown>;
}

/**
 * Word-level timing information extracted from a cue.
 * Useful for karaoke-style or highlighted-word animations.
 */
export interface SubtitleWord {
  /** The word text. */
  word: string;

  /** Start offset within the cue's duration (0–1 range). */
  startOffset: number;

  /** End offset within the cue's duration (0–1 range). */
  endOffset: number;

  /** Index of the word in the cue (0-based). */
  index: number;
}

/**
 * A complete subtitle timeline (all cues in sequence).
 */
export interface SubtitleTimeline {
  /** Display name (e.g., filename, language). */
  name: string;

  /** ISO 639-1 language code (e.g., 'en', 'es'). Optional. */
  language?: string;

  /** All cues in chronological order. */
  cues: SubtitleCue[];

  /** Total duration in milliseconds. */
  durationMs: number;

  /**
   * Metadata about the source file (for debugging/reference).
   */
  meta?: {
    source?: string;
    format?: 'srt' | 'vtt' | 'json';
    importedAt?: string;
  };
}

/**
 * Parse error with context.
 */
export class SubtitleParseError extends Error {
  constructor(
    message: string,
    public line?: number,
    public context?: string,
  ) {
    super(message);
    this.name = 'SubtitleParseError';
  }
}
