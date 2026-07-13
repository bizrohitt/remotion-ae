# Render Pipeline

How a `SceneJSON` becomes an MP4 file. Covers the Motion Canvas MVP engine;
the Remotion adapter is documented as a future extension.

---

## 1. High-level flow

```
SceneJSON (validated)
  │
  ▼
sceneCompiler  →  writes /mc-project/src/scenes/generated/*.tsx
  │                   + rewrites mc-project/src/project.ts
  ▼
mcProjectWriter  →  ensures project.ts imports the new scenes
  │
  ▼
mcRenderRunner  →  drives the MC editor's FFmpeg exporter
  │
  ▼
FFmpeg (bundled via @motion-canvas/ffmpeg)  →  /output/*.mp4
```

---

## 2. Why "editor-mediated" rendering (important correction)

The original plan assumed a CLI command like `mc render --output foo.mp4`.
**That command does not exist.** Verified against Motion Canvas v3.17.2 source.

How Motion Canvas actually renders:

1. A **Vite dev server** runs the MC project (our `npm run mc:dev`).
2. The `@motion-canvas/vite-plugin` (`motionCanvas()` function) wires an
   **`exporterPlugin`** into the Vite middleware pipeline.
3. The MC editor UI (served by Vite) has an "Export" button that POSTs
   to the Vite middleware, which calls `FFmpegExporterServer`.
4. `FFmpegExporterServer` (from `@motion-canvas/ffmpeg`) uses `fluent-ffmpeg`
   + the **bundled static FFmpeg binary** (`ffmpeg-ffprobe-static`) to
   encode frames into video.
5. Output goes to the path configured in `exporterPlugin({outputPath})`,
   which we set to `../output` in `mc-project/vite.config.ts`.

### Implications for our pipeline

Our Next.js API route (`/api/render`) must:
1. **Ensure the MC Vite dev server is running** (or start it).
2. **Trigger the export** by calling the editor's export endpoint
   (the Vite middleware route wired by `motionCanvas()`).
3. **Stream progress** back to the client via SSE or polling.
4. **Return the output MP4 path** when done.

If the MC server is not running, the render route starts it as a child
process and waits for the server to be ready before triggering export.

---

## 3. Pipeline stages (detailed)

### Stage 1 — Scene compilation

**File:** `modules/templates/sceneCompiler.ts`

Input: a validated `SceneJSON`.
Output: `.tsx` scene files written to `/mc-project/src/scenes/generated/`.

For each scene in `SceneJSON.scenes[]`:
1. Pick a template mapper from the registry (based on `templateHints` or heuristics).
2. The mapper produces a Motion Canvas `makeScene2D` generator function as a string.
3. Write the string to a `.tsx` file with proper imports.
4. Rewrite `mc-project/src/project.ts` to import all generated scenes.

The compiler does **not** run Motion Canvas — it only writes TypeScript files
that Motion Canvas will load on the next Vite HMR cycle.

### Stage 2 — Project writer

**File:** `modules/render/motioncanvas/mcProjectWriter.ts`

Responsibilities:
- Ensure `/mc-project/src/scenes/generated/` directory exists.
- Write each compiled scene file.
- Rewrite `project.ts` to `import scene from './scenes/generated/X?scene'`
  and pass them to `makeProject({ scenes: [...] })`.
- The Vite dev server picks up the change via HMR (no restart needed).

### Stage 3 — Render runner

**File:** `modules/render/motioncanvas/mcRenderRunner.ts`

Responsibilities:
- Check if the MC Vite dev server is running (`fetch http://localhost:9000`).
- If not running, spawn it as a child process (`npm run mc:dev`).
- Wait for the server to be ready (poll with backoff).
- Trigger the export by POSTing to the editor's export middleware.
- Parse the response stream for progress events (frame count / percentage).
- Yield `RenderProgress` events to the caller.
- On completion, return the absolute path to the output MP4.

### Stage 4 — FFmpeg encoding

Handled internally by `FFmpegExporterServer`. We do not invoke FFmpeg
directly — the exporter does. Our involvement:
- `modules/render/ffmpeg.ts` resolves the binary path for health checks.
- The `@motion-canvas/ffmpeg` package bundles a static FFmpeg via
  `ffmpeg-ffprobe-static` — no system FFmpeg installation required.
- If the user sets `FFMPEG_PATH` in `.env.local`, we pass it as an
  override (for custom builds or different codec support).

---

## 4. Render queue

**File:** `modules/render/renderQueue.ts`

- In-memory queue, one render at a time (MC editor handles one export).
- FIFO ordering. If a render is in progress, new renders wait.
- Retries: max 2 per render (on FFmpeg error or server crash).
- Status tracking: `queued → compiling → rendering → done | error`.
- Each render job gets a unique ID for client polling.

---

## 5. Progress events

```ts
interface RenderProgress {
  jobId: string;
  phase: 'compiling' | 'rendering' | 'done' | 'error';
  frame: number;          // current frame (0 during compiling)
  totalFrames: number;    // total frames in the project
  percent: number;        // 0-100
  message?: string;       // human-readable detail
  outputPath?: string;    // set on 'done'
  error?: string;         // set on 'error'
}
```

Clients subscribe via `GET /api/render/status?jobId=xxx` (SSE stream)
or the `useRender` hook which polls.

---

## 6. Error handling

| Error | Stage | Action |
|-------|-------|--------|
| SceneJSON invalid | Pre-pipeline | Reject with validation details |
| Scene compiler fails | Stage 1 | Return 400 with compiler error |
| MC server not running | Stage 3 | Auto-start + backoff poll; fail after 60s |
| MC server crash during render | Stage 3 | Retry (max 2), then fail |
| FFmpeg encode error | Stage 4 | Retry (max 1), then fail with FFmpeg stderr |
| Output file missing | Post-render | Fail with "expected file not found" |

---

## 7. Remotion adapter (future)

The `RenderEngine` interface is engine-agnostic. When/if the Remotion
adapter is implemented:

- `remotionEngine.ts` replaces the MC editor flow with Remotion's
  `renderMedia()` API (spawns headless Chrome + FFmpeg).
- The scene compiler would generate Remotion `<Composition>` + `<Video>`
  components instead of Motion Canvas `makeScene2D` generators.
- Templates need a parallel set of Remotion mappers (or an AST-based
  code-gen layer that targets both engines from one template definition).

This is out of scope for MVP. The stub file documents the interface contract.

---

## 8. Performance notes

- A 30fps, 10-second animation = 300 frames. Each frame is a canvas
  snapshot encoded by FFmpeg. Expect ~5-15 seconds for a simple animation
  on a mid-range machine.
- For longer animations, the queue ensures only one render runs at a time
  to avoid starving the MC editor's single-threaded frame renderer.
- Preview uses the MC player (client-side canvas) — no server rendering
  needed for previews.
