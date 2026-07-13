import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import type { SceneJSON } from '@/modules/scene/schema';
import { validateSubtitleCues } from '@/modules/subtitles/subtitleConverter';
import { templateRegistry } from './registry';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('scene-compiler');

/**
 * Validation result for a scene with subtitles.
 */
export interface SceneValidationResult {
  valid: boolean;
  warnings: string[];
  errors: string[];
}

/**
 * Validate a scene for compilation, including subtitle checks.
 *
 * @param scene - The scene to validate
 * @returns Validation result with any warnings or errors
 */
export function validateScene(scene: SceneJSON['scenes'][number]): SceneValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];

  // Check subtitles if present
  if (scene.subtitles && scene.subtitles.length > 0) {
    const subtitleErrors = validateSubtitleCues(scene.subtitles);
    errors.push(...subtitleErrors);

    // Check that scene duration covers all subtitles
    const lastSubtitleEnd = Math.max(...scene.subtitles.map((c) => c.endFrame));
    if (lastSubtitleEnd > scene.durationFrames) {
      warnings.push(
        `Scene duration (${scene.durationFrames}f) is less than last subtitle end (${lastSubtitleEnd}f). ` +
          `Subtitles at end may be cut off.`,
      );
    }

    // Warn if subtitles start before scene (shouldn't happen but check)
    const firstSubtitleStart = Math.min(...scene.subtitles.map((c) => c.startFrame));
    if (firstSubtitleStart < 0) {
      errors.push(`Subtitle has negative startFrame: ${firstSubtitleStart}`);
    }
  }

  // Check elements
  if (!scene.elements || scene.elements.length === 0) {
    if (!scene.subtitles || scene.subtitles.length === 0) {
      errors.push('Scene must have either elements or subtitles');
    }
  }

  return {
    valid: errors.length === 0,
    warnings,
    errors,
  };
}

/**
 * Scene Compiler - compiles SceneJSON to Motion Canvas TSX scene files
 * @param sceneJSON Validated SceneJSON object
 * @param outputDir Directory to write generated scene files (relative to project root)
 */
export function compileSceneJSON(sceneJSON: SceneJSON, outputDir = './mc-project/src/scenes/generated'): void {
  log.info('Starting scene compilation', {
    sceneCount: sceneJSON.scenes.length,
    outputDir,
  });

  // Ensure output directory exists
  const fullOutputDir = join(process.cwd(), outputDir);
  if (!existsSync(fullOutputDir)) {
    mkdirSync(fullOutputDir, { recursive: true });
    log.info('Created output directory', { dir: fullOutputDir });
  }

  // Track generated scene filenames for project.ts update
  const generatedSceneFiles: string[] = [];

  // Process each scene
  sceneJSON.scenes.forEach((scene, sceneIndex) => {
    try {
      // Validate scene
      const validation = validateScene(scene);
      if (!validation.valid) {
        const errorMsg = validation.errors.join('; ');
        log.error('Scene validation failed', { sceneId: scene.id, errors: errorMsg });
        throw new Error(`Scene validation failed: ${errorMsg}`);
      }

      // Log warnings
      if (validation.warnings.length > 0) {
        log.warn('Scene validation warnings', { sceneId: scene.id, warnings: validation.warnings });
      }

      // Determine which template to use
      const templateHint = sceneJSON.templateHints?.[0] ?? 'fade';
      log.debug('Template hint', { hint: templateHint, sceneId: scene.id });
      const templateMapper = templateRegistry[templateHint as keyof typeof templateRegistry];

      if (!templateMapper) {
        log.warn(`Template hint "${templateHint}" not found, falling back to fade`, { sceneId: scene.id });
        // Fall back to fade template
        const fadeMapper = templateRegistry.fade;
        if (!fadeMapper) {
          throw new Error('Fade template not available in registry');
        }
        const tsxContent = fadeMapper(scene, sceneJSON.meta);
        const fileName = `${scene.id || `scene-${sceneIndex}`}.tsx`;
        const filePath = join(fullOutputDir, fileName);

        writeFileSync(filePath, tsxContent, 'utf8');
        generatedSceneFiles.push(fileName);
        log.info('Generated scene file with fallback template', {
          fileName,
          sceneId: scene.id,
          usedTemplate: 'fade',
        });
        return;
      }

      // Generate TSX content using selected template
      const tsxContent = templateMapper(scene, sceneJSON.meta);

      // Create filename based on scene id or index
      const fileName = `${scene.id || `scene-${sceneIndex}`}.tsx`;
      const filePath = join(fullOutputDir, fileName);

      // Write the file
      writeFileSync(filePath, tsxContent, 'utf8');
      generatedSceneFiles.push(fileName);

      log.info('Generated scene file', {
        fileName,
        sceneId: scene.id,
        template: templateHint,
        hasSubtitles: scene.subtitles?.length ?? 0,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      log.error('Failed to compile scene', {
        sceneId: scene.id,
        sceneIndex,
        error: errorMessage,
      });
      throw error;
    }
  });

  // Update project.ts to import all generated scenes
  updateProjectFile(generatedSceneFiles, outputDir);

  log.info('Scene compilation completed', {
    generatedCount: generatedSceneFiles.length,
    outputDir,
  });
}

/**
 * Updates the Motion Canvas project.ts file to import generated scenes
 * @param generatedSceneFiles Array of generated scene filenames
 * @param outputDir Relative output directory where scenes are located
 */
function updateProjectFile(generatedSceneFiles: string[], outputDir: string): void {
  const projectPath = join(process.cwd(), './mc-project/src/project.ts');
  
  // Generate import statements
  const importStatements = generatedSceneFiles
    .map(fileName => {
      const sceneName = fileName.replace('.tsx', '');
      // Convert to valid identifier (replace hyphens with underscores, etc.)
      const validId = sceneName.replace(/[^a-zA-Z0-9]/g, '_');
      return `import scene${validId} from './scenes/generated/${fileName.replace('.tsx', '')}?scene';`;
    })
    .join('\n');
  
  // Generate scene array for makeProject
  const sceneArray = generatedSceneFiles
    .map(fileName => {
      const sceneName = fileName.replace('.tsx', '');
      const validId = sceneName.replace(/[^a-zA-Z0-9]/g, '_');
      return `scene${validId}`;
    })
    .join(', ');
  
  // If no scenes were generated, keep the example scene
  const scenesContent = sceneArray 
    ? `[${sceneArray}]` 
    : '[example]';
  
  // Create the new project.ts content
  const newContent = `/**
 * Motion Canvas project entry.
 *
 * This file is rewritten by the scene compiler (modules/templates/sceneCompiler.ts)
 * whenever a new set of generated scenes is written, so that the Vite dev
 * server picks them up. The default scene below keeps the project bootable
 * before any generation has happened.
 */
import { makeProject } from '@motion-canvas/core';

${importStatements}

export default makeProject({
  experimentalFeatures: true,
  scenes: ${scenesContent},
});`;

  // Write the updated file
  writeFileSync(projectPath, newContent, 'utf8');
  log.info('Updated project.ts with generated scenes', { 
    count: generatedSceneFiles.length 
  });
}