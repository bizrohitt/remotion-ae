/**
 * Script: ensure-ffmpeg.ts
 * Verifies that FFmpeg is available (either system-wide or via the
 * @motion-canvas/ffmpeg bundled binary). Run: npx tsx scripts/ensure-ffmpeg.ts
 */
import { scopedLogger } from '../lib/logger';

const log = scopedLogger('ensure-ffmpeg');

async function main() {
  log.info('Checking FFmpeg availability...');

  // Try system FFmpeg
  try {
    const { execSync } = await import('node:child_process');
    const version = execSync('ffmpeg -version', { encoding: 'utf-8' }).split('\n')[0];
    log.info(`System FFmpeg found: ${version}`);
    return;
  } catch {
    log.info('System FFmpeg not found. Will use @motion-canvas/ffmpeg bundled binary.');
  }

  // Check bundled
  try {
    // @ts-ignore
    const { getFfprobePath, getFfmpegPath } = await import('@motion-canvas/ffmpeg');
    const ffmpegPath = await getFfmpegPath();
    const ffprobePath = await getFfprobePath();
    log.info(`Bundled FFmpeg: ${ffmpegPath}`);
    log.info(`Bundled FFprobe: ${ffprobePath}`);
  } catch {
    log.warn('Bundled FFmpeg not found. Run npm install in mc-project/ first.');
  }
}

main().catch((e) => {
  log.error('FFmpeg check failed', { error: String(e) });
  process.exit(1);
});
