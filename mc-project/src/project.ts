/**
 * Motion Canvas project entry.
 *
 * This file is rewritten by the scene compiler (modules/templates/sceneCompiler.ts)
 * whenever a new set of generated scenes is written, so that the Vite dev
 * server picks them up. The default scene below keeps the project bootable
 * before any generation has happened.
 */
import { makeProject } from '@motion-canvas/core';

import scenesubtitle_scene_1 from './scenes/generated/subtitle-scene-1?scene';

export default makeProject({
  experimentalFeatures: true,
  scenes: [scenesubtitle_scene_1],
});