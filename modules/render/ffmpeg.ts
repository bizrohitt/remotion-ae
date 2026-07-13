/**
 * FFmpeg resolver — locates the FFmpeg binary that Motion Canvas bundles.
 *
 * Motion Canvas ships with an embedded FFmpeg binary in the
 * @motion-canvas/ffmpeg package. This module ensures it's available
 * and provides the path to it.
 *
 * The Motion Canvas FFmpeg exporter uses this under the hood, but we
 * also need it for direct command-line FFmpeg operations (e.g., probing,
 * post-processing).
 */

import { execSync, spawnSync } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('ffmpeg-resolver');

/**
 * Try to resolve the FFmpeg binary path.
 *
 * Priority:
 * 1. FFMPEG_PATH environment variable (if set and exists)
 * 2. Motion Canvas bundled FFmpeg
 * 3. System PATH (ffmpeg command globally available)
 *
 * @returns The absolute path to the ffmpeg executable, or null if not found.
 */
export function resolveFFmpegPath(): string | null {
  // 1. Check env override
  const envPath = process.env.FFMPEG_PATH;
  if (envPath && existsSync(envPath)) {
    log.debug('Using FFMPEG_PATH from environment', { path: envPath });
    return envPath;
  }

  // 2. Try Motion Canvas bundled FFmpeg
  // @motion-canvas/ffmpeg exports getBinaryPath() if available
  try {
    // Dynamically require the module so it's only loaded if needed
    // eslint-disable-next-line @typescript-eslint/no-require-imports, global-require
    const ffmpeg = require('@motion-canvas/ffmpeg');
    if (ffmpeg.getBinaryPath && typeof ffmpeg.getBinaryPath === 'function') {
      const binaryPath = ffmpeg.getBinaryPath();
      if (binaryPath && existsSync(binaryPath)) {
        log.debug('Using Motion Canvas bundled FFmpeg', { path: binaryPath });
        return binaryPath;
      }
    }
  } catch (err) {
    log.debug('Could not load @motion-canvas/ffmpeg', {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 3. Try to find ffmpeg in system PATH
  try {
    const result = spawnSync('which', ['ffmpeg'], { encoding: 'utf8' });
    if (result.status === 0 && result.stdout) {
      const systemFFmpeg = result.stdout.trim();
      log.debug('Using system FFmpeg from PATH', { path: systemFFmpeg });
      return systemFFmpeg;
    }
  } catch (err) {
    log.debug('Could not find ffmpeg in system PATH', {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  log.warn('FFmpeg binary not found. Render pipeline will fail.');
  return null;
}

/**
 * Ensure FFmpeg is available. Throws if not found.
 *
 * @throws Error if FFmpeg cannot be resolved.
 */
export function ensureFFmpeg(): string {
  const ffmpegPath = resolveFFmpegPath();
  if (!ffmpegPath) {
    throw new Error(
      'FFmpeg binary not found. Install via npm install @motion-canvas/ffmpeg or set FFMPEG_PATH.',
    );
  }
  return ffmpegPath;
}

/**
 * Get FFmpeg version string, or null if not available.
 *
 * Useful for health checks and diagnostics.
 */
export function getFFmpegVersion(): string | null {
  const ffmpegPath = resolveFFmpegPath();
  if (!ffmpegPath) return null;

  try {
    const result = spawnSync(ffmpegPath, ['-version'], {
      encoding: 'utf8',
      timeout: 5000,
    });
    if (result.status === 0 && result.stdout) {
      // First line: "ffmpeg version ..."
      return result.stdout.split('\n')[0];
    }
  } catch (err) {
    log.debug('Could not get FFmpeg version', {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return null;
}

/**
 * Probe a video file for metadata using FFprobe.
 *
 * Returns basic info: duration (ms), width, height, fps.
 *
 * @param filePath - Path to the video file.
 * @returns Video metadata or null if probe fails.
 */
export function probeVideo(
  filePath: string,
): { durationMs: number; width: number; height: number; fps: number } | null {
  const ffmpegPath = resolveFFmpegPath();
  if (!ffmpegPath) return null;

  // Assume ffprobe is in the same directory as ffmpeg
  const ffprobePath = ffmpegPath.replace(/ffmpeg$/, 'ffprobe');
  if (!existsSync(ffprobePath)) {
    log.warn('ffprobe not found', { expectedPath: ffprobePath });
    return null;
  }

  try {
    // Get stream info in JSON format
    const result = spawnSync(
      ffprobePath,
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=duration,width,height,r_frame_rate',
        '-of',
        'json',
        filePath,
      ],
      { encoding: 'utf8', timeout: 30000 },
    );

    if (result.status === 0 && result.stdout) {
      const data = JSON.parse(result.stdout);
      if (data.streams && data.streams[0]) {
        const stream = data.streams[0];
        const fpsStr = stream.r_frame_rate; // e.g., "30/1" or "24000/1001"
        const fpsParts = fpsStr?.split('/') || ['30', '1'];
        const fps = Number(fpsParts[0]) / Number(fpsParts[1]);

        return {
          durationMs: Math.round((Number(stream.duration) || 0) * 1000),
          width: stream.width || 1920,
          height: stream.height || 1080,
          fps: Math.round(fps),
        };
      }
    }
  } catch (err) {
    log.debug('FFprobe failed', {
      file: filePath,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return null;
}
