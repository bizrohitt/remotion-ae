/**
 * Frame / time math. All timing in the app is expressed in FRAMES
 * (Motion Canvas's native unit), not milliseconds. These helpers convert
 * between frames, seconds, and milliseconds at a given fps, and provide
 * common frame-aligned helpers.
 *
 * Pure functions, no state.
 */

/** Seconds -> frames at the given fps. Rounds to nearest frame. */
export function secondsToFrames(seconds: number, fps: number): number {
  return Math.round(seconds * fps);
}

/** Frames -> seconds at the given fps. */
export function framesToSeconds(frames: number, fps: number): number {
  return frames / fps;
}

/** Frames -> milliseconds at the given fps (for subtitle/SRT interop). */
export function framesToMs(frames: number, fps: number): number {
  return Math.round((frames / fps) * 1000);
}

/** Milliseconds -> frames at the given fps. */
export function msToFrames(ms: number, fps: number): number {
  return Math.round((ms / 1000) * fps);
}

/** Convert a `HH:MM:SS,mmm` SRT timestamp to frames. */
export function srtTimestampToFrames(stamp: string, fps: number): number {
  // Supports both SRT (comma ms) and VTT (dot ms) separators.
  const match = stamp.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})[.,](\d{1,3})$/);
  if (!match) {
    throw new Error(`Invalid timestamp: ${stamp}`);
  }
  const [, hh, mm, ss, ms] = match;
  const totalMs =
    Number(hh) * 3600_000 +
    Number(mm) * 60_000 +
    Number(ss) * 1000 +
    Number(ms.padEnd(3, '0'));
  return msToFrames(totalMs, fps);
}

/** Convert frames to an `HH:MM:SS,mmm` SRT timestamp. */
export function framesToSrtTimestamp(frames: number, fps: number): string {
  const totalMs = framesToMs(frames, fps);
  const hh = Math.floor(totalMs / 3600_000);
  const mm = Math.floor((totalMs % 3600_000) / 60_000);
  const ss = Math.floor((totalMs % 60_000) / 1000);
  const ms = totalMs % 1000;
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(hh)}:${pad(mm)}:${pad(ss)},${pad(ms, 3)}`;
}

/**
 * Distribute N items across a duration. Returns each item's start frame
 * and the per-item duration so they tile the span evenly. Used by the
 * kinetic-typography / word-highlight templates.
 */
export function distributeAcross(
  count: number,
  startFrame: number,
  totalFrames: number,
): Array<{ startFrame: number; durationFrames: number }> {
  if (count <= 0) return [];
  const per = Math.floor(totalFrames / count);
  return Array.from({ length: count }, (_, i) => ({
    startFrame: startFrame + i * per,
    durationFrames: per,
  }));
}

/** Clamp a frame value into [0, total]. */
export function clampFrame(frame: number, total: number): number {
  return Math.max(0, Math.min(total, frame));
}
