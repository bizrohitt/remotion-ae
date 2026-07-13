/**
 * POST /api/render — Start a new render job.
 *
 * Request body:
 * {
 *   "scene": <SceneJSON>,
 *   "outputFile": "/absolute/path/to/output.mp4",  // absolute path required
 *   "bitrate": "5M",                                 // optional
 *   "crf": 23                                        // optional
 * }
 *
 * Response:
 * {
 *   "ok": true,
 *   "jobId": "job-xyz",
 *   "message": "Render job queued"
 * }
 *
 * On error, returns 4xx/5xx with { ok: false, error: "..." }
 */

import { NextRequest, NextResponse } from 'next/server';
import { scopedLogger } from '@/lib/logger';
import { renderOrchestrator } from '@/services/renderOrchestrator';
import type { RenderOptions } from '@/modules/render/types';

const log = scopedLogger('api-render-post');

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    let body: unknown;
    try {
      body = await request.json();
    } catch (err) {
      log.warn('Failed to parse request JSON');
      return NextResponse.json(
        { ok: false, error: 'Invalid JSON in request body' },
        { status: 400 },
      );
    }

    const { scene, outputFile, bitrate, crf, format, maxRetries } = body as Record<string, unknown>;

    // Validate required fields
    if (!scene) {
      return NextResponse.json(
        { ok: false, error: 'Missing required field: scene' },
        { status: 400 },
      );
    }

    if (!outputFile || typeof outputFile !== 'string') {
      return NextResponse.json(
        { ok: false, error: 'Missing or invalid required field: outputFile (must be string)' },
        { status: 400 },
      );
    }

    // Validate output file path to prevent Arbitrary File Write / Path Traversal
    const path = await import('path');
    const safeFilename = path.basename(outputFile);
    if (safeFilename !== outputFile) {
      return NextResponse.json(
        {
          ok: false,
          error: 'outputFile must be a filename only, no directory paths allowed.',
        },
        { status: 400 },
      );
    }
    
    // Force the output to go to the project's dedicated output directory
    const finalOutputFile = path.join(process.cwd(), 'output', safeFilename);

    // Validate format
    const validFormats = ['mp4', 'webm'];
    const fmt = (format as string) ?? 'mp4';
    if (!validFormats.includes(fmt)) {
      return NextResponse.json(
        { ok: false, error: `format must be one of: ${validFormats.join(', ')}` },
        { status: 400 },
      );
    }

    if (!outputFile.endsWith(`.${fmt}`)) {
      return NextResponse.json(
        { ok: false, error: `outputFile must end in .${fmt}` },
        { status: 400 },
      );
    }

    // Check if render orchestrator is initialized
    if (!renderOrchestrator.isReady()) {
      log.warn('Render orchestrator not ready');
      return NextResponse.json(
        { ok: false, error: 'Render pipeline not initialized' },
        { status: 503 },
      );
    }

    // Build render options
    const options: RenderOptions = {
      outputFile: finalOutputFile,
      bitrate: bitrate as string | undefined,
      crf: crf as number | undefined,
      format: fmt as 'mp4' | 'webm',
      retry: {
        maxRetries: typeof maxRetries === 'number' ? maxRetries : 2,
        baseDelayMs: 5000,
      },
    };

    // Enqueue the render job
    const jobId = await renderOrchestrator.render(scene, options);

    log.info('Render job queued', {
      jobId,
      outputFile,
    });

    return NextResponse.json(
      {
        ok: true,
        jobId,
        message: 'Render job queued',
      },
      { status: 202 }, // 202 Accepted: async operation
    );
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    log.error('Render POST request failed', { error: errorMessage });

    return NextResponse.json(
      {
        ok: false,
        error: errorMessage,
      },
      { status: 500 },
    );
  }
}
