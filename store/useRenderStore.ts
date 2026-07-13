/**
 * Render store — tracks render jobs and queue status for the UI.
 *
 * This is separate from the server-side queue; the UI syncs with the server
 * via /api/render/* endpoints. The store caches the last known state and
 * recent jobs for instant UI updates.
 *
 * Server of truth: the render orchestrator API.
 * Cache (UI convenience): this store.
 */

import { create } from 'zustand';
import type { RenderProgress, RenderTask } from '@/modules/render/types';

export interface RenderStoreState {
  // Current render being tracked
  currentJobId: string | null;
  currentProgress: RenderProgress | null;

  // Recent jobs (for history/queue display)
  recentJobs: RenderTask[];
  maxRecentJobs: number;

  // UI state
  isExpanded: boolean;
  autoScroll: boolean;

  // Actions
  setCurrentJob: (jobId: string, progress: RenderProgress) => void;
  updateProgress: (progress: RenderProgress) => void;
  addRecentJob: (task: RenderTask) => void;
  clearRecent: () => void;
  toggleExpanded: () => void;
  setAutoScroll: (enabled: boolean) => void;
  reset: () => void;
}

export const useRenderStore = create<RenderStoreState>()((set) => ({
  // Initial state
  currentJobId: null,
  currentProgress: null,
  recentJobs: [],
  maxRecentJobs: 20,
  isExpanded: false,
  autoScroll: true,

  // Set the current job and initial progress
  setCurrentJob: (jobId: string, progress: RenderProgress) => {
    set({ currentJobId: jobId, currentProgress: progress });
  },

  // Update progress for current job
  updateProgress: (progress: RenderProgress) => {
    set({ currentProgress: progress });
  },

  // Add a job to recent history
  addRecentJob: (task: RenderTask) => {
    set((state) => {
      // Add to front, keep only maxRecentJobs
      const updated = [task, ...state.recentJobs].slice(0, state.maxRecentJobs);
      return { recentJobs: updated };
    });
  },

  // Clear recent jobs
  clearRecent: () => {
    set({ recentJobs: [] });
  },

  // Toggle expanded state for the render panel
  toggleExpanded: () => {
    set((state) => ({ isExpanded: !state.isExpanded }));
  },

  // Toggle auto-scroll in the job history list
  setAutoScroll: (enabled: boolean) => {
    set({ autoScroll: enabled });
  },

  // Reset everything
  reset: () => {
    set({
      currentJobId: null,
      currentProgress: null,
      recentJobs: [],
      isExpanded: false,
      autoScroll: true,
    });
  },
}));
