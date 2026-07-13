/**
 * Settings store — persists AI provider configuration and render preferences
 * to localStorage (client-side) via Zustand.
 *
 * Server-side code reads from env vars instead (see /api/generate/route.ts).
 * This store is for the UI's settings panel.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ProviderName = 'groq' | 'ollama' | 'openrouter';

export interface SettingsState {
  // AI provider
  provider: ProviderName;
  groqApiKey: string;
  groqModel: string;
  openrouterApiKey: string;
  openrouterModel: string;
  ollamaBaseUrl: string;
  ollamaModel: string;

  // Render
  renderEngine: 'motioncanvas' | 'remotion';
  outputDir: string;

  // Actions
  setProvider: (provider: ProviderName) => void;
  setGroqApiKey: (key: string) => void;
  setGroqModel: (model: string) => void;
  setOpenRouterApiKey: (key: string) => void;
  setOpenRouterModel: (model: string) => void;
  setOllamaBaseUrl: (url: string) => void;
  setOllamaModel: (model: string) => void;
  setRenderEngine: (engine: 'motioncanvas' | 'remotion') => void;
  setOutputDir: (dir: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Defaults
      provider: (typeof process !== 'undefined' ? (process.env?.AI_PROVIDER as ProviderName) : undefined) ?? 'groq',
      groqApiKey: '',
      groqModel: 'qwen-2.5-coder-32b-instruct',
      openrouterApiKey: '',
      openrouterModel: 'qwen/qwen-2.5-coder-32b-instruct',
      ollamaBaseUrl: 'http://localhost:11434',
      ollamaModel: 'qwen2.5-coder:7b',
      renderEngine: 'motioncanvas',
      outputDir: './output',

      // Setters
      setProvider: (provider) => set({ provider }),
      setGroqApiKey: (groqApiKey) => set({ groqApiKey }),
      setGroqModel: (groqModel) => set({ groqModel }),
      setOpenRouterApiKey: (openrouterApiKey) => set({ openrouterApiKey }),
      setOpenRouterModel: (openrouterModel) => set({ openrouterModel }),
      setOllamaBaseUrl: (ollamaBaseUrl) => set({ ollamaBaseUrl }),
      setOllamaModel: (ollamaModel) => set({ ollamaModel }),
      setRenderEngine: (renderEngine) => set({ renderEngine }),
      setOutputDir: (outputDir) => set({ outputDir }),
    }),
    {
      name: 'motion-graphics-settings',
    },
  ),
);
