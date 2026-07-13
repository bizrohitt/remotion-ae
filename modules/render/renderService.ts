/**
 * Render Service — high-level facade for common render operations.
 *
 * Provides a simplified API over the render orchestrator/queue for:
 * - Quick renders with sensible defaults
 * - Output path management
 * - Job tracking utilities
 *
 * This is a convenience layer; advanced usage should call
 * renderOrchestrator or renderQueue directly.
 */

import { scopedLogger } from '@/lib/logger';
import { outputFile as resolveOutputPath } from '@/lib/paths';
import { renderOrchestrator } from '@/services/renderOrchestrator';
import type { RenderOptions, RenderProgress, RenderTask } from './types';

const log = scopedLogger('render-service');

/**
 * Default render options applied when not explicitly provided.
 */
const DEFAULT_RENDER_OPTIONS: Partial<RenderOptions> = {
  format: 'mp4',
  // bitrate and crf use Motion Canvas defaults
};

/**
 * Render a scene with automatic output path generation.
 *
 * @param scene - Validated SceneJSON
 * @param options - Override options (outputFile is optional; auto-generated if omitted)
 * @returns Job ID for tracking
 */
export async function quickRender(
  scene: unknown,
  options: Omit<RenderOptions, 'outputFile'> & { outputFile?: string } = {},
): Promise<string> {
  const title = (scene as { meta?: { title?: string } })?.meta?.title ?? 'untitled';
  const slugifiedTitle = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const finalOutputFile = options.outputFile ?? resolveOutputPath(`${slugifiedTitle}.mp4`);

  log.info('Quick render requested', {
    title: (scene as { meta?: { title?: string } })?.meta?.title ?? 'untitled',
    outputFile: finalOutputFile,
  });

  return renderOrchestrator.render(scene, { ...DEFAULT_RENDER_OPTIONS, ...options, outputFile: finalOutputFile });
}

/**
 * Get the current status of a render job with a more convenient API.
 */
export function getRenderStatus(jobId: string): RenderTask | undefined {
  return renderOrchestrator.getStatus(jobId);
}

/**
 * Subscribe to progress events for a render job.
 * Returns an unsubscribe function.
 */
export function onRenderProgress(
  jobId: string,
  callback: (progress: RenderProgress) => void,
): () => void {
  return renderOrchestrator.onProgress(jobId, callback);
}

/**
 * Cancel a queued render job.
 */
export function cancelRender(jobId: string): boolean {
  return renderOrchestrator.cancel(jobId);
}

/**
 * Get all render tasks (history).
 */
export function getAllRenderTasks(): RenderTask[] {
  return renderOrchestrator.getAllTasks();
}

/**
 * Check if the render pipeline is healthy.
 */
export async function checkRenderHealth(): Promise<{
  ok: boolean;
  engine: string;
  engineHealthy: boolean;
  reason?: string;
}> {
  return renderOrchestrator.healthCheck();
}

/**
 * Get render queue statistics.
 */
export function getRenderStats(): {
  queued: number;
  active: boolean;
  completed: number;
  failed: number;
} {
  return renderOrchestrator.getStats();
}

/**
 * Initialize the render service (delegates to orchestrator).
 * Call once at app startup.
 */
export function initializeRenderService(config?: {
  engine?: 'motioncanvas' | 'remotion';
  editorUrl?: string;
  requestTimeoutMs?: number;
  renderTimeoutMs?: number;
}): void {
  renderOrchestrator.initialize(config);
}

/**
 * Check if render service is ready.
 */
export function isRenderServiceReady(): boolean {
  return renderOrchestrator.isReady();
}