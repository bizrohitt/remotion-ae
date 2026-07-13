/**
 * GET /api/render/status/[jobId] — Stream render progress via Server-Sent Events (SSE).
 *
 * Client usage:
 * ```ts
 * const eventSource = new EventSource(`/api/render/status/${jobId}`);
 * eventSource.onmessage = (event) => {
 *   const progress = JSON.parse(event.data);
 *   console.log(progress);
 *   if (progress.stage === 'done' || progress.stage === 'error') {
 *     eventSource.close();
 *   }
 * };
 * eventSource.onerror = () => eventSource.close();
 * ```
 *
 * The endpoint sends a stream of RenderProgress JSON events as long as the job
 * is active. When the job finishes or fails, the event includes stage='done' or
 * stage='error', and the client should close the connection.
 *
 * If the job doesn't exist, returns 404.
 * If the job has already finished, immediately sends the final status and closes.
 */

import { NextRequest, NextResponse } from 'next/server';
import { scopedLogger } from '@/lib/logger';
import { renderOrchestrator } from '@/services/renderOrchestrator';
import type { RenderProgress } from '@/modules/render/types';

const log = scopedLogger('api-render-status');

/**
 * Dynamic route handler: GET /api/render/status/[jobId]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  try {
    const { jobId } = await params;

    if (!jobId) {
      return NextResponse.json(
        { ok: false, error: 'Missing jobId' },
        { status: 400 },
      );
    }

    log.debug('SSE connection opened', { jobId });

    // Check if job exists
    const task = renderOrchestrator.getStatus(jobId);
    if (!task) {
      log.warn('Job not found', { jobId });
      return NextResponse.json(
        { ok: false, error: 'Job not found' },
        { status: 404 },
      );
    }

    // Create an SSE stream
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Send current status immediately
        const sendProgress = (progress: RenderProgress) => {
          const data = JSON.stringify(progress);
          const message = `data: ${data}\n\n`;
          controller.enqueue(encoder.encode(message));
        };

        // Send initial status
        sendProgress(task.lastProgress);

        // If already done or failed, close immediately
        if (task.lastProgress.stage === 'done' || task.lastProgress.stage === 'error') {
          controller.close();
          return;
        }

        // Subscribe to progress updates
        const unsubscribe = renderOrchestrator.onProgress(jobId, (progress) => {
          sendProgress(progress);

          // Close stream when job finishes
          if (progress.stage === 'done' || progress.stage === 'error') {
            setTimeout(() => {
              controller.close();
            }, 100); // Small delay to ensure client receives the final event
          }
        });

        // Cleanup on stream close
        // (Note: In Next.js, there's no direct "onclose" event in ReadableStream,
        // but the browser closing the connection will cause the subscription to
        // eventually be garbage collected)
        request.signal.addEventListener('abort', () => {
          log.debug('SSE connection closed', { jobId });
          unsubscribe();
        });

        // Heartbeat to keep connection alive (optional, can help detect dead clients)
        // Send a comment every 30 seconds
        const heartbeatInterval = setInterval(() => {
          controller.enqueue(encoder.encode(': heartbeat\n\n'));
        }, 30000);

        // Clear heartbeat when stream closes
        request.signal.addEventListener('abort', () => {
          clearInterval(heartbeatInterval);
        });
      },
    });

    // Return SSE response
    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        // Allow CORS if needed
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    log.error('SSE endpoint error', { error: errorMessage });

    return NextResponse.json(
      { ok: false, error: 'Internal server error' },
      { status: 500 },
    );
  }
}
