# PROJECT_HANDOFF.md — AI Agent Continuation Prompt

> **Purpose:** Give this file to any AI coding agent as the opening message (along with
> access to the project directory). The agent will understand the full project, scan the
> codebase to discover what's been built, and know exactly what to work on next —
> **without any separate state file.**

---

## HOW TO USE THIS FILE

1. Give the AI agent access to this project directory.
2. Send this file as the system prompt or first message.
3. The agent will follow the **Boot Sequence** below to orient itself.
4. No `Project_State.md` or progress file is needed — the **code on disk IS the state**.

---

## BOOT SEQUENCE (agent must do this first)

When you start, do NOT ask the user what to do. Instead, follow these steps silently:

### Step 1 — Understand the project
Read this entire file. It tells you everything about the project.

### Step 2 — Scan the codebase
Walk the directory tree. For each module/folder listed in **Module Map** below,
check whether it exists and contains real implementations (not just stubs).

Use this checklist — for each item, answer: `EXISTS` or `MISSING`:

```
M0 — Scaffolding
  [x] lib/paths.ts, lib/logger.ts, lib/id.ts, lib/frameMath.ts
  [x] app/layout.tsx, app/page.tsx, app/globals.css
  [x] prompts/master_prompt.md, prompts/scene_schema.md
  [x] skills/*.skill.md (5 files)
  [x] scripts/ensure-ffmpeg.ts, scripts/list-models.ts, scripts/render-one.ts
  [x] mc-project/ (Vite + Motion Canvas scaffold)

M1 — Scene schema + AI adapter
  [x] modules/scene/schema.ts (Zod)
  [x] modules/scene/defaults.ts
  [x] modules/ai/types.ts
  [x] modules/ai/providers/groqProvider.ts
  [x] modules/ai/providers/ollamaProvider.ts
  [x] modules/ai/providers/openRouterProvider.ts
  [x] modules/ai/promptBuilder.ts
  [x] modules/ai/jsonValidator.ts
  [x] modules/ai/aiService.ts
  [x] app/api/generate/route.ts
  [x] app/api/health/route.ts
  [x] store/useSettingsStore.ts

M2 — Template system + scene compiler
  [x] modules/templates/base/fadeTemplate.ts
  [x] modules/templates/base/zoomTemplate.ts
  [x] modules/templates/base/slideTemplate.ts
  [x] modules/templates/base/bounceTemplate.ts
  [x] modules/templates/typography/kineticTypography.ts
  [x] modules/templates/typography/wordHighlight.ts
  [x] modules/templates/typography/subtitlePop.ts
  [x] modules/templates/advanced/cinematicIntro.ts
  [x] modules/templates/advanced/outroTemplate.ts
  [x] modules/templates/advanced/emojiReaction.ts
  [x] modules/templates/registry.ts
  [x] modules/templates/sceneCompiler.ts

M3 — Render pipeline
  [x] modules/render/renderEngine.ts (interface)
  [x] modules/render/ffmpeg.ts
  [x] modules/render/motioncanvas/mcProjectWriter.ts
  [x] modules/render/motioncanvas/mcRenderRunner.ts
  [x] modules/render/motioncanvas/mcEngine.ts
  [x] modules/render/remotion/remotionEngine.ts (stub)
  [x] modules/render/renderQueue.ts
  [x] modules/render/renderService.ts
  [x] services/renderOrchestrator.ts
  [x] app/api/render/route.ts
  [x] app/api/render/status/route.ts (SSE)
  [x] hooks/useRender.ts

M4 — UI workbench
  [x] components/PromptInput.tsx
  [x] components/PreviewPlayer.tsx
  [x] components/CodePanel.tsx
  [x] components/RenderProgress.tsx
  [x] components/RenderQueue.tsx
  [x] components/TemplateGallery.tsx
  [x] store/useProjectStore.ts
  [x] store/useRenderStore.ts
  [x] hooks/useGenerate.ts

M5 — Subtitle engine
  [x] modules/subtitles/srtParser.ts
  [x] modules/subtitles/vttParser.ts
  [x] modules/subtitles/jsonTimelineParser.ts
  [x] modules/subtitles/timelineToWords.ts
  [x] modules/subtitles/subtitleService.ts

M6 — Polish
  [x] modules/storage/projectStore.ts
  [x] modules/storage/outputStore.ts

M7 — Subtitle UI
  [x] components/SubtitleUploader.tsx
  [x] components/SubtitlePreview.tsx
  [x] components/SubtitleSettings.tsx

M8 — Hardening
  [x] prompts/samples/ (6 sample prompts)
  [x] Render retries + exponential backoff
  [x] MP4/WebM output format options
```

### Step 3 — Determine what to build next
Find the **first milestone (M0→M8) that is not fully complete**.
Within that milestone, start with the **first MISSING item**.

**Note:** M0 through M8 are complete as of June 2026. The remaining work is Post-MVP:
- Remotion adapter
- Whisper auto-transcription
- FFmpeg.wasm in-browser encode
- Fabric.js canvas layer
- Desktop packaging (Tauri)
- Advanced subtitle styling (ASS/SSA)
- Multi-language sync
- Real-time preview streaming

### Step 4 — Report and begin
Tell the user what you found and what you're about to build. Then start coding.

---

## PROJECT OVERVIEW

### What it is

A **local-first, AI-powered motion graphics generator**.
The user types a prompt → an AI produces a structured JSON scene description →
the app previews it live in the browser → renders it to MP4.

```
User Prompt  →  AI (SceneJSON)  →  Motion Canvas templates  →  Preview  →  MP4
```

**NOT** an After Effects clone. Targeted at:
- YouTube intros/outros
- Animated subtitles / captions
- Kinetic typography
- Social media motion graphics

### Key design principle

The AI **never emits code**. It emits structured JSON (`SceneJSON`).
Templates compile that JSON into Motion Canvas scene files.
This ensures: reliability, safety (no code injection), and engine-agnostic output.

---

## TECH STACK

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) + React + TypeScript | Next 14, React 18, TS 5.5 |
| Styling | TailwindCSS | 3.4 |
| State management | Zustand (persist middleware) | 4.5 |
| Schema validation | Zod | 3.23 |
| Motion engine (MVP) | Motion Canvas (`@motion-canvas/core@3.17.2`) | MIT |
| Motion engine (stub) | Remotion | source-available, NOT in build path |
| Video encoding | FFmpeg (bundled via `@motion-canvas/ffmpeg`) | LGPL-2.1 |
| Animation libs | GSAP, Konva.js | MIT |
| AI (default) | Groq free tier → Qwen2.5-Coder (Apache-2.0) | open-weight model |
| AI (fallback) | Ollama → Qwen2.5-Coder (local) | open-weight model |
| AI (alt) | OpenRouter | free tier |

All dependencies are **MIT or permissive**. No GPL. No vendor lock-in. MIT license on the app.

---

## ARCHITECTURE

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

### Two resolved conflicts (do NOT relitigate)

1. **Remotion is NOT open-source.** It's source-available with a paid license for orgs ≥4 employees. Motion Canvas (MIT) is the MVP engine. Remotion exists only as a **stubbed adapter** behind a shared `RenderEngine` interface.

2. **Local-first AI was impractical.** User's hardware can't run useful local models. The AI layer uses free-tier API hosting (Groq) of open-weight models as default; Ollama local is kept as fallback. All other layers remain strictly local-first.

---

## MODULE MAP

Each module is an independent concern. Files should stay under 600 lines.

| Module | Folder | Responsibility |
|--------|--------|----------------|
| **Scene schema** | `modules/scene/` | Zod schema for SceneJSON, defaults, resolution presets |
| **AI adapter** | `modules/ai/` | Provider abstraction (Groq/Ollama/OpenRouter), prompt building, JSON validation with retry |
| **Templates** | `modules/templates/` | SceneJSON → Motion Canvas `.tsx` code. Base (fade/zoom/slide/bounce), typography (kinetic/word-highlight/subtitle-pop), advanced (cinematic/outro/emoji) |
| **Render** | `modules/render/` | Render engine interface, MC project writer, MC render runner, FFmpeg resolver, render queue |
| **Subtitles** | `modules/subtitles/` | SRT/VTT/JSON timeline parsing, word-level timing extraction |
| **Storage** | `modules/storage/` | Local persistence for projects and outputs |
| **Services** | `services/` | Cross-cutting orchestration (generate, render orchestrator) |
| **State** | `store/` | Zustand stores: settings, project, render |
| **Hooks** | `hooks/` | React hooks: useGenerate, useRender, useProviderHealth |
| **Components** | `components/` | UI: PromptInput, PreviewPlayer, CodePanel, RenderProgress, RenderQueue, TemplateGallery, SubtitleUploader, SubtitlePreview, SubtitleSettings, SamplePrompts |
| **Lib** | `lib/` | Pure helpers: paths, logger, id, frameMath |
| **Prompts** | `prompts/` | `master_prompt.md` (runtime AI system prompt), `scene_schema.md` (output format spec) |
| **Skills** | `skills/` | `.skill.md` files loaded into the AI system prompt at runtime |
| **MC project** | `mc-project/` | Separate Vite app running Motion Canvas editor + FFmpeg exporter |

---

## DATA CONTRACT: SceneJSON

The core data structure flowing through the entire app. Defined by Zod in
`modules/scene/schema.ts`, documented in `prompts/scene_schema.md`.

```jsonc
{
  "meta": {
    "title": "string",
    "fps": 24 | 25 | 30 | 60,
    "width": "1-3840",
    "height": "1-3840",
    "durationFrames": "number (computed from scenes)",
    "background": "#RRGGBB",
    "audioUrl": "string? (optional)"
  },
  "scenes": [
    {
      "id": "unique string",
      "durationFrames": "≥ 1",
      "background": "#RRGGBB (optional, inherits meta)",
      "elements": [ /* see below */ ],
      "subtitles": [ /* optional subtitle cues */ ]
    }
  ],
  "templateHints": ["fade", "zoom", "kinetic-typography", "cinematic-intro", ...]
}
```

### Element types
- `text` — text content with position, font, color, alignment
- `rect` — rectangle with position, size, color, optional radius
- `circle` — circle with position, radius, color
- `image` — image with src URL, position, size
- `group` — container with nested elements

### Animation types
- `fade` — opacity transition (fromOpacity → toOpacity)
- `zoom` — scale transform (fromScale → toScale)
- `slide` — positional slide (direction: left/right/up/down, distance)
- `bounce` — bouncy scale overshoot
- `pop` — pop-in with overshoot
- `highlight` — color change
- `typewriter` — character-by-character reveal

### Key rules
- Timing is in **frames**, not seconds
- Coordinate origin is **center** of canvas (0,0 = middle)
- Animations must not exceed scene duration
- Colors are hex strings (`#RRGGBB`)

---

## RENDER PIPELINE

SceneJSON → MP4 flow:

1. **Scene compilation** (`modules/templates/sceneCompiler.ts`):
   SceneJSON → template mappers → `.tsx` files in `mc-project/src/scenes/generated/`

2. **Project writer** (`modules/render/motioncanvas/mcProjectWriter.ts`):
   Writes compiled scenes, rewrites `project.ts` imports. MC picks up via HMR.

3. **Render runner** (`modules/render/motioncanvas/mcRenderRunner.ts`):
   Ensures MC Vite server is running, triggers editor's FFmpeg export endpoint,
   streams progress events.

4. **FFmpeg encoding** (handled by `@motion-canvas/ffmpeg` internally):
   Bundled static FFmpeg binary. No system install needed.

**Important:** There is NO `mc render` CLI. Rendering is editor-mediated through
the Vite middleware. The Next.js API route drives the editor's export flow.

---

## AI FLOW

1. **Prompt assembly** (`modules/ai/promptBuilder.ts`):
   Reads `master_prompt.md` + selected `skills/*.skill.md` + `scene_schema.md` → system prompt

2. **Provider call** (`modules/ai/providers/`):
   Sends system prompt + user prompt to Groq/Ollama/OpenRouter with JSON mode forced

3. **Validation with retry** (`modules/ai/jsonValidator.ts`):
   Zod parse → on failure, retry once feeding errors back to model → on second failure, throw

4. **Return** typed, validated `SceneJSON`

---

## AI PROVIDER INTERFACE

```ts
interface AIProvider {
  name: string;
  generateScene(prompt: string, systemPrompt: string): Promise<string>;
  healthCheck(): Promise<{ ok: boolean; detail: string }>;
}
```

Providers: Groq (default), Ollama (local), OpenRouter (alt free tier).
Selection is config-driven via `useSettingsStore` (env vars on server).

---

## RENDER ENGINE INTERFACE

```ts
interface RenderEngine {
  name: string;
  render(scene: SceneJSON, opts: RenderOptions): AsyncIterable<RenderProgress>;
}
```

Engines: MotionCanvasEngine (MVP, fully built), RemotionEngine (stub only).

---

## DEVELOPMENT RULES

1. Every source file **under 600 lines**. Split if exceeded.
2. Strict modular separation: UI ≠ AI ≠ render ≠ animation ≠ subtitles ≠ state.
3. **No raw AI-generated code** reaches the renderer. The AI emits data (SceneJSON); templates compile that data to MC scenes.
4. Functionality first — ugly-but-working beats pretty-but-incomplete.
5. Use TypeScript strict mode. All functions typed.
6. Use Zod for all data validation.
7. Use Zustand for React state. Server-side reads env vars, not stores.
8. Paths go through `lib/paths.ts`. Never hard-code paths.
9. Use `lib/logger.ts` (`scopedLogger`) for all logging. No `console.log` in production code.

---

## DEV SERVER SETUP

Two processes needed:

```bash
# Terminal 1 — Next.js UI
npm run dev          # → http://localhost:3000

# Terminal 2 — Motion Canvas render host
npm run mc:dev       # → http://localhost:9000
```

Env config: copy `.env.example` → `.env.local`, set `GROQ_API_KEY`.

---

## FILE REFERENCE

For detailed design decisions and licensing, read:
- `docs/ARCHITECTURE.md` — system design + resolved spec conflicts
- `docs/RENDER_PIPELINE.md` — how SceneJSON becomes MP4
- `docs/AI_FLOW.md` — how the AI generation path works
- `docs/ROADMAP.md` — milestones M0–M6
- `prompts/scene_schema.md` — the authoritative SceneJSON format (human-readable)
- `modules/scene/schema.ts` — the authoritative SceneJSON format (Zod code)
