/**
 * WebVTT (Video Text Tracks) subtitle parser.
 *
 * VTT format (similar to SRT but with header):
 * ```
 * WEBVTT
 *
 * 00:00:01.000 --> 00:00:05.000
 * This is the first subtitle
 *
 * 00:00:06.000 --> 00:00:10.000
 * This is the second subtitle
 * ```
 *
 * Differences from SRT:
 * - Starts with "WEBVTT" header
 * - Timecodes use periods instead of commas (HH:MM:SS.mmm)
 * - No sequence numbers
 * - Supports cue IDs before timecode
 * - Supports positioning and styling
 */

import { scopedLogger } from '@/lib/logger';
import type { SubtitleCue, SubtitleTimeline } from './types';
import { SubtitleParseError } from './types';

const log = scopedLogger('vtt-parser');

/**
 * Parse a WebVTT file (text) and return a SubtitleTimeline.
 *
 * @param vttText - The raw VTT file content.
 * @param name - Optional name for the timeline (defaults to 'WebVTT').
 * @returns Parsed SubtitleTimeline.
 * @throws SubtitleParseError if parsing fails.
 */
export function parseVTT(vttText: string, name = 'WebVTT'): SubtitleTimeline {
  const lines = vttText.split('\n');
  const cues: SubtitleCue[] = [];
  let lineNum = 0;

  try {
    // Check for VTT header
    const header = lines[0]?.trim();
    if (!header || !header.startsWith('WEBVTT')) {
      log.warn('VTT file missing WEBVTT header', { header });
      // Still try to parse (some files omit it)
    } else {
      lineNum = 1;
    }

    // Skip to first cue
    while (lineNum < lines.length && lines[lineNum].trim() === '') {
      lineNum++;
    }

    while (lineNum < lines.length) {
      const line = lines[lineNum].trim();

      // Skip empty lines and notes
      if (!line || line.startsWith('NOTE')) {
        lineNum++;
        // If it's a NOTE, skip until the next blank line
        if (line.startsWith('NOTE')) {
          while (lineNum < lines.length && lines[lineNum].trim() !== '') {
            lineNum++;
          }
        }
        continue;
      }

      // Check if this is a timecode line or a cue ID
      let cueId = `cue-${cues.length}`;
      let timecodeLine = line;

      // If this line doesn't contain -->, it might be a cue ID
      if (!line.includes('-->')) {
        cueId = line;
        lineNum++;
        timecodeLine = lines[lineNum]?.trim() || '';
      }

      if (!timecodeLine || !timecodeLine.includes('-->')) {
        log.warn('Expected timecode line', { lineNum, line: timecodeLine });
        lineNum++;
        continue;
      }

      lineNum++;

      // Parse timecode
      const timecodePart = timecodeLine.split('-->')[0].trim();
      const endcodePart = timecodeLine.split('-->')[1]?.trim() || '';

      const startMs = parseVTTTimecode(timecodePart);
      const endMs = parseVTTTimecode(endcodePart);

      if (startMs === null || endMs === null) {
        throw new SubtitleParseError(
          'Invalid VTT timecode format',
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
        continue; // Skip empty cues
      }

      const text = textLines.join('\n');

      cues.push({
        id: cueId,
        startMs,
        endMs,
        text,
        plainText: stripVTTMarkup(text),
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
    log.warn('No cues parsed from VTT', { text: vttText.slice(0, 100) });
  }

  const durationMs = cues.length > 0 ? Math.max(...cues.map((c) => c.endMs)) : 0;

  return {
    name,
    cues,
    durationMs,
    meta: {
      source: 'vtt',
      format: 'vtt',
      importedAt: new Date().toISOString(),
    },
  };
}

/**
 * Parse a VTT timecode string (HH:MM:SS.mmm or MM:SS.mmm).
 * Returns null if invalid.
 */
function parseVTTTimecode(timecodeStr: string): number | null {
  // VTT allows HH:MM:SS.mmm or MM:SS.mmm
  const match = timecodeStr.match(
    /(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\.(\d{3})/,
  );
  if (!match) return null;

  const [, hoursStr, minsStr, secsStr, msStr] = match;
  const hours = hoursStr ? Number(hoursStr) : 0;
  const mins = Number(minsStr);
  const secs = Number(secsStr);
  const ms = Number(msStr);

  return hours * 3600000 + mins * 60000 + secs * 1000 + ms;
}

/**
 * Strip VTT markup from subtitle text.
 * VTT supports tags like <v Speaker>, <c>, <i>, <b>, <u>, etc.
 */
function stripVTTMarkup(text: string): string {
  return text
    .replace(/<v\s+[^>]*>/g, '') // Remove voice tags
    .replace(/<[^>]*>/g, '') // Remove other tags
    .replace(/&nbsp;/g, ' ') // Replace HTML entities
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}
