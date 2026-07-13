/**
 * useRender — React hook for submitting and tracking render jobs.
 *
 * Usage:
 * ```tsx
 * export function RenderComponent() {
 *   const { render, status, progress, cancel, isLoading, error } = useRender();
 *
 *   const handleRender = async () => {
 *     const sceneJSON = { ... };  // from AI generation
 *     const jobId = await render(sceneJSON, { outputFile: '/output/video.mp4' });
 *     console.log('Render started:', jobId);
 *   };
 *
 *   return (
 *     <div>
 *       <button onClick={handleRender} disabled={isLoading}>
 *         Render
 *       </button>
 *       {progress && (
 *         <p>{progress.stage}: {progress.progress}%</p>
 *       )}
 *       {error && <p>Error: {error}</p>}
 *     </div>
 *   );
 * }
 * ```
 */

'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import type { RenderProgress } from '@/modules/render/types';

export interface UseRenderState {
  /** Currently tracked render job ID, or null if none. */
  jobId: string | null;

  /** Latest progress event for the current job. */
  progress: RenderProgress | null;

  /** Whether a render is currently in progress. */
  isLoading: boolean;

  /** Last error message, if any. */
  error: string | null;

  /** The underlying JobStatus from the server (optional). */
  lastStatus?: unknown;
}

export interface UseRenderActions {
  /**
   * Submit a new render job.
   *
   * @param scene - The SceneJSON to render.
   * @param options - Render options (outputFile, bitrate, etc.).
   * @returns The job ID assigned by the server.
   * @throws Error if submission fails.
   */
  render: (scene: unknown, options: { outputFile: string; bitrate?: string; crf?: number }) =>
    Promise<string>;

  /**
   * Cancel the current render job (if queued, not rendering).
   */
  cancel: () => Promise<void>;

  /**
   * Manually close the SSE connection to the current job.
   */
  closeConnection: () => void;

  /**
   * Clear the current job tracking (useful after successful render).
   */
  clear: () => void;
}

export function useRender(): UseRenderState & UseRenderActions {
  const [jobId, setJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState<RenderProgress | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);

  /**
   * Connect to SSE stream for a job.
   */
  const connectToProgress = useCallback((jid: string) => {
    // Close any existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setIsLoading(true);
    setError(null);

    const eventSource = new EventSource(`/api/render/status/${jid}`);

    eventSource.onmessage = (event) => {
      try {
        const p = JSON.parse(event.data) as RenderProgress;
        setProgress(p);

        if (p.stage === 'done') {
          setIsLoading(false);
          // Close connection after a short delay to ensure client receives the event
          setTimeout(() => {
            eventSource.close();
          }, 500);
        } else if (p.stage === 'error') {
          setIsLoading(false);
          setError(p.error?.message ?? 'Render failed');
          setTimeout(() => {
            eventSource.close();
          }, 500);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(`Failed to parse progress: ${message}`);
        setIsLoading(false);
      }
    };

    eventSource.onerror = () => {
      setIsLoading(false);
      setError('Connection lost');
      eventSource.close();
    };

    eventSourceRef.current = eventSource;
  }, []);

  /**
   * Submit a render job.
   */
  const render = useCallback(
    async (scene: unknown, options: { outputFile: string; bitrate?: string; crf?: number }) => {
      setError(null);
      setProgress(null);

      try {
        const response = await fetch('/api/render', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ scene, ...options }),
        });

        if (!response.ok) {
          const data = (await response.json()) as Record<string, unknown>;
          throw new Error((data.error as string) ?? 'Render submission failed');
        }

        const data = (await response.json()) as Record<string, unknown>;
        const jid = data.jobId as string;

        setJobId(jid);
        connectToProgress(jid);

        return jid;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setIsLoading(false);
        throw err;
      }
    },
    [connectToProgress],
  );

  /**
   * Cancel the current job.
   */
  const cancel = useCallback(async () => {
    if (!jobId) return;

    try {
      const response = await fetch(`/api/render/${jobId}/cancel`, { method: 'POST' });
      if (!response.ok) {
        throw new Error('Failed to cancel render');
      }

      setJobId(null);
      setProgress(null);
      setIsLoading(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
    }
  }, [jobId]);

  /**
   * Close the SSE connection.
   */
  const closeConnection = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  /**
   * Clear the current job tracking.
   */
  const clear = useCallback(() => {
    closeConnection();
    setJobId(null);
    setProgress(null);
    setIsLoading(false);
    setError(null);
  }, [closeConnection]);

  /**
   * Cleanup on unmount.
   */
  useEffect(() => {
    return () => {
      closeConnection();
    };
  }, [closeConnection]);

  return {
    jobId,
    progress,
    isLoading,
    error,
    render,
    cancel,
    closeConnection,
    clear,
  };
}
