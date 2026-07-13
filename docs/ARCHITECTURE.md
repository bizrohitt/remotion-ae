# Architecture

This document records the design of the AI Motion Graphics Generator and — importantly — the **two conflicts in the original spec and how they were resolved**. These decisions are on record so they aren't relitigated.

---

## 1. Resolved spec conflicts

### Conflict A — Remotion is NOT open-source

**Spec said:** "Motion/Motion engine: Remotion" AND "no proprietary dependencies / no vendor lock-in / fully open-source stack / legal for monetization."

**Reality:** Remotion is **source-available**, not FOSS.
- Free only for **individuals** and **for-profit orgs ≤3 employees**.
- A paid **Company License** ($25/seat/mo, $100/mo minimum) is **mandatory** for any for-profit org with **4+ employees**.
- This is, by definition, a proprietary dependency with vendor lock-in.

Sources: [remotion.dev/docs/license](https://www.remotion.dev/docs/license), [github.com/remotion-dev/remotion/LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

**Resolution:** **Motion Canvas (MIT)** is the fully-built MVP engine. **Remotion** is implemented only as a *stubbed adapter* behind the same `RenderEngine` interface, to be completed later if/when its license is accepted. Both engines coexist via a pluggable interface; the app defaults to Motion Canvas.

### Conflict B — Local-first vs. weak hardware

**Spec said:** "Local-first execution / Primary AI execution: Ollama local models / avoid external APIs, paid inference APIs / no paid APIs."

**Reality:** The user's machine cannot run a useful local code-generation model (Qwen2.5-Coder-7B needs ~6–8 GB RAM; 32B needs far more).

**Resolution:** AI runs through a **provider-abstracted adapter** (`/modules/ai`).
- **Default:** a *free-tier API* hosting **open-weight, commercially-usable models** (Groq → Qwen2.5-Coder, Apache-2.0 weights).
- **Fallback:** Ollama local — kept as an optional backend for when the user has stronger hardware.
- The **models remain open and monetizable** regardless of execution location. Only the *execution location* deviates from "local-first." This is a deliberate, documented trade-off, not a silent one.

> **Honest deviation notice:** four hard rules (local-first, Ollama-primary, no external APIs, no paid APIs) are relaxed for the AI layer only. All other layers remain strictly local-first. The free tiers used are free as in beer; no paid inference is required.

---

## 2. System overview

```
┌──────────────────── Next.js app (localhost:3000) ────────────────────┐
│                                                                       │
│   UI workbench                  API routes                            │
│   ┌──────────────┐   prompt    ┌─────────────┐   SceneJSON           │
│   │ PromptInput  │────────────▶│ /api/generate│───────────┐          │
│   │ PreviewPlayer│             └─────────────┘            │          │
│   │ CodePanel    │                       ▲                 ▼          │
│   │ RenderQueue  │                       │        ┌──────────────┐   │
│   └──────────────┘                  ┌────┴────┐   │ sceneCompiler│   │
│                                     │ AI layer│   │ (templates)  │   │
│                                     │ adapter │   └──────┬───────┘   │
│                                     └────┬────┘          │ writes    │
│                                          │               ▼           │
│                              ┌───────────┴───────────────────┐      │
│                              │ Groq  │ Ollama │ OpenRouter   │      │
│                              └────────────────────────────────┘      │
│                                                                       │
└──────────────────────────────────┬────────────────────────────────────┘
                                   │ SceneJSON + render request
                                   ▼
┌──────────────── Motion Canvas render host (localhost:9000) ───────────┐
│  Vite dev server + motionCanvas() + ffmpeg() plugins                  │
│  src/project.ts → src/scenes/generated/*.tsx (AI-generated)           │
│  Editor's FFmpegExporterServer → FFmpeg → /output/*.mp4               │
└───────────────────────────────────────────────────────────────────────┘
```

---

## 3. Core data contract: SceneJSON

The single most important design decision: **the AI never emits code.** It emits a structured `SceneJSON` object that is validated by a Zod schema. Templates compile that data into Motion Canvas scenes.

```
Prompt
  → [AI adapter: master_prompt + skill] → SceneJSON (Zod-validated)
  → [sceneCompiler: template mappers]    → src/scenes/generated/*.tsx
  → [Motion Canvas player]               → live preview
  → [Motion Canvas + FFmpeg exporter]    → /output/*.mp4
```

This guarantees:
- **Reliability** — a malformed AI response is caught at the schema, never at runtime.
- **Safety** — no arbitrary code execution from model output.
- **Engine-agnosticism** — SceneJSON can map to Motion Canvas *or* Remotion.

Schema is defined in [`/modules/scene/schema.ts`](../modules/scene/schema.ts) and documented in [`/prompts/scene_schema.md`](../prompts/scene_schema.md).

---

## 4. Module map

| Module | Responsibility | Key files |
|--------|----------------|-----------|
| `modules/ai` | AI provider abstraction | `aiService.ts`, `providers/{groq,ollama,openrouter}Provider.ts`, `promptBuilder.ts`, `jsonValidator.ts` |
| `modules/scene` | SceneJSON schema + defaults | `schema.ts`, `defaults.ts` |
| `modules/templates` | SceneJSON → MC code | `registry.ts`, `base/*`, `typography/*`, `advanced/*`, `sceneCompiler.ts` |
| `modules/subtitles` | SRT/VTT/JSON parsing, word timing | `srtParser.ts`, `vttParser.ts`, `jsonTimelineParser.ts`, `timelineToWords.ts` |
| `modules/render` | Render engine abstraction | `renderEngine.ts`, `motioncanvas/mcEngine.ts`, `remotion/remotionEngine.ts` (stub), `renderQueue.ts`, `ffmpeg.ts` |
| `modules/storage` | Local persistence | `projectStore.ts`, `outputStore.ts` |
| `services` | Orchestration facades | `generateService.ts`, `renderOrchestrator.ts` |
| `store` | Zustand state | `useProjectStore`, `useRenderStore`, `useSettingsStore` |
| `lib` | Pure helpers | `paths.ts`, `logger.ts`, `id.ts`, `frameMath.ts` |

---

## 5. Render engine interface

```ts
interface RenderEngine {
  name: string;
  render(scene: SceneJSON, opts: RenderOptions): AsyncIterable<RenderProgress>;
}
```

- **MotionCanvasEngine** (MVP, fully built): writes generated scenes into `/mc-project/src/scenes/generated`, drives the editor's FFmpeg exporter, yields progress events.
- **RemotionEngine** (stub): `throw new Error('Remotion adapter not implemented in MVP')`.

### Why editor-mediated rendering (correction of original plan)

The original plan assumed a `mc render` CLI. Verification against the Motion Canvas v3.17.2 source showed **no such CLI exists**. Rendering is **editor-mediated**:
- The Motion Canvas Vite dev server hosts the editor.
- The `motionCanvas()` vite plugin wires an `exporterPlugin({outputPath})`.
- `@motion-canvas/ffmpeg`'s `FFmpegExporterServer` performs the actual encode via `fluent-ffmpeg` + the bundled static FFmpeg.

The Next.js render API therefore **drives the editor's export flow** (start editor server, trigger render, poll/stream progress, return MP4 path). Details in [`RENDER_PIPELINE.md`](./RENDER_PIPELINE.md).

---

## 6. AI provider interface

```ts
interface AIProvider {
  name: string;
  generateScene(prompt: string, skills: SkillId[]): Promise<SceneJSON>;
  healthCheck(): Promise<{ ok: boolean; detail: string }>;
}
```

Provider selection is config-driven (`useSettingsStore`). All providers:
- Force JSON output (`response_format: { type: 'json_object' }` or Ollama `format: 'json'`).
- Feed the master prompt + selected skills as the system message.
- Are validated by `jsonValidator.ts`; one retry with the validation error on failure.

Details in [`AI_FLOW.md`](./AI_FLOW.md).

---

## 7. Licensing ledger

| Component | License | Commercial use | Notes |
|-----------|---------|----------------|-------|
| Next.js, React, TS, Tailwind, Zustand | MIT | ✅ unrestricted | — |
| Motion Canvas (all packages) | MIT | ✅ unrestricted | verified v3.17.2 |
| `@motion-canvas/ffmpeg` → `ffmpeg-ffprobe-static` | LGPL-2.1 | ✅ as bundled binary | invoked as subprocess; compliant |
| GSAP, Konva.js | MIT | ✅ unrestricted | — |
| Qwen2.5-Coder (model weights) | Apache-2.0 | ✅ unrestricted | verify per size variant; 1.5B/7B/32B are Apache |
| Ollama (runtime) | MIT | ✅ unrestricted | — |
| Groq / OpenRouter (hosting) | free tier | ✅ (free models only) | hosts open-weight models |
| Remotion | source-available | ⚠️ paid ≥4 employees | STUBBED — not in the default build path |
| **This app's source** | MIT | ✅ yours | — |

**GPL contamination check:** none. FFmpeg is LGPL (not GPL) when used as a subprocess with a non-`--enable-gpl` build, which the bundled static binary satisfies.

---

## 8. Constraints honored

- ✅ Modular architecture (every concern isolated in `/modules`).
- ✅ All files < 600 lines (split when needed).
- ✅ Reusable components + service-based architecture.
- ✅ Planning + markdown docs (this file + 5 others).
- ✅ Functionality first; styling deferred.
- ✅ Fully open-source default stack (Remotion stubbed out).
- ⚠️ Local-first: relaxed for the AI layer only (documented in §1, Conflict B).
