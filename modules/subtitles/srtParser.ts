/**
 * SRT (SubRip) subtitle parser.
 *
 * SRT format:
 * ```
 * 1
 * 00:00:01,000 --> 00:00:05,000
 * This is the first subtitle
 *
 * 2
 * 00:00:06,000 --> 00:00:10,000
 * This is the second subtitle
 * ```
 *
 * Each cue is: sequence number, timecode, text, blank line.
 */

import { scopedLogger } from '@/lib/logger';
import type { SubtitleCue, SubtitleTimeline } from './types';
import { SubtitleParseError } from './types';

const log = scopedLogger('srt-parser');

/**
 * Parse an SRT file (text) and return a SubtitleTimeline.
 *
 * @param srtText - The raw SRT file content.
 * @param name - Optional name for the timeline (defaults to 'SRT').
 * @returns Parsed SubtitleTimeline.
 * @throws SubtitleParseError if parsing fails.
 */
export function parseSRT(srtText: string, name = 'SRT'): SubtitleTimeline {
  const lines = srtText.split('\n');
  const cues: SubtitleCue[] = [];
  let lineNum = 0;

  try {
    while (lineNum < lines.length) {
      const line = lines[lineNum].trim();
      lineNum++;

      // Skip empty lines and comments
      if (!line || line.startsWith('#')) {
        continue;
      }

      // Check if this line is a sequence number
      if (!/^\d+$/.test(line)) {
        log.warn('Unexpected line format', { lineNum, line });
        continue;
      }

      // Next line should be timecode
      const timecodeLine = lines[lineNum]?.trim();
      lineNum++;

      if (!timecodeLine || !timecodeLine.includes('-->')) {
        throw new SubtitleParseError(
          'Expected timecode line after cue number',
          lineNum,
          timecodeLine,
        );
      }

      // Parse timecode
      const [startStr, endStr] = timecodeLine.split('-->').map((s) => s.trim());
      const startMs = parseTimecode(startStr);
      const endMs = parseTimecode(endStr);

      if (startMs === null || endMs === null) {
        throw new SubtitleParseError(
          'Invalid timecode format',
          lineNum,
          timecodeLine,
        );
      }

      // Collect text lines until the next blank line
      const textLines: string[] = [];
      while (lineNum < lines.length) {
        const textLine = lines[lineNum];
        if (textLine.trim() === '') {
          lineNum++;
          break;
        }
        textLines.push(textLine);
        lineNum++;
      }

      if (textLines.length === 0) {
        throw new SubtitleParseError(
          'Cue has no text content',
          lineNum - 1,
        );
      }

      const text = textLines.join('\n');
      const cueId = `cue-${cues.length}`;

      cues.push({
        id: cueId,
        startMs,
        endMs,
        text,
        plainText: stripHTML(text),
      });
    }
  } catch (err) {
    if (err instanceof SubtitleParseError) {
      throw err;
    }
    throw new SubtitleParseError(
      err instanceof Error ? err.message : String(err),
      lineNum,
    );
  }

  if (cues.length === 0) {
    log.warn('No cues parsed from SRT', { text: srtText.slice(0, 100) });
  }

  const durationMs = cues.length > 0 ? Math.max(...cues.map((c) => c.endMs)) : 0;

  return {
    name,
    cues,
    durationMs,
    meta: {
      source: 'srt',
      format: 'srt',
      importedAt: new Date().toISOString(),
    },
  };
}

/**
 * Parse a timecode string (HH:MM:SS,mmm) to milliseconds.
 * Returns null if invalid.
 */
function parseTimecode(timecodeStr: string): number | null {
  // Format: HH:MM:SS,mmm or HH:MM:SS.mmm
  const match = timecodeStr.match(/(\d{1,2}):(\d{2}):(\d{2})[,.](\d{3})/);
  if (!match) return null;

  const [, hoursStr, minsStr, secsStr, msStr] = match;
  const hours = Number(hoursStr);
  const mins = Number(minsStr);
  const secs = Number(secsStr);
  const ms = Number(msStr);

  return hours * 3600000 + mins * 60000 + secs * 1000 + ms;
}

/**
 * Strip HTML/markup tags from subtitle text.
 * SRT can contain basic HTML tags for styling (though most ignore them).
 */
function stripHTML(text: string): string {
  return text
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ') // Replace HTML entities
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}
