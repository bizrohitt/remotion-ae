# Roadmap

Build order mirrors the milestones. Each milestone is independently runnable and testable.

Legend: ✅ done · 🚧 in progress · ⬜ pending

---

## M0 — Scaffolding & docs · ✅

| # | Task | Status |
|---|------|--------|
| 0.1 | Verify env (Node 24 ✅, npm 11 ✅) + Motion Canvas packages (core@3.17.2, MIT) | ✅ |
| 0.2 | Scaffold Next.js + TS + Tailwind + Zustand | ✅ |
| 0.3 | Scaffold `/mc-project` Motion Canvas Vite host | ✅ |
| 0.4 | Lib helpers (`paths`, `logger`, `id`, `frameMath`) | ✅ |
| 0.5 | Docs: README, ARCHITECTURE, ROADMAP, TASKS, RENDER_PIPELINE, AI_FLOW | ✅ |
| 0.6 | Prompts + skills (`master_prompt.md`, `scene_schema.md`, 5 `.skill.md`) | ✅ |

**Exit criteria:** `npm run dev` boots the UI; `npm run mc:dev` boots the editor; all planning docs exist. ✅ COMPLETE

---

## M1 — Scene schema + AI adapter · ✅

| # | Task | Status |
|---|------|--------|
| 1.1 | `modules/scene/schema.ts` — Zod SceneJSON schema + `defaults.ts` | ✅ |
| 1.2 | `modules/ai/types.ts` — `AIProvider` interface + shared types | ✅ |
| 1.3 | `modules/ai/providers/groqProvider.ts` (default) | ✅ |
| 1.4 | `modules/ai/providers/ollamaProvider.ts` (local fallback) | ✅ |
| 1.5 | `modules/ai/providers/openRouterProvider.ts` (alt free tier) | ✅ |
| 1.6 | `modules/ai/promptBuilder.ts` + `jsonValidator.ts` | ✅ |
| 1.7 | `modules/ai/aiService.ts` facade | ✅ |
| 1.8 | `/api/generate` + `/api/health` routes | ✅ |
| 1.9 | `store/useSettingsStore.ts` + `hooks/useProviderHealth.ts` | ✅ |

**Exit criteria:** `POST /api/generate { prompt }` returns a Zod-valid `SceneJSON` from a free-tier model. `GET /api/health` reports provider + ffmpeg status. ✅ COMPLETE

---

## M2 — Template system + scene compiler · ✅

| # | Task | Status |
|---|------|--------|
| 2.1 | Base templates: `fadeTemplate`, `zoomTemplate`, `slideTemplate`, `bounceTemplate` | ✅ |
| 2.2 | Typography templates: `kineticTypography`, `wordHighlight`, `subtitlePop` | ✅ |
| 2.3 | Advanced templates: `cinematicIntro`, `outroTemplate`, `emojiReaction` | ✅ |
| 2.4 | `modules/templates/registry.ts` | ✅ |
| 2.5 | `modules/templates/sceneCompiler.ts` — SceneJSON → `/mc-project/src/scenes/generated/*.tsx` | ✅ |

**Exit criteria:** Given a `SceneJSON`, the compiler writes Motion Canvas scene files that the editor loads without error. ✅ COMPLETE

---

## M3 — Render pipeline · ✅

| # | Task | Status |
|---|------|--------|
| 3.1 | `modules/render/types.ts` interface | ✅ |
| 3.2 | `modules/render/motioncanvas/mcProjectWriter.ts` | ✅ |
| 3.3 | `modules/render/motioncanvas/mcRenderRunner.ts` — drives editor export, parses progress | ✅ |
| 3.4 | `modules/render/motioncanvas/mcEngine.ts` | ✅ |
| 3.5 | `modules/render/ffmpeg.ts` resolver + health checks | ✅ |
| 3.6 | `modules/render/renderQueue.ts` FIFO scheduler | ✅ |
| 3.7 | `services/renderOrchestrator.ts` | ✅ |
| 3.8 | `/api/render` + `/api/render/status` (SSE) | ✅ |
| 3.9 | `hooks/useRender.ts` | ✅ |

**Exit criteria:** `POST /api/render { scene }` produces an MP4 in `/output` with streamed progress. ✅ COMPLETE

---

## M4 — UI workbench · ✅

| # | Task | Status |
|---|------|--------|
| 4.1 | `components/PromptInput.tsx` | ✅ |
| 4.2 | `components/PreviewPlayer.tsx` — embeds `@motion-canvas/player` | ✅ |
| 4.3 | `components/CodePanel.tsx` — read-only generated-TS view | ✅ |
| 4.4 | `components/RenderProgress.tsx` + `RenderQueue.tsx` | ✅ |
| 4.5 | `components/TemplateGallery.tsx` | ✅ |
| 4.6 | Wire to stores (`useProjectStore`, `useRenderStore`) | ✅ |
| 4.7 | `hooks/useGenerate.ts` | ✅ |

**Exit criteria:** End-to-end loop works in the browser: type prompt → preview → render → download. ✅ COMPLETE

---

## M5 — Subtitle engine · ✅

| # | Task | Status |
|---|------|--------|
| 5.1 | `modules/subtitles/srtParser.ts` + `vttParser.ts` + `jsonTimelineParser.ts` | ✅ |
| 5.2 | `modules/subtitles/timelineToWords.ts` | ✅ |
| 5.3 | `modules/subtitles/subtitleService.ts` | ✅ |
| 5.4 | `modules/subtitles/types.ts` + index exports | ✅ |
| 5.5 | Subtitle documentation (`SUBTITLE_ENGINE.md`) | ✅ |

**Exit criteria:** Parse SRT/VTT/JSON, extract word-level timing for animations. ✅ COMPLETE

---

## M6 — Scene-Subtitle Integration · ✅

| # | Task | Status |
|---|------|--------|
| 6.1 | Scene JSON subtitle field support | ✅ |
| 6.2 | Inject timeline into sceneCompiler | ✅ |
| 6.3 | Typography templates consume word timing | ✅ |
| 6.4 | Subtitle preview in PreviewPlayer | ✅ |
| 6.5 | Error handling + validation | ✅ |

**Exit criteria:** `POST /api/generate/with-subtitles { prompt, subtitles }` renders scene with word-highlighted subtitles. ✅ COMPLETE

---

## M7 — Subtitle UI Components · ✅

| # | Task | Status |
|---|------|--------|
| 7.1 | `components/SubtitleUploader.tsx` — drag-drop SRT/VTT | ✅ |
| 7.2 | `components/SubtitlePreview.tsx` — timeline editor | ✅ |
| 7.3 | `components/SubtitleSettings.tsx` — font, color, animation | ✅ |
| 7.4 | Wire to useProjectStore | ✅ |

**Exit criteria:** Users can upload subtitles and customize rendering in the UI. ✅ COMPLETE

---

## M8 — Polish & hardening · ✅

| # | Task | Status |
|---|------|--------|
| 8.1 | Sample prompts library (`prompts/samples/`, 6 prompts) | ✅ |
| 8.2 | Render retries + structured error capture (exponential backoff, error chain) | ✅ |
| 8.3 | Output formatting (MP4/WebM options) | ✅ |
| 8.4 | Docs pass | ✅ |

**Exit criteria:** Fully functional end-to-end video generation with subtitle support. ✅ COMPLETE

---

## Post-MVP (not scheduled)

- Remotion adapter implementation (gated on license decision).
- Whisper for auto-transcription (→ subtitle generation).
- FFmpeg.wasm for in-browser encode experiments.
- Fabric.js alternative canvas layer.
- Optional desktop packaging (Tauri).
- Advanced subtitle styling (ASS/SSA format).
- Multi-language subtitle sync.
- Real-time preview streaming.
