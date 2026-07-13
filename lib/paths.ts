/**
 * Absolute path constants for the app.
 *
 * All filesystem access goes through these helpers so that the render
 * pipeline, storage layer, and scene compiler never hard-code paths.
 *
 * Pure module — no runtime side effects, safe to import anywhere.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Resolve the project root reliably across ESM (tsx scripts) and CJS
 * (Next.js server). `process.cwd()` is the project root in both contexts
 * because Next and our scripts are always launched from repo root.
 */
export const PROJECT_ROOT = process.cwd();

/** The Motion Canvas Vite project (a separate app Next.js drives). */
export const MC_PROJECT_DIR = path.resolve(PROJECT_ROOT, 'mc-project');

/** Where generated scene .tsx files are written by the scene compiler. */
export const MC_SCENES_DIR = path.resolve(MC_PROJECT_DIR, 'src', 'scenes');

/** Where generated scene .tsx files live (kept separate from hand-written). */
export const MC_GENERATED_SCENES_DIR = path.resolve(MC_SCENES_DIR, 'generated');

/** Motion Canvas project entry. */
export const MC_PROJECT_ENTRY = path.resolve(MC_PROJECT_DIR, 'src', 'project.ts');

/** Output directory for rendered MP4s. */
export function outputDir(): string {
  const fromEnv = process.env.OUTPUT_DIR;
  return path.resolve(PROJECT_ROOT, fromEnv ?? 'output');
}

/** Full path for a rendered MP4 by name. */
export function outputFile(name: string): string {
  return path.resolve(outputDir(), name.endsWith('.mp4') ? name : `${name}.mp4`);
}

/** Optional override for the FFmpeg binary path. */
export function ffmpegPath(): string | undefined {
  return process.env.FFMPEG_PATH?.trim() || undefined;
}

/** Motion Canvas editor dev-server port. */
export function mcDevPort(): number {
  return Number(process.env.MC_DEV_PORT ?? 9000);
}
