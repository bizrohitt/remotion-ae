/**
 * Motion Canvas render runner — orchestrates rendering via the Motion Canvas editor.
 *
 * The MC editor runs as a Vite dev server on a separate port (typically 9000).
 * Rendering doesn't happen via CLI; instead, we:
 * 1. Write compiled scenes to disk.
 * 2. POST to the editor's render endpoint with scene selection + output file.
 * 3. Stream SSE (Server-Sent Events) from the editor's progress endpoint.
 * 4. Poll for completion or wait for stream to close.
 *
 * This module handles the HTTP coordination.
 */

import { scopedLogger } from '@/lib/logger';
import type { SceneJSON } from '@/modules/scene/schema';
import type { RenderOptions, RenderProgress } from '../types';
import { RenderError } from '../types';

const log = scopedLogger('mc-render-runner');

/**
 * Configuration for the Motion Canvas render runner.
 */
export interface MCRenderConfig {
  /** Base URL of the Motion Canvas Vite dev server (e.g., 'http://localhost:9000'). */
  mcEditorUrl: string;

  /** Timeout for individual HTTP requests (ms). Default: 10s. */
  requestTimeoutMs?: number;

  /** Timeout for the entire render operation (ms). Default: 5 min. */
  renderTimeoutMs?: number;

  /** Whether to poll the progress endpoint or rely on SSE. Some environments may not support SSE. */
  pollingMode?: boolean;

  /** If polling, interval between polls (ms). Default: 500. */
  pollingIntervalMs?: number;
}

/**
 * Start rendering a scene via the Motion Canvas editor.
 *
 * Returns an async generator that yields progress events as they occur.
 *
 * @param scene - The SceneJSON to render.
 * @param options - Render output options.
 * @param config - MC editor connection config.
 * @returns Async iterable of progress events.
 * @throws RenderError if the editor is unreachable or render fails.
 */
export async function* startMCRender(
  scene: SceneJSON,
  options: RenderOptions,
  config: MCRenderConfig,
): AsyncGenerator<RenderProgress> {
  const requestTimeoutMs = config.requestTimeoutMs ?? 10000;
  const renderTimeoutMs = config.renderTimeoutMs ?? 5 * 60 * 1000; // 5 min
  const pollingMode = config.pollingMode ?? false;
  const pollingIntervalMs = config.pollingIntervalMs ?? 500;

  const jobId = `mc-render-${Date.now()}`;
  const startedAt = new Date().toISOString();

  log.info('Starting MC render', {
    jobId,
    sceneTitle: scene.meta.title,
    outputFile: options.outputFile,
  });

  try {
    // 1. Health check: ensure MC editor is reachable
    await healthCheckMCEditor(config.mcEditorUrl, requestTimeoutMs);

    // Yield: initializing
    yield {
      jobId,
      stage: 'initializing',
      progress: 0,
      message: 'Connecting to Motion Canvas editor...',
      startedAt,
    };

    // 2. POST render request to editor
    const renderJobId = await submitRenderJob(
      jobId,
      scene,
      options,
      config.mcEditorUrl,
      requestTimeoutMs,
    );

    yield {
      jobId,
      stage: 'rendering',
      progress: 5,
      message: 'Render job submitted to Motion Canvas editor',
      meta: { renderJobId },
    };

    // 3. Stream progress from editor
    if (pollingMode) {
      // Poll-based progress (fallback for environments without SSE)
      yield* pollRenderProgress(
        jobId,
        renderJobId,
        config.mcEditorUrl,
        renderTimeoutMs,
        pollingIntervalMs,
        requestTimeoutMs,
      );
    } else {
      // SSE-based progress (preferred)
      yield* streamRenderProgress(
        jobId,
        renderJobId,
        config.mcEditorUrl,
        renderTimeoutMs,
        requestTimeoutMs,
      );
    }

    const finishedAt = new Date().toISOString();
    yield {
      jobId,
      stage: 'done',
      progress: 100,
      message: 'Render complete',
      finishedAt,
      durationMs: new Date(finishedAt).getTime() - new Date(startedAt).getTime(),
    };
  } catch (err) {
    const finishedAt = new Date().toISOString();
    const errorMessage = err instanceof Error ? err.message : String(err);

    log.error('MC render failed', {
      jobId,
      error: errorMessage,
    });

    yield {
      jobId,
      stage: 'error',
      progress: 0,
      message: `Render failed: ${errorMessage}`,
      error: {
        code: err instanceof RenderError ? err.code : 'unknown',
        message: errorMessage,
      },
      finishedAt,
      durationMs: new Date(finishedAt).getTime() - new Date(startedAt).getTime(),
    };

    throw err;
  }
}

/**
 * Check if the Motion Canvas editor is reachable and healthy.
 */
async function healthCheckMCEditor(editorUrl: string, timeoutMs: number): Promise<void> {
  try {
    const response = await fetch(`${editorUrl}/api/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      throw new RenderError(
        `MC editor health check failed: ${response.status} ${response.statusText}`,
        'MC_UNHEALTHY',
      );
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Motion Canvas editor is unreachable';
    throw new RenderError(message, 'MC_UNREACHABLE');
  }
}

/**
 * Submit a render job to the Motion Canvas editor.
 * Returns the render job ID from the editor.
 */
async function submitRenderJob(
  clientJobId: string,
  scene: SceneJSON,
  options: RenderOptions,
  editorUrl: string,
  timeoutMs: number,
): Promise<string> {
  const payload = {
    clientJobId,
    scene,
    outputFile: options.outputFile,
    format: options.format ?? 'mp4',
    bitrate: options.bitrate,
    crf: options.crf,
  };

  try {
    const response = await fetch(`${editorUrl}/api/render`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new RenderError(
        `Render submission failed: ${response.status} ${errorText}`,
        'RENDER_SUBMISSION_FAILED',
      );
    }

    const data = (await response.json()) as { jobId?: string };
    if (!data.jobId) {
      throw new RenderError('No jobId in render response', 'NO_JOB_ID');
    }

    log.debug('Render job submitted', { clientJobId, renderJobId: data.jobId });
    return data.jobId;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Render submission failed';
    throw new RenderError(message, 'RENDER_SUBMISSION_ERROR', { cause: err });
  }
}

/**
 * Stream progress events from the MC editor via SSE.
 */
async function* streamRenderProgress(
  jobId: string,
  renderJobId: string,
  editorUrl: string,
  renderTimeoutMs: number,
  requestTimeoutMs: number,
): AsyncGenerator<RenderProgress> {
  const url = `${editorUrl}/api/render/progress/${renderJobId}`;
  const startTime = Date.now();

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (!response.ok) {
      throw new RenderError(
        `Failed to open progress stream: ${response.status}`,
        'PROGRESS_STREAM_FAILED',
      );
    }

    if (!response.body) {
      throw new RenderError('No response body for progress stream', 'NO_RESPONSE_BODY');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      // Check timeout
      if (Date.now() - startTime > renderTimeoutMs) {
        throw new RenderError('Render timeout', 'RENDER_TIMEOUT');
      }

      try {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            const progress = JSON.parse(dataStr) as RenderProgress;
            // Rewrite jobId to our client ID (not the MC jobId)
            progress.jobId = jobId;
            yield progress;

            if (progress.stage === 'done' || progress.stage === 'error') {
              reader.cancel();
              return;
            }
          }
        }
      } catch (err) {
        log.warn('Error reading progress stream', {
          error: err instanceof Error ? err.message : String(err),
        });
        // Continue reading
      }
    }
  } catch (err) {
    if (err instanceof RenderError) throw err;
    const message = err instanceof Error ? err.message : 'Progress stream error';
    throw new RenderError(message, 'PROGRESS_STREAM_ERROR', { cause: err });
  }
}

/**
 * Poll the MC editor for progress (fallback when SSE is unavailable).
 */
async function* pollRenderProgress(
  jobId: string,
  renderJobId: string,
  editorUrl: string,
  renderTimeoutMs: number,
  pollingIntervalMs: number,
  requestTimeoutMs: number,
): AsyncGenerator<RenderProgress> {
  const url = `${editorUrl}/api/render/status/${renderJobId}`;
  const startTime = Date.now();
  let lastProgress = 0;

  while (true) {
    // Check timeout
    if (Date.now() - startTime > renderTimeoutMs) {
      throw new RenderError('Render timeout', 'RENDER_TIMEOUT');
    }

    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: AbortSignal.timeout(requestTimeoutMs),
      });

      if (!response.ok) {
        throw new RenderError(
          `Status poll failed: ${response.status}`,
          'STATUS_POLL_FAILED',
        );
      }

      const progress = (await response.json()) as RenderProgress;
      progress.jobId = jobId;

      // Only yield if progress has changed
      if (progress.progress > lastProgress || progress.stage === 'done' || progress.stage === 'error') {
        lastProgress = progress.progress;
        yield progress;

        if (progress.stage === 'done' || progress.stage === 'error') {
          return;
        }
      }

      // Wait before next poll
      await new Promise((resolve) => setTimeout(resolve, pollingIntervalMs));
    } catch (err) {
      if (err instanceof RenderError) throw err;
      const message = err instanceof Error ? err.message : 'Progress poll error';
      throw new RenderError(message, 'PROGRESS_POLL_ERROR', { cause: err });
    }
  }
}
