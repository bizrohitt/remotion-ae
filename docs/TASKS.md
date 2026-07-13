# Tasks

Granular, checkable task list. Mirrors `ROADMAP.md` milestones but written for execution — each row is one PR-sized unit of work.

Format: `[status] M#.task — description (file)`

Statuses: `[ ]` pending · `[~]` in progress · `[x]` done

---

## M0 — Scaffolding & docs

- [x] M0.1 — Verify Node 20+, npm, FFmpeg availability
- [x] M0.2 — Verify Motion Canvas package names + licenses (core@3.17.2 MIT)
- [x] M0.3 — Confirm render mechanism (editor-mediated, no `mc render` CLI)
- [x] M0.4 — Root `package.json` + `tsconfig.json` + `next.config.mjs`
- [x] M0.5 — Tailwind + PostCSS configs
- [x] M0.6 — `.gitignore`, `.env.example`, `next-env.d.ts`
- [x] M0.7 — `app/layout.tsx` + `app/page.tsx` + `app/globals.css`
- [x] M0.8 — `/mc-project` scaffold (`package.json`, `vite.config.ts`, `tsconfig.json`, `project.ts`, `example.tsx`)
- [x] M0.9 — `lib/paths.ts`, `lib/logger.ts`, `lib/id.ts`, `lib/frameMath.ts`
- [x] M0.10 — Docs (README, ARCHITECTURE, ROADMAP, TASKS, RENDER_PIPELINE, AI_FLOW, SUBTITLE_ENGINE)
- [x] M0.11 — `prompts/master_prompt.md`
- [x] M0.12 — `prompts/scene_schema.md`
- [x] M0.13 — `skills/animation.skill.md`
- [x] M0.14 — `skills/subtitles.skill.md`
- [x] M0.15 — `skills/motioncanvas.skill.md`
- [x] M0.16 — `skills/rendering.skill.md`
- [x] M0.17 — `skills/prompt_engineering.skill.md`
- [x] M0.18 — `scripts/ensure-ffmpeg.ts`, `scripts/list-models.ts`, `scripts/render-one.ts`

---

## M1 — Scene schema + AI adapter

- [x] M1.1 — `modules/scene/schema.ts` (Zod)
- [x] M1.2 — `modules/scene/defaults.ts`
- [x] M1.3 — `modules/ai/types.ts`
- [x] M1.4 — `modules/ai/providers/groqProvider.ts`
- [x] M1.5 — `modules/ai/providers/ollamaProvider.ts`
- [x] M1.6 — `modules/ai/providers/openRouterProvider.ts`
- [x] M1.7 — `modules/ai/promptBuilder.ts`
- [x] M1.8 — `modules/ai/jsonValidator.ts`
- [x] M1.9 — `modules/ai/aiService.ts`
- [x] M1.10 — `app/api/generate/route.ts`
- [x] M1.11 — `app/api/health/route.ts`
- [x] M1.12 — `store/useSettingsStore.ts`
- [x] M1.13 — `hooks/useProviderHealth.ts`
- [x] M1.14 — Manual test: `POST /api/generate` returns valid SceneJSON

---

## M2 — Template system + scene compiler

- [x] M2.1 — `modules/templates/base/fadeTemplate.ts`
- [x] M2.2 — `modules/templates/base/zoomTemplate.ts`
- [x] M2.3 — `modules/templates/base/slideTemplate.ts`
- [x] M2.4 — `modules/templates/base/bounceTemplate.ts`
- [x] M2.5 — `modules/templates/typography/kineticTypography.ts`
- [x] M2.6 — `modules/templates/typography/wordHighlight.ts`
- [x] M2.7 — `modules/templates/typography/subtitlePop.ts`
- [x] M2.8 — `modules/templates/advanced/cinematicIntro.ts`
- [x] M2.9 — `modules/templates/advanced/outroTemplate.ts`
- [x] M2.10 — `modules/templates/advanced/emojiReaction.ts`
- [x] M2.11 — `modules/templates/registry.ts`
- [x] M2.12 — `modules/templates/sceneCompiler.ts`
- [x] M2.13 — Manual test: compiler output loads in MC editor

---

## M3 — Render pipeline

- [x] M3.1 — `modules/render/renderEngine.ts` (interface + types)
- [x] M3.2 — `modules/render/ffmpeg.ts` (binary resolver)
- [x] M3.3 — `modules/render/motioncanvas/mcProjectWriter.ts`
- [x] M3.4 — `modules/render/motioncanvas/mcRenderRunner.ts`
- [x] M3.5 — `modules/render/motioncanvas/mcEngine.ts`
- [x] M3.6 — `modules/render/remotion/remotionEngine.ts` (stub)
- [x] M3.7 — `modules/render/renderQueue.ts`
- [x] M3.8 — `modules/render/renderService.ts`
- [x] M3.9 — `services/renderOrchestrator.ts`
- [x] M3.10 — `app/api/render/route.ts`
- [x] M3.11 — `app/api/render/status/route.ts` (SSE)
- [x] M3.12 — `hooks/useRender.ts`
- [x] M3.13 — Manual test: render a SceneJSON → MP4

---

## M4 — UI workbench

- [x] M4.1 — `components/PromptInput.tsx`
- [x] M4.2 — `components/PreviewPlayer.tsx`
- [x] M4.3 — `components/CodePanel.tsx`
- [x] M4.4 — `components/RenderProgress.tsx`
- [x] M4.5 — `components/RenderQueue.tsx`
- [x] M4.6 — `components/TemplateGallery.tsx`
- [x] M4.7 — `store/useProjectStore.ts`
- [x] M4.8 — `store/useRenderStore.ts`
- [x] M4.9 — `hooks/useGenerate.ts`
- [x] M4.10 — Wire workbench in `app/page.tsx`

---

## M5 — Subtitle engine

- [x] M5.1 — `modules/subtitles/srtParser.ts`
- [x] M5.2 — `modules/subtitles/vttParser.ts`
- [x] M5.3 — `modules/subtitles/jsonTimelineParser.ts`
- [x] M5.4 — `modules/subtitles/timelineToWords.ts`
- [x] M5.5 — `modules/subtitles/subtitleService.ts`
- [x] M5.6 — Integrate word timing into typography templates
- [x] M5.7 — Subtitle upload UI in workbench

---

## M6 — Polish

- [x] M6.1 — `modules/storage/projectStore.ts`
- [x] M6.2 — `modules/storage/outputStore.ts`
- [x] M6.3 — Render retries + error capture (exponential backoff, error chain)
- [x] M6.4 — Sample prompts (`prompts/samples/`, 6 prompts)
- [x] M6.5 — Docs final pass
