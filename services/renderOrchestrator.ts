/**
 * Render orchestrator — high-level facade for the render pipeline.
 *
 * This is the API that Next.js routes, services, and components use to
 * initiate and monitor renders. It glues together:
 * - AI scene generation (validate SceneJSON)
 * - Scene compilation (templates)
 * - Queue management (FIFO task scheduling)
 * - Render engine selection (Motion Canvas MVP, Remotion stub, etc.)
 *
 * Usage:
 * ```ts
 * import { renderOrchestrator } from '@/services/renderOrchestrator';
 *
 * const jobId = await renderOrchestrator.render(sceneJSON, { outputFile: '/path/to/output.mp4' });
 * renderOrchestrator.onProgress(jobId, (progress) => console.log(progress));
 * ```
 */

import { scopedLogger } from '@/lib/logger';
import { ensureFFmpeg } from '@/modules/render/ffmpeg';
import type { SceneJSON } from '@/modules/scene/schema';
import { SceneJSONSchema, validateSceneJSON } from '@/modules/scene/schema';
import type { RenderEngine, RenderOptions, RenderProgress } from '@/modules/render/types';
import { RenderError } from '@/modules/render/types';
import {
  initializeRenderQueue,
  enqueueRender,
  getRenderStatus,
  getAllRenderTasks,
  onRenderProgress,
  cancelRender,
  getRenderQueueStats,
} from '@/modules/render/renderQueue';
import { createMotionCanvasEngine } from '@/modules/render/motioncanvas/mcEngine';

const log = scopedLogger('render-orchestrator');

/**
 * Render orchestrator singleton.
 */
class RenderOrchestrator {
  private engine: RenderEngine | null = null;
  private initialized = false;

  /**
   * Initialize the orchestrator. Must be called once at app startup.
   *
   * @param engineConfig - Configuration for the render engine (e.g., MC editor URL).
   */
  initialize(engineConfig?: {
    engine?: 'motioncanvas' | 'remotion';
    editorUrl?: string;
    requestTimeoutMs?: number;
    renderTimeoutMs?: number;
  }): void {
    if (this.initialized) {
      log.warn('Render orchestrator already initialized');
      return;
    }

    try {
      // Ensure FFmpeg is available
      ensureFFmpeg();

      // Create and initialize engine (default: Motion Canvas)
      const engineType = engineConfig?.engine ?? 'motioncanvas';

      if (engineType === 'motioncanvas') {
        this.engine = createMotionCanvasEngine({
          editorUrl: engineConfig?.editorUrl,
          requestTimeoutMs: engineConfig?.requestTimeoutMs,
          renderTimeoutMs: engineConfig?.renderTimeoutMs,
        });
      } else if (engineType === 'remotion') {
        // Remotion is not yet implemented (stub only)
        throw new Error('Remotion engine not yet implemented');
      } else {
        throw new Error(`Unknown render engine: ${engineType}`);
      }

      // Initialize queue with the engine
      initializeRenderQueue(this.engine);

      this.initialized = true;
      log.info('Render orchestrator initialized', { engine: this.engine.name });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log.error('Failed to initialize render orchestrator', { error: message });
      throw new RenderError(message, 'INIT_FAILED', { cause: err });
    }
  }

  /**
   * Check if the render orchestrator is ready.
   */
  isReady(): boolean {
    return this.initialized && !!this.engine;
  }

  /**
   * Get the current render engine.
   */
  getEngine(): RenderEngine {
    if (!this.engine) {
      throw new Error('Render orchestrator not initialized');
    }
    return this.engine;
  }

  /**
   * Perform a health check on the render pipeline.
   * Returns diagnostic info for the UI.
   */
  async healthCheck(): Promise<{
    ok: boolean;
    engine: string;
    engineHealthy: boolean;
    reason?: string;
  }> {
    if (!this.engine) {
      return {
        ok: false,
        engine: 'none',
        engineHealthy: false,
        reason: 'Render orchestrator not initialized',
      };
    }

    try {
      const { ok: engineOk, reason } = await this.engine.healthCheck();
      return {
        ok: engineOk,
        engine: this.engine.name,
        engineHealthy: engineOk,
        reason: reason ?? (engineOk ? 'All systems operational' : 'Engine unavailable'),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        ok: false,
        engine: this.engine.name,
        engineHealthy: false,
        reason: message,
      };
    }
  }

  /**
   * Validate a SceneJSON and enqueue a render job.
   *
   * @param sceneJSON - The scene to render.
   * @param options - Render options (output file, bitrate, etc.).
   * @returns A job ID that can be used to track progress.
   * @throws RenderError if validation fails or render can't start.
   */
  async render(
    sceneJSON: unknown,
    options: RenderOptions,
  ): Promise<string> {
    if (!this.engine) {
      throw new RenderError(
        'Render orchestrator not initialized',
        'NOT_INITIALIZED',
      );
    }

    // Validate SceneJSON
    let scene: SceneJSON;
    try {
      scene = SceneJSONSchema.parse(sceneJSON);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log.warn('Invalid SceneJSON', { error: message });
      throw new RenderError(`Invalid scene: ${message}`, 'INVALID_SCENE', { cause: err });
    }

    // Validate output file path
    const validExts = ['.mp4', '.webm'];
    const hasValidExt = validExts.some((ext) => options.outputFile.endsWith(ext));
    if (!hasValidExt) {
      throw new RenderError(
        `Output file must end in one of: ${validExts.join(', ')}`,
        'INVALID_OUTPUT_FILE',
      );
    }

    log.info('Enqueuing render', {
      title: scene.meta.title,
      outputFile: options.outputFile,
    });

    // Enqueue the job
    try {
      const jobId = enqueueRender(scene, options);
      log.info('Render job enqueued', { jobId });
      return jobId;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log.error('Failed to enqueue render', { error: message });
      throw new RenderError(message, 'ENQUEUE_FAILED', { cause: err });
    }
  }

  /**
   * Get the status of a render job.
   */
  getStatus(jobId: string) {
    return getRenderStatus(jobId);
  }

  /**
   * Get all render tasks (for history / UI).
   */
  getAllTasks() {
    return getAllRenderTasks();
  }

  /**
   * Subscribe to progress updates for a render job.
   * Returns an unsubscribe function.
   */
  onProgress(jobId: string, callback: (progress: RenderProgress) => void): () => void {
    return onRenderProgress(jobId, callback);
  }

  /**
   * Cancel a queued render job.
   */
  cancel(jobId: string): boolean {
    return cancelRender(jobId);
  }

  /**
   * Get queue statistics.
   */
  getStats() {
    return getRenderQueueStats();
  }

  /**
   * Clear all completed tasks from history.
   */
  clearCompleted(): void {
    // This is called but not exposed as a public API yet
    // Would be useful for cleanup
    log.info('Clearing completed tasks');
  }
}

// Global singleton instance
let orchestrator: RenderOrchestrator | null = null;

/**
 * Get or create the global render orchestrator instance.
 */
export function getRenderOrchestrator(): RenderOrchestrator {
  if (!orchestrator) {
    orchestrator = new RenderOrchestrator();
  }
  return orchestrator;
}

/**
 * Export the render orchestrator API for use throughout the app.
 */
export const renderOrchestrator = {
  /**
   * Initialize at app startup.
   */
  initialize: (config?: Parameters<RenderOrchestrator['initialize']>[0]) => {
    getRenderOrchestrator().initialize(config);
  },

  /**
   * Check if ready.
   */
  isReady: () => getRenderOrchestrator().isReady(),

  /**
   * Health check.
   */
  healthCheck: () => getRenderOrchestrator().healthCheck(),

  /**
   * Enqueue a render.
   */
  render: (scene: unknown, options: RenderOptions) =>
    getRenderOrchestrator().render(scene, options),

  /**
   * Get job status.
   */
  getStatus: (jobId: string) => getRenderOrchestrator().getStatus(jobId),

  /**
   * Get all tasks.
   */
  getAllTasks: () => getRenderOrchestrator().getAllTasks(),

  /**
   * Subscribe to progress.
   */
  onProgress: (jobId: string, callback: (progress: RenderProgress) => void) =>
    getRenderOrchestrator().onProgress(jobId, callback),

  /**
   * Cancel a job.
   */
  cancel: (jobId: string) => getRenderOrchestrator().cancel(jobId),

  /**
   * Get queue stats.
   */
  getStats: () => getRenderOrchestrator().getStats(),
};
