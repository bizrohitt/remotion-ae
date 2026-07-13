/**
 * Project store — persists the current project state (scene JSON, title, templates).
 *
 * A "project" in the app is:
 * - A single SceneJSON object (the scene being edited)
 * - Metadata: title, created/updated timestamps, selected templates
 * - Compilation history (for debugging)
 *
 * This store syncs to localStorage so the user's work persists across sessions.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SceneJSONSchema, type SceneJSON } from '@/modules/scene/schema';

export interface SubtitleSettings {
  fontSize: number;
  fontFamily: string;
  textColor: string;
  bgColor: string;
  bgOpacity: number;
}

export interface ProjectState {
  // Scene data
  scene: SceneJSON | null;
  title: string;
  createdAt: string | null;
  updatedAt: string | null;

  // UI state
  selectedTemplates: string[];
  isDirty: boolean;
  subtitleSettings: SubtitleSettings;

  // Actions
  setScene: (scene: SceneJSON) => void;
  setTitle: (title: string) => void;
  newProject: (title?: string) => void;
  loadFromJSON: (json: unknown) => boolean;
  updateSceneMetadata: (updates: Partial<SceneJSON['meta']>) => void;
  addTemplate: (template: string) => void;
  removeTemplate: (template: string) => void;
  updateSubtitleSettings: (settings: Partial<SubtitleSettings>) => void;
  markDirty: () => void;
  markClean: () => void;
  clear: () => void;
  getJSON: () => string;
}

const INITIAL_SUBTITLE_SETTINGS: SubtitleSettings = {
  fontSize: 36,
  fontFamily: 'Inter, sans-serif',
  textColor: '#ffffff',
  bgColor: '#000000',
  bgOpacity: 60,
};

const INITIAL_SCENE: SceneJSON = {
  meta: {
    title: 'Untitled Project',
    fps: 30,
    width: 1920,
    height: 1080,
    background: '#000000',
  },
  scenes: [
    {
      id: 'scene-1',
      durationFrames: 150,
      background: '#000000',
      elements: [],
      subtitles: [],
    },
  ],
  templateHints: ['fade'],
};

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      // Initial state
      scene: INITIAL_SCENE,
      title: 'Untitled Project',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      selectedTemplates: ['fade'],
      isDirty: false,
      subtitleSettings: INITIAL_SUBTITLE_SETTINGS,

      // Create a new blank project
      newProject: (title = 'Untitled Project') => {
        set({
          scene: {
            ...INITIAL_SCENE,
            meta: { ...INITIAL_SCENE.meta, title },
          },
          title,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          selectedTemplates: ['fade'],
          subtitleSettings: INITIAL_SUBTITLE_SETTINGS,
          isDirty: false,
        });
      },

      // Set the entire scene
      setScene: (scene: SceneJSON) => {
        set({
          scene,
          updatedAt: new Date().toISOString(),
          isDirty: true,
        });
      },

      // Set project title
      setTitle: (title: string) => {
        set({
          title,
          updatedAt: new Date().toISOString(),
          isDirty: true,
        });
      },

      // Load from JSON (with validation)
      loadFromJSON: (json: unknown) => {
        try {
          const scene = SceneJSONSchema.parse(json);
          set({
            scene,
            updatedAt: new Date().toISOString(),
            isDirty: false,
          });
          return true;
        } catch (err) {
          console.error('Failed to load scene JSON:', err);
          return false;
        }
      },

      // Update scene metadata (fps, dimensions, background, etc.)
      updateSceneMetadata: (updates: Partial<SceneJSON['meta']>) => {
        const state = get();
        if (!state.scene) return;

        const updatedScene: SceneJSON = {
          ...state.scene,
          meta: {
            ...state.scene.meta,
            ...updates,
          },
        };

        set({
          scene: updatedScene,
          updatedAt: new Date().toISOString(),
          isDirty: true,
        });
      },

      // Add a template hint
      addTemplate: (template: string) => {
        const state = get();
        const templates = new Set(state.selectedTemplates);
        templates.add(template);
        set({
          selectedTemplates: Array.from(templates),
          updatedAt: new Date().toISOString(),
          isDirty: true,
        });
      },

      // Remove a template hint
      removeTemplate: (template: string) => {
        const state = get();
        const templates = state.selectedTemplates.filter((t) => t !== template);
        set({
          selectedTemplates: templates,
          updatedAt: new Date().toISOString(),
          isDirty: true,
        });
      },

      // Update subtitle settings
      updateSubtitleSettings: (settings: Partial<SubtitleSettings>) => {
        const state = get();
        set({
          subtitleSettings: { ...state.subtitleSettings, ...settings },
          updatedAt: new Date().toISOString(),
          isDirty: true,
        });
      },

      // Mark as needing save
      markDirty: () => {
        set({ isDirty: true, updatedAt: new Date().toISOString() });
      },

      // Mark as saved
      markClean: () => {
        set({ isDirty: false, updatedAt: new Date().toISOString() });
      },

      // Clear everything
      clear: () => {
        set({
          scene: INITIAL_SCENE,
          title: 'Untitled Project',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          selectedTemplates: ['fade'],
          subtitleSettings: INITIAL_SUBTITLE_SETTINGS,
          isDirty: false,
        });
      },

      // Export to JSON string
      getJSON: () => {
        const state = get();
        return JSON.stringify(state.scene, null, 2);
      },
    }),
    {
      name: 'motion-graphics-project',
    },
  ),
);
