/**
 * Remotion render engine — STUB implementation.
 *
 * Remotion is source-available with a paid license for orgs ≥4 employees.
 * This stub exists only to satisfy the RenderEngine interface contract.
 * It is NOT used in the MVP (Motion Canvas is the active engine).
 *
 * When Remotion support is needed:
 * 1. Install @remotion/cli, @remotion/renderer, @remotion/player
 * 2. Implement compileSceneJSONToRemotion() to convert SceneJSON to Remotion composition
 * 3. Use @remotion/renderer to render frames to video
 * 4. Return progress events matching RenderProgress type
 */

import { scopedLogger } from '@/lib/logger';
import type { SceneJSON } from '@/modules/scene/schema';
import type { RenderEngine, RenderOptions, RenderProgress } from '../types';
import { RenderError } from '../types';

const log = scopedLogger('remotion-engine');

/**
 * Creates a Remotion render engine instance (STUB).
 *
 * This is a placeholder that throws "not implemented" errors.
 * Replace with real implementation when Remotion support is required.
 *
 * @param config - Configuration (currently unused)
 * @returns A RenderEngine that throws on all operations
 */
export function createRemotionEngine(_config?: {
  /** Remotion project root path */
  projectRoot?: string;
  /** Serve URL for @remotion/player (if using preview) */
  serveUrl?: string;
}): RenderEngine {
  const notImplemented = (method: string): never => {
    const msg = `Remotion engine: ${method}() not implemented. Remotion is a paid product; Motion Canvas (MIT) is the MVP engine.`;
    log.error(msg);
    throw new RenderError(msg, 'NOT_IMPLEMENTED', { method });
  };

  return {
    name: 'Remotion (stub)',
    id: 'remotion',

    async *render(_scene: SceneJSON, _options: RenderOptions): AsyncIterable<RenderProgress> {
      notImplemented('render');
      // Unreachable, but TypeScript needs a yield
      yield {
        jobId: 'stub',
        stage: 'error',
        progress: 0,
        message: 'Remotion engine not implemented',
        error: { code: 'NOT_IMPLEMENTED', message: 'Remotion engine is a stub' },
        finishedAt: new Date().toISOString(),
      };
    },

    async healthCheck(): Promise<{ ok: boolean; reason?: string }> {
      return {
        ok: false,
        reason: 'Remotion engine is a stub — not implemented. Use Motion Canvas engine.',
      };
    },
  };
}

/**
 * Helper to check if Remotion dependencies are available.
 * Returns false in the stub — would check for @remotion/* packages in real impl.
 */
export function isRemotionAvailable(): boolean {
  return false;
}