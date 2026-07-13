/**
 * Motion Canvas render engine — concrete implementation of RenderEngine for Motion Canvas.
 *
 * This is the MVP engine. It:
 * 1. Compiles SceneJSON to MC scene files.
 * 2. Updates the MC project.ts.
 * 3. Triggers rendering via the MC editor on localhost:9000.
 * 4. Streams progress events.
 *
 * The MC editor must be running separately for rendering to work.
 * See /mc-project/README.md for editor startup.
 */

import { scopedLogger } from '@/lib/logger';
import type { SceneJSON } from '@/modules/scene/schema';
import type { RenderEngine, RenderOptions, RenderProgress } from '../types';
import { RenderError } from '../types';
import { writeCompiledScenes } from './mcProjectWriter';
import { startMCRender, type MCRenderConfig } from './mcRenderRunner';
import { getFFmpegVersion } from '../ffmpeg';

const log = scopedLogger('mc-engine');

/**
 * Create a Motion Canvas render engine instance.
 *
 * @param config - Configuration including MC editor URL and render timeouts.
 * @returns A RenderEngine that uses Motion Canvas.
 */
export function createMotionCanvasEngine(config: {
  editorUrl?: string;
  requestTimeoutMs?: number;
  renderTimeoutMs?: number;
  pollingMode?: boolean;
}): RenderEngine {
  const editorUrl = config.editorUrl ?? 'http://localhost:9000';
  const requestTimeoutMs = config.requestTimeoutMs ?? 10000;
  const renderTimeoutMs = config.renderTimeoutMs ?? 5 * 60 * 1000;
  const pollingMode = config.pollingMode ?? false;

  return {
    name: 'Motion Canvas',
    id: 'motioncanvas',

    async *render(scene: SceneJSON, options: RenderOptions): AsyncIterable<RenderProgress> {
      const jobId = `mc-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

      try {
        log.info('MC render started', {
          jobId,
          sceneTitle: scene.meta.title,
          outputFile: options.outputFile,
        });

        // Step 1: Compile and write scene files
        log.debug('Compiling and writing MC scene files', { jobId });
        yield {
          jobId,
          stage: 'compiling',
          progress: 0,
          message: 'Compiling SceneJSON to Motion Canvas...',
        };

        try {
          writeCompiledScenes(scene);
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          log.error('Failed to compile scenes', { jobId, error: message });
          throw new RenderError(
            `Scene compilation failed: ${message}`,
            'COMPILATION_FAILED',
            { cause: err },
          );
        }

        yield {
          jobId,
          stage: 'rendering',
          progress: 5,
          message: 'Scene compiled. Starting render job...',
        };

        // Step 2: Start render via MC editor
        const mcConfig: MCRenderConfig = {
          mcEditorUrl: editorUrl,
          requestTimeoutMs,
          renderTimeoutMs,
          pollingMode,
        };

        yield* startMCRender(scene, options, mcConfig);
      } catch (err) {
        const finishedAt = new Date().toISOString();
        const errorMessage = err instanceof Error ? err.message : String(err);

        log.error('MC render failed', { jobId, error: errorMessage });

        yield {
          jobId,
          stage: 'error',
          progress: 0,
          message: `Render failed: ${errorMessage}`,
          error: {
            code: err instanceof RenderError ? err.code : 'unknown_error',
            message: errorMessage,
          },
          finishedAt,
        };

        throw err;
      }
    },

    async healthCheck(): Promise<{ ok: boolean; reason?: string }> {
      const checks = [];

      // Check 1: FFmpeg available
      const ffmpegVersion = getFFmpegVersion();
      if (!ffmpegVersion) {
        checks.push('FFmpeg not found');
      } else {
        log.debug('FFmpeg health check passed', { version: ffmpegVersion });
      }

      // Check 2: MC editor reachable
      try {
        const response = await fetch(`${editorUrl}/api/health`, {
          method: 'GET',
          signal: AbortSignal.timeout(5000),
        });

        if (!response.ok) {
          checks.push(`MC editor returned ${response.status}`);
        } else {
          log.debug('MC editor health check passed');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        checks.push(`MC editor unreachable: ${message}`);
      }

      if (checks.length === 0) {
        return { ok: true };
      } else {
        const reason = checks.join('; ');
        log.warn('MC engine health check failed', { reason });
        return { ok: false, reason };
      }
    },
  };
}
