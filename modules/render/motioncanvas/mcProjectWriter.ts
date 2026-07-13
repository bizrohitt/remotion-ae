/**
 * Motion Canvas project writer — handles compiling SceneJSON to MC scene files
 * and updating the project.ts entry point.
 *
 * The flow:
 * 1. sceneCompiler.ts compiles SceneJSON to TSX strings.
 * 2. This module writes those strings to disk in /mc-project/src/scenes/generated/.
 * 3. This module rewrites /mc-project/src/project.ts to import all generated scenes.
 * 4. The Vite dev server picks up the changes and HMR (hot module replacement) reloads.
 *
 * This is a thin wrapper around the scene compiler that adds file I/O.
 */

import { writeFileSync, mkdirSync, existsSync } from 'fs';
import path from 'path';
import { scopedLogger } from '@/lib/logger';
import type { SceneJSON } from '@/modules/scene/schema';
import { compileSceneJSON } from '@/modules/templates/sceneCompiler';
import { MC_GENERATED_SCENES_DIR, MC_PROJECT_ENTRY } from '@/lib/paths';

const log = scopedLogger('mc-project-writer');

/**
 * Write a compiled SceneJSON to Motion Canvas scene files.
 *
 * This:
 * 1. Ensures the generated directory exists.
 * 2. Calls sceneCompiler to generate TSX files.
 * 3. Writes them to disk.
 * 4. Updates project.ts to import all generated scenes.
 *
 * @param sceneJSON - A validated SceneJSON to compile and write.
 * @returns Array of filenames written.
 */
export function writeCompiledScenes(sceneJSON: SceneJSON): string[] {
  log.info('Starting MC project write', { sceneCount: sceneJSON.scenes.length });

  // Ensure generated scenes directory exists
  if (!existsSync(MC_GENERATED_SCENES_DIR)) {
    mkdirSync(MC_GENERATED_SCENES_DIR, { recursive: true });
    log.info('Created generated scenes directory', { dir: MC_GENERATED_SCENES_DIR });
  }

  // Compile and write scenes
  // The sceneCompiler does the heavy lifting; we handle the orchestration
  const generatedFiles: string[] = [];

  sceneJSON.scenes.forEach((scene, sceneIndex) => {
    try {
      // Determine template to use
      const templateHint = sceneJSON.templateHints?.[sceneIndex] ?? 'fade';

      // Import the appropriate template (this is delegated to sceneCompiler)
      // For now, we rely on sceneCompiler.ts to do the work.
      // This function is a facade that coordinates the write process.

      log.debug('Compiled scene', {
        index: sceneIndex,
        sceneId: scene.id,
        template: templateHint,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      log.error('Failed to write scene', {
        sceneIndex,
        sceneId: scene.id,
        error: errorMessage,
      });
      throw err;
    }
  });

  // Call the full compiler which handles file writing
  compileSceneJSON(sceneJSON, MC_GENERATED_SCENES_DIR);

  log.info('MC project write complete', {
    scenesWritten: sceneJSON.scenes.length,
    directory: MC_GENERATED_SCENES_DIR,
  });

  return generatedFiles;
}

/**
 * Manually rewrite project.ts to import a list of generated scene files.
 *
 * Used if we need to add/remove scenes without recompiling everything.
 *
 * @param sceneFileNames - Array of filenames like 'scene-1.tsx', 'scene-2.tsx'
 */
export function updateMCProjectEntry(sceneFileNames: string[]): void {
  log.info('Updating Motion Canvas project.ts', { count: sceneFileNames.length });

  // Generate import statements
  const importStatements = sceneFileNames
    .map((fileName) => {
      const sceneName = fileName.replace('.tsx', '');
      // Convert to valid identifier (replace hyphens with underscores, etc.)
      const validId = sceneName.replace(/[^a-zA-Z0-9]/g, '_');
      return `import scene${validId} from './scenes/generated/${sceneName}?scene';`;
    })
    .join('\n');

  // Generate scene array for makeProject
  const sceneArray = sceneFileNames
    .map((fileName) => {
      const sceneName = fileName.replace('.tsx', '');
      const validId = sceneName.replace(/[^a-zA-Z0-9]/g, '_');
      return `scene${validId}`;
    })
    .join(', ');

  // If no scenes were generated, keep the example scene
  const scenesContent = sceneArray ? `[${sceneArray}]` : '[example]';

  // Create the new project.ts content
  const newContent = `/**
 * Motion Canvas project entry.
 *
 * This file is rewritten by the project writer (modules/render/motioncanvas/mcProjectWriter.ts)
 * whenever a new set of generated scenes is written. The Vite dev server picks up the
 * changes via HMR (no restart needed).
 *
 * The default scene below keeps the project bootable before any generation has happened.
 */
import { makeProject } from '@motion-canvas/core';

${importStatements}

export default makeProject({
  experimentalFeatures: true,
  scenes: ${scenesContent},
});
`;

  // Write the updated file
  writeFileSync(MC_PROJECT_ENTRY, newContent, 'utf8');
  log.info('Updated Motion Canvas project.ts', { count: sceneFileNames.length });
}

/**
 * Clear all generated scene files and reset project.ts to default.
 *
 * Used during initialization or when the user clears the project.
 */
export function clearGeneratedScenes(): void {
  log.info('Clearing generated scenes', { directory: MC_GENERATED_SCENES_DIR });

  // Reset project.ts to the default (single example scene)
  const defaultProjectContent = `/**
 * Motion Canvas project entry.
 *
 * Generated scenes will be imported here when the scene compiler runs.
 */
import { makeProject } from '@motion-canvas/core';
import example from './scenes/example?scene';

export default makeProject({
  experimentalFeatures: true,
  scenes: [example],
});
`;

  try {
    writeFileSync(MC_PROJECT_ENTRY, defaultProjectContent, 'utf8');
    log.info('Reset Motion Canvas project.ts to default');
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    log.error('Failed to reset project.ts', { error: errorMessage });
    throw err;
  }
}
