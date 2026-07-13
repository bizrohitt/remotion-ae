/**
 * Render queue — FIFO task scheduler for render jobs.
 *
 * Ensures only one render executes at a time. Additional renders are
 * queued and executed sequentially.
 *
 * This is an in-memory queue (no persistence). Render status is available
 * via the API; clients can poll or subscribe to SSE.
 */

import { scopedLogger } from '@/lib/logger';
import { uid } from '@/lib/id';
import type { SceneJSON } from '@/modules/scene/schema';
import type { RenderEngine, RenderOptions, RenderProgress, RenderTask } from './types';
import { RenderError } from './types';

const log = scopedLogger('render-queue');

/**
 * Global render queue instance. In a production app, this would be backed
 * by a proper job queue service (e.g., Bull, RQ, Celery).
 */
class RenderQueue {
  private queue: RenderTask[] = [];
  private activeTask: RenderTask | null = null;
  private taskMap: Map<string, RenderTask> = new Map();
  private progressSubscribers: Map<string, Set<(progress: RenderProgress) => void>> =
    new Map();

  constructor(private engine: RenderEngine) {}

  /**
   * Enqueue a render job. Returns immediately with the job ID.
   */
  enqueue(scene: SceneJSON, options: RenderOptions): string {
    const jobId = `job-${uid()}`;
    const now = new Date().toISOString();

    const task: RenderTask = {
      jobId,
      scene,
      options,
      queuedAt: now,
      lastProgress: {
        jobId,
        stage: 'queued',
        progress: 0,
        message: 'Waiting in render queue...',
      },
      isActive: false,
      success: undefined,
    };

    this.queue.push(task);
    this.taskMap.set(jobId, task);

    log.info('Job enqueued', {
      jobId,
      queueSize: this.queue.length,
      sceneTitle: scene.meta.title,
    });

    // Trigger processing
    this.processNext().catch((err) => {
      log.error('Error processing queue', {
        error: err instanceof Error ? err.message : String(err),
      });
    });

    return jobId;
  }

  /**
   * Get the status of a job by ID.
   */
  getStatus(jobId: string): RenderTask | undefined {
    return this.taskMap.get(jobId);
  }

  /**
   * Get all tasks (for UI: showing render history / queue).
   */
  getAllTasks(): RenderTask[] {
    return Array.from(this.taskMap.values());
  }

  /**
   * Subscribe to progress updates for a specific job.
   * Calls the callback immediately with the current progress, then for each update.
   */
  subscribe(jobId: string, callback: (progress: RenderProgress) => void): () => void {
    if (!this.progressSubscribers.has(jobId)) {
      this.progressSubscribers.set(jobId, new Set());
    }

    this.progressSubscribers.get(jobId)!.add(callback);

    // Send current progress immediately
    const task = this.taskMap.get(jobId);
    if (task) {
      callback(task.lastProgress);
    }

    // Return unsubscribe function
    return () => {
      this.progressSubscribers.get(jobId)?.delete(callback);
    };
  }

  /**
   * Cancel a queued job. If it's already running, this has no effect
   * (cancellation mid-render is not supported yet).
   */
  cancel(jobId: string): boolean {
    const taskIndex = this.queue.findIndex((t) => t.jobId === jobId);
    if (taskIndex >= 0) {
      this.queue.splice(taskIndex, 1);
      log.info('Job cancelled', { jobId });
      return true;
    }
    return false;
  }

  /**
   * Clear all completed tasks from history.
   */
  clearCompleted(): void {
    const before = this.taskMap.size;
    for (const [jobId, task] of this.taskMap.entries()) {
      if (task.finishedAt && !task.isActive) {
        this.taskMap.delete(jobId);
      }
    }
    const after = this.taskMap.size;
    log.info('Cleared completed tasks', { count: before - after });
  }

  /**
   * Process the next job in the queue.
   */
  private async processNext(): Promise<void> {
    if (this.activeTask) {
      return;
    }

    const task = this.queue.shift();
    if (!task) {
      log.debug('Render queue is empty');
      return;
    }

    this.activeTask = task;
    task.isActive = true;
    task.startedAt = new Date().toISOString();

    log.info('Processing job', {
      jobId: task.jobId,
      queueRemaining: this.queue.length,
    });

    const maxRetries = task.options.retry?.maxRetries ?? 0;
    const baseDelay = task.options.retry?.baseDelayMs ?? 5000;

    try {
      await this.executeWithRetry(task, maxRetries, baseDelay);
    } catch (err) {
      const now = new Date().toISOString();
      const errorMessage = err instanceof Error ? err.message : String(err);
      const errorCode = err instanceof RenderError ? err.code : 'unknown_error';

      log.error('Job failed permanently', {
        jobId: task.jobId,
        error: errorMessage,
        retries: task.retryCount ?? 0,
      });

      task.success = false;
      task.finishedAt = now;
      if (!task.errors) task.errors = [];
      task.errors.push({
        attempt: (task.retryCount ?? 0) + 1,
        message: errorMessage,
        code: errorCode,
        timestamp: now,
      });

      task.lastProgress = {
        jobId: task.jobId,
        stage: 'error',
        progress: 0,
        message: `Render failed: ${errorMessage}`,
        error: { code: errorCode, message: errorMessage },
        finishedAt: now,
      };
      this.notifySubscribers(task.jobId, task.lastProgress);
    } finally {
      task.isActive = false;
      this.activeTask = null;
      log.info('Job finished', {
        jobId: task.jobId,
        success: task.success,
        retries: task.retryCount ?? 0,
        queueRemaining: this.queue.length,
      });
      if (this.queue.length > 0) {
        this.processNext().catch((err) => {
          log.error('Error processing next job', {
            error: err instanceof Error ? err.message : String(err),
          });
        });
      }
    }
  }

  /**
   * Execute a render with retry logic (exponential backoff).
   */
  private async executeWithRetry(
    task: RenderTask,
    maxRetries: number,
    baseDelayMs: number,
  ): Promise<void> {
    let attempt = 0;
    while (attempt <= maxRetries) {
      try {
        for await (const progress of this.engine.render(task.scene, task.options)) {
          task.lastProgress = progress;
          this.notifySubscribers(task.jobId, progress);

          if (progress.stage === 'done') {
            task.success = true;
            task.finishedAt = progress.finishedAt;
            task.durationMs = progress.durationMs;
            return;
          }

          if (progress.stage === 'error') {
            throw new RenderError(
              progress.error?.message ?? 'Render error',
              progress.error?.code ?? 'render_error',
              progress.error?.details,
            );
          }
        }
        return;
      } catch (err) {
        attempt++;
        task.retryCount = attempt;
        const errorMessage = err instanceof Error ? err.message : String(err);
        const errorCode = err instanceof RenderError ? err.code : 'unknown_error';

        if (!task.errors) task.errors = [];
        task.errors.push({
          attempt,
          message: errorMessage,
          code: errorCode,
          timestamp: new Date().toISOString(),
        });

        if (attempt > maxRetries) {
          throw err;
        }

        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        log.warn('Render attempt failed, retrying', {
          jobId: task.jobId,
          attempt,
          maxRetries,
          delayMs: delay,
          error: errorMessage,
        });

        task.lastProgress = {
          jobId: task.jobId,
          stage: 'queued',
          progress: 0,
          message: `Retrying in ${(delay / 1000).toFixed(0)}s (attempt ${attempt}/${maxRetries}): ${errorMessage}`,
        };
        this.notifySubscribers(task.jobId, task.lastProgress);

        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  /**
   * Notify all subscribers of a progress update.
   */
  private notifySubscribers(jobId: string, progress: RenderProgress): void {
    const subscribers = this.progressSubscribers.get(jobId);
    if (subscribers) {
      for (const callback of subscribers) {
        try {
          callback(progress);
        } catch (err) {
          log.warn('Error in progress subscriber', {
            jobId,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
    }
  }

  /**
   * Get queue statistics.
   */
  getStats(): {
    queued: number;
    active: boolean;
    completed: number;
    failed: number;
  } {
    return {
      queued: this.queue.length,
      active: !!this.activeTask,
      completed: Array.from(this.taskMap.values()).filter((t) => t.success === true).length,
      failed: Array.from(this.taskMap.values()).filter((t) => t.success === false).length,
    };
  }
}

// Global queue instance (initialized with engine in renderOrchestrator)
let globalQueue: RenderQueue | null = null;

/**
 * Initialize the global render queue with a specific engine.
 * Call this once at app startup.
 */
export function initializeRenderQueue(engine: RenderEngine): void {
  globalQueue = new RenderQueue(engine);
  log.info('Render queue initialized', { engine: engine.name });
}

/**
 * Get the global render queue instance.
 */
export function getRenderQueue(): RenderQueue {
  if (!globalQueue) {
    throw new Error(
      'Render queue not initialized. Call initializeRenderQueue() at app startup.',
    );
  }
  return globalQueue;
}

/**
 * Enqueue a render job on the global queue.
 */
export function enqueueRender(scene: SceneJSON, options: RenderOptions): string {
  return getRenderQueue().enqueue(scene, options);
}

/**
 * Get the status of a render job.
 */
export function getRenderStatus(jobId: string): RenderTask | undefined {
  return getRenderQueue().getStatus(jobId);
}

/**
 * Get all render tasks.
 */
export function getAllRenderTasks(): RenderTask[] {
  return getRenderQueue().getAllTasks();
}

/**
 * Subscribe to progress updates for a render job.
 */
export function onRenderProgress(
  jobId: string,
  callback: (progress: RenderProgress) => void,
): () => void {
  return getRenderQueue().subscribe(jobId, callback);
}

/**
 * Cancel a queued render job.
 */
export function cancelRender(jobId: string): boolean {
  return getRenderQueue().cancel(jobId);
}

/**
 * Get render queue statistics.
 */
export function getRenderQueueStats(): ReturnType<RenderQueue['getStats']> {
  return getRenderQueue().getStats();
}
