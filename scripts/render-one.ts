/**
 * Script: render-one.ts
 * Standalone render test. Compiles a hardcoded SceneJSON and renders
 * it to MP4. Used for debugging the render pipeline without the full app.
 * Run: npx tsx scripts/render-one.ts
 */
import { scopedLogger } from '../lib/logger';

const log = scopedLogger('render-one');

async function main() {
  log.info('Render-one stub. Implement after M3 (render pipeline) is complete.');
  // TODO (M3):
  // 1. Import sceneCompiler to compile a test SceneJSON
  // 2. Import mcRenderRunner to drive the editor export
  // 3. Log the output MP4 path
}

main().catch((e) => {
  log.error('Render failed', { error: String(e) });
  process.exit(1);
});
