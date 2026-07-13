/**
 * Subtitles Engine — parsing and timeline management for video subtitles.
 *
 * Supported formats:
 * - SRT (SubRip)
 * - VTT (WebVTT)
 * - JSON (Custom timeline)
 *
 * Features:
 * - Auto-format detection
 * - Word-level timing extraction
 * - Error handling with diagnostics
 * - Unified API across formats
 *
 * Usage:
 * ```ts
 * import { parseSubtitles, timelineToWords } from '@/modules/subtitles';
 *
 * const timeline = parseSubtitles(srtContent, 'srt');
 * const enriched = timelineToWords(timeline);
 *
 * // Access word timings for animations
 * enriched.cues.forEach(cue => {
 *   cue.words?.forEach(word => {
 *     console.log(`${word.word}: ${word.startOffset} - ${word.endOffset}`);
 *   });
 * });
 * ```
 */

export * from './types';
export * from './subtitleService';
export * from './subtitleConverter';
