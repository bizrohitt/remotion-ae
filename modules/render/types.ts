/**
 * Render pipeline types — shared interfaces and data structures for the
 * render engine abstraction.
 *
 * The core interface is `RenderEngine`, which abstracts over different
 * render backends (Motion Canvas MVP, Remotion stub, etc.).
 *
 * Design principle: render is **engine-agnostic**. All engines implement
 * the same interface and emit the same progress events.
 */

import type { SceneJSON } from '../scene/schema';

/**
 * Supported render engine names.
 */
export type RenderEngineName = 'motioncanvas' | 'remotion';

/**
 * Options for a render job.
 */
export interface RenderOptions {
  /** Absolute output file path (must end in .mp4). */
  outputFile: string;

  /** Optional: timeout in ms (default: 5 minutes). */
  timeoutMs?: number;

  /**
   * Optional: output format. Default is 'mp4'.
   * Motion Canvas FFmpeg exporter supports mp4; webm transcoded after render.
   */
  format?: 'mp4' | 'webm';

  /**
   * Optional: video bitrate (e.g., '5M', '10M'). FFmpeg interprets this.
   * Default: determined by Motion Canvas FFmpeg exporter.
   */
  bitrate?: string;

  /**
   * Optional: CRF (constant quality 0-51, where 0=lossless, 23=default, 51=worst).
   * Lower = better quality but larger file. Ignored if bitrate is set.
   */
  crf?: number;

  /**
   * Optional: retry configuration for failed renders.
   */
  retry?: {
    /** Maximum number of retry attempts (default: 0 = no retries). */
    maxRetries?: number;
    /** Base delay in ms between retries (doubles each attempt, default: 5000). */
    baseDelayMs?: number;
  };
}

/**
 * Progress event emitted by a render job.
 */
export interface RenderProgress {
  /** Unique job ID for this render task. */
  jobId: string;

  /** Current stage of the render pipeline. */
  stage:
    | 'queued' // Job is waiting to start
    | 'initializing' // Setting up render environment
    | 'compiling' // Compiling SceneJSON to engine-specific format
    | 'rendering' // Actually rendering (frames, not video yet)
    | 'encoding' // Encoding rendered frames to video
    | 'finalizing' // Writing metadata, moving file to output
    | 'done' // Render complete
    | 'error'; // Render failed

  /** Completion percentage (0–100). */
  progress: number;

  /** Human-readable status message. */
  message: string;

  /** If stage is 'error', the error details. */
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };

  /** Metadata attached to this progress event. */
  meta?: Record<string, unknown>;

  /** When the render started (ISO 8601). */
  startedAt?: string;

  /** When the render finished (ISO 8601). Only set when stage === 'done' or 'error'. */
  finishedAt?: string;

  /** Total duration of the render (in ms). Only set when stage === 'done' or 'error'. */
  durationMs?: number;

  /** Output file size in bytes. Only set when stage === 'done'. */
  fileSizeBytes?: number;
}

/**
 * Render engine abstraction — all concrete engines implement this.
 *
 * The render lifecycle:
 * 1. Caller invokes `render(sceneJSON, options)`.
 * 2. Engine returns an async iterable that yields progress events.
 * 3. Caller iterates over events: compile → render → encode → done.
 * 4. Each event is a snapshot of job progress and metadata.
 *
 * Engines are **stateless** — they don't track jobs themselves; that's
 * done by RenderQueue. The engine just executes what it's told.
 */
export interface RenderEngine {
  /** Display name of this engine (e.g., 'Motion Canvas'). */
  name: string;

  /** Engine identifier (e.g., 'motioncanvas', 'remotion'). */
  id: RenderEngineName;

  /**
   * Render a single scene to MP4.
   *
   * @param scene - Validated SceneJSON (already compiled to Motion Canvas).
   * @param options - Output file path, encoding options, etc.
   * @returns An async iterable of progress events. Each event represents
   *          a snapshot of the job at that moment.
   *
   * @throws RenderError if the scene is invalid or rendering fails in an
   *         unrecoverable way. Progress events may still be emitted before
   *         the throw; the last event will have stage === 'error'.
   */
  render(scene: SceneJSON, options: RenderOptions): AsyncIterable<RenderProgress>;

  /**
   * Health check — is this engine available and ready to render?
   * Used by the UI and render orchestrator to determine whether to
   * offer this engine as an option.
   *
   * @returns { ok: true } if the engine is healthy, or
   *          { ok: false, reason: string } if not.
   */
  healthCheck(): Promise<{ ok: boolean; reason?: string }>;
}

/**
 * A queued render task — representation of a job waiting to be executed.
 */
export interface RenderTask {
  /** Unique job ID. */
  jobId: string;

  /** The scene to render. */
  scene: SceneJSON;

  /** Render output options. */
  options: RenderOptions;

  /** When this task was queued (ISO 8601). */
  queuedAt: string;

  /** When this task started rendering (ISO 8601). Null if not started. */
  startedAt?: string;

  /** When this task finished (ISO 8601). Null if not finished. */
  finishedAt?: string;

  /** Latest progress event for this task. */
  lastProgress: RenderProgress;

  /** Is this task currently being rendered? */
  isActive: boolean;

  /** Did rendering succeed? Null if not finished. */
  success?: boolean;

  /** Total duration of the render in ms. Null if not finished. */
  durationMs?: number;

  /** Number of retry attempts so far. */
  retryCount?: number;

  /** Detailed error chain for debugging. */
  errors?: Array<{
    attempt: number;
    message: string;
    code: string;
    timestamp: string;
    details?: unknown;
  }>;
}

/**
 * Error thrown or emitted by the render pipeline.
 */
export class RenderError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'RenderError';
  }
}
