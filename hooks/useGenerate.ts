/**
 * useGenerate — React hook for submitting prompts to the AI and getting back SceneJSON.
 *
 * Usage:
 * ```tsx
 * export function MyComponent() {
 *   const { generate, isLoading, error, scene } = useGenerate();
 *
 *   const handleGenerate = async () => {
 *     const sceneJSON = await generate('Create a YouTube intro with fade transitions');
 *     console.log('Generated:', sceneJSON);
 *   };
 *
 *   return (
 *     <button onClick={handleGenerate} disabled={isLoading}>
 *       {isLoading ? 'Generating...' : 'Generate'}
 *     </button>
 *   );
 * }
 * ```
 */

'use client';

import { useCallback, useState } from 'react';
import type { SceneJSON } from '@/modules/scene/schema';
import { useProjectStore } from '@/store/useProjectStore';

export interface UseGenerateState {
  /** The last generated scene, or null. */
  scene: SceneJSON | null;

  /** Whether a generation is in progress. */
  isLoading: boolean;

  /** Last error message, if any. */
  error: string | null;

  /** Generation progress message (e.g., "Calling Groq...", "Validating JSON..."). */
  message: string;
}

export interface UseGenerateActions {
  /**
   * Generate a SceneJSON from a natural language prompt.
   *
   * @param prompt - User's text prompt.
   * @param options - Optional parameters (skills, save to store, etc.).
   * @returns The generated SceneJSON.
   * @throws Error if generation or validation fails.
   */
  generate: (
    prompt: string,
    options?: {
      skills?: string[];
      autoSave?: boolean;
    },
  ) => Promise<SceneJSON>;

  /**
   * Clear the current generation state.
   */
  clear: () => void;

  /**
   * Retry the last generation with the same prompt.
   */
  retry: () => Promise<SceneJSON | null>;
}

export function useGenerate(): UseGenerateState & UseGenerateActions {
  const [scene, setScene] = useState<SceneJSON | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);
  const [lastOptions, setLastOptions] = useState<{ skills?: string[]; autoSave?: boolean }>();

  const projectStore = useProjectStore();

  /**
   * Submit a prompt to the API and get back SceneJSON.
   */
  const generate = useCallback(
    async (
      prompt: string,
      options?: { skills?: string[]; autoSave?: boolean },
    ): Promise<SceneJSON> => {
      setIsLoading(true);
      setError(null);
      setMessage('');
      setLastPrompt(prompt);
      setLastOptions(options);

      try {
        setMessage('Submitting prompt to AI...');

        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt,
            skills: options?.skills ?? [],
          }),
        });

        if (!response.ok) {
          const data = (await response.json()) as Record<string, unknown>;
          throw new Error((data.error as string) ?? `Generation failed: ${response.status}`);
        }

        setMessage('Parsing response...');
        const data = (await response.json()) as Record<string, unknown>;
        const generatedScene = data.sceneJSON as SceneJSON;

        setScene(generatedScene);
        setMessage('');

        // Auto-save to project store if enabled
        if (options?.autoSave ?? true) {
          projectStore.setScene(generatedScene);
        }

        return generatedScene;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        setError(errorMessage);
        setMessage('');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [projectStore],
  );

  /**
   * Retry with the last prompt.
   */
  const retry = useCallback(async () => {
    if (!lastPrompt) return null;
    try {
      return await generate(lastPrompt, lastOptions);
    } catch (err) {
      // Error already set in generate
      return null;
    }
  }, [lastPrompt, lastOptions, generate]);

  /**
   * Clear state.
   */
  const clear = useCallback(() => {
    setScene(null);
    setError(null);
    setMessage('');
  }, []);

  return {
    scene,
    isLoading,
    error,
    message,
    generate,
    retry,
    clear,
  };
}
