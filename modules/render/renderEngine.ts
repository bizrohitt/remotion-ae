/**
 * Render Engine Interface — the abstraction that all concrete render engines must implement.
 *
 * This is the core contract between the render pipeline and specific engines
 * (Motion Canvas MVP, Remotion stub, etc.).
 *
 * Design principle: render is **engine-agnostic**. All engines implement
 * the same interface and emit the same progress events.
 *
 * Re-exports from types.ts for architectural clarity — the module map
 * expects `modules/render/renderEngine.ts` as the interface definition.
 */

export {
  type RenderEngine,
  type RenderEngineName,
  type RenderOptions,
  type RenderProgress,
  type RenderTask,
  RenderError,
} from './types';