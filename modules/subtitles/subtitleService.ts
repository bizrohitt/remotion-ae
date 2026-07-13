/**
 * Subtitle Service — unified API for parsing and handling subtitles.
 *
 * This module provides:
 * - Auto-detection of subtitle format (by file extension or content)
 * - Unified parsing API supporting SRT, VTT, and JSON timelines
 * - Word-level timing extraction
 * - Error handling with meaningful diagnostics
 */

import { scopedLogger } from '@/lib/logger';
import { parseSRT } from './srtParser';
import { parseVTT } from './vttParser';
import { parseJSONTimeline } from './jsonTimelineParser';
import { timelineToWords, wordsToSegments } from './timelineToWords';
import type { SubtitleTimeline } from './types';
import { SubtitleParseError } from './types';

const log = scopedLogger('subtitle-service');

export type SubtitleFormat = 'srt' | 'vtt' | 'json' | 'auto';

/**
 * Parse subtitles from a text string.
 *
 * @param content - The subtitle file content.
 * @param format - Subtitle format: 'srt', 'vtt', 'json', or 'auto'.
 *   If 'auto', detection is attempted via magic bytes.
 * @param name - Optional name for the timeline.
 * @returns Parsed SubtitleTimeline.
 * @throws SubtitleParseError if parsing fails.
 */
export function parseSubtitles(
  content: string,
  format: SubtitleFormat = 'auto',
  name?: string,
): SubtitleTimeline {
  try {
    // Auto-detect format if requested
    if (format === 'auto') {
      format = detectFormat(content);
      log.debug('Auto-detected format', { format });
    }

    let timeline: SubtitleTimeline;

    switch (format) {
      case 'srt':
        timeline = parseSRT(content, name);
        break;
      case 'vtt':
        timeline = parseVTT(content, name);
        break;
      case 'json':
        timeline = parseJSONTimeline(content);
        if (name) timeline.name = name;
        break;
      default:
        throw new SubtitleParseError(`Unknown subtitle format: ${format}`);
    }

    // Enrich with word timing
    const enriched = timelineToWords(timeline);
    log.debug('Successfully parsed subtitles', {
      format,
      cueCount: enriched.cues.length,
      duration: enriched.durationMs,
    });

    return enriched;
  } catch (err) {
    if (err instanceof SubtitleParseError) {
      throw err;
    }
    throw new SubtitleParseError(
      err instanceof Error ? err.message : String(err),
    );
  }
}

/**
 * Parse subtitles from a File object.
 *
 * Determines format from file extension or content.
 *
 * @param file - The file to parse.
 * @param format - Optional format override.
 * @returns Promise<SubtitleTimeline>
 */
export async function parseSubtitlesFile(
  file: File,
  format?: SubtitleFormat,
): Promise<SubtitleTimeline> {
  try {
    const content = await file.text();

    // If no format provided, detect from extension
    if (!format || format === 'auto') {
      format = detectFormatFromExtension(file.name);
    }

    return parseSubtitles(content, format, file.name);
  } catch (err) {
    throw new SubtitleParseError(
      `Failed to parse file ${file.name}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

/**
 * Parse subtitles from a URL.
 *
 * Attempts to detect format from URL path or HTTP headers.
 * CORS must be configured on the server.
 *
 * @param url - The URL to fetch.
 * @param format - Optional format override.
 * @returns Promise<SubtitleTimeline>
 */
export async function parseSubtitlesURL(
  url: string,
  format?: SubtitleFormat,
): Promise<SubtitleTimeline> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const content = await response.text();

    // If no format provided, detect from URL path or Content-Type header
    if (!format || format === 'auto') {
      format =
        detectFormatFromExtension(url) ||
        detectFormatFromContentType(response.headers.get('content-type'));
    }

    return parseSubtitles(content, format, url);
  } catch (err) {
    throw new SubtitleParseError(
      `Failed to fetch subtitles from ${url}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

/**
 * Detect subtitle format from file extension.
 *
 * @param filename - Filename or URL path.
 * @returns Detected format or 'auto'.
 */
function detectFormatFromExtension(filename: string): SubtitleFormat {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.srt')) return 'srt';
  if (lower.endsWith('.vtt')) return 'vtt';
  if (lower.endsWith('.json')) return 'json';
  return 'auto';
}

/**
 * Detect subtitle format from HTTP Content-Type header.
 *
 * @param contentType - The Content-Type header value.
 * @returns Detected format or undefined.
 */
function detectFormatFromContentType(
  contentType: string | null,
): SubtitleFormat | undefined {
  if (!contentType) return undefined;
  const lower = contentType.toLowerCase();
  if (lower.includes('json')) return 'json';
  if (lower.includes('vtt') || lower.includes('webvtt')) return 'vtt';
  if (lower.includes('srt') || lower.includes('subrip')) return 'srt';
  return undefined;
}

/**
 * Detect subtitle format from content (magic bytes / patterns).
 *
 * @param content - The file content.
 * @returns Detected format.
 */
function detectFormat(content: string): SubtitleFormat {
  const trimmed = content.trim();

  // VTT header
  if (trimmed.startsWith('WEBVTT')) {
    return 'vtt';
  }

  // JSON
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch {
      // Not valid JSON, fall through
    }
  }

  // SRT: starts with a number followed by newline, then timecode
  if (/^\d+\s*\n\d{2}:\d{2}:\d{2}/.test(trimmed)) {
    return 'srt';
  }

  // VTT timecode without header (fallback)
  if (/^\d{2}:\d{2}:\d{2}[.,]\d{3}\s*-->/m.test(trimmed)) {
    return 'vtt';
  }

  // Default to SRT (most common)
  log.warn('Could not auto-detect subtitle format, defaulting to SRT');
  return 'srt';
}

/**
 * Export utility functions for advanced use cases.
 */
export {
  parseSRT,
  parseVTT,
  parseJSONTimeline,
  timelineToWords,
  wordsToSegments,
};
