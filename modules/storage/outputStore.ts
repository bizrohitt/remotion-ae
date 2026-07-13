import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('outputStore');

export interface RenderedOutput {
  jobId: string;
  projectId?: string;
  title: string;
  fileUrl: string;
  durationMs: number;
  createdAt: string;
}

const OUTPUTS_KEY = 'motion-graphics-outputs';

/**
 * Get all rendered outputs from local storage.
 */
export function listOutputs(): RenderedOutput[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(OUTPUTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as RenderedOutput[];
  } catch (err) {
    log.error('Failed to list outputs', { error: String(err) });
    return [];
  }
}

/**
 * Save a new rendered output to local storage.
 */
export function saveOutput(output: Omit<RenderedOutput, 'createdAt'>): void {
  if (typeof window === 'undefined') {
    throw new Error('localStorage is not available on the server');
  }

  try {
    const outputs = listOutputs();
    const newOutput: RenderedOutput = {
      ...output,
      createdAt: new Date().toISOString(),
    };

    // Remove older output with same jobId if it exists
    const updated = outputs.filter((o) => o.jobId !== output.jobId);
    updated.unshift(newOutput);

    localStorage.setItem(OUTPUTS_KEY, JSON.stringify(updated));
    log.info('Output saved', { jobId: output.jobId });
  } catch (err) {
    log.error('Failed to save output', { jobId: output.jobId, error: String(err) });
    throw new Error('Failed to save output');
  }
}

/**
 * Delete a rendered output from local storage.
 */
export function deleteOutput(jobId: string): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const outputs = listOutputs();
    const updated = outputs.filter((o) => o.jobId !== jobId);
    
    if (outputs.length === updated.length) return false;

    localStorage.setItem(OUTPUTS_KEY, JSON.stringify(updated));
    log.info('Output deleted', { jobId });
    return true;
  } catch (err) {
    log.error('Failed to delete output', { jobId, error: String(err) });
    return false;
  }
}
