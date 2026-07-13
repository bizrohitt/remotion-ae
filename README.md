# AI Motion Graphics Generator

Local-first, AI-powered motion graphics generator. You write a prompt; an AI produces a structured scene; the app previews it live and renders it to MP4.

Built entirely from **open-source, commercially-usable** components.

```
Prompt  →  AI SceneJSON  →  Motion Canvas  →  Preview  →  MP4
```

---

## What it does

- **Prompt → animation.** Type what you want; the AI emits a *structured* scene description (never raw code), so output is reliable and safe.
- **Live preview.** A Motion Canvas player scrubs the generated scene in the browser.
- **Render to MP4.** A render pipeline (Next.js API route → Motion Canvas editor + FFmpeg exporter) writes a video to `/output`.
- **Templates.** Reusable animation primitives (Fade, Zoom, Slide, Bounce), kinetic-typography / word-highlight / subtitle-pop, and cinematic intro / outro / emoji reactions.
- **Subtitles.** SRT / WebVTT / JSON-timeline ingestion with word-level highlight + karaoke support.

Intended for YouTube intros/outros, animated subtitles, motion typography, and social motion graphics. **Not** an After Effects clone.

---

## Stack

| Layer | Choice | License |
|-------|--------|---------|
| Framework | Next.js (App Router) + React + TypeScript | MIT |
| Styling | TailwindCSS | MIT |
| State | Zustand | MIT |
| Motion engine (MVP) | **Motion Canvas** `@motion-canvas/core@3.17.2` + `/2d` `/ui` `/vite-plugin` `/player` `/ffmpeg` | MIT |
| Motion engine (stub) | Remotion (adapter only) | source-available |
| Render/encode | FFmpeg (bundled via `@motion-canvas/ffmpeg` → `ffmpeg-ffprobe-static`) | LGPL-2.1 |
| Animation libs | GSAP, Konva.js | MIT |
| AI (default) | Groq free tier → **Qwen2.5-Coder** (Apache-2.0 weights) | open-weight |
| AI (fallback) | Ollama → Qwen2.5-Coder (local) | open-weight |

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the full design and the licensing decisions.

---

## Quick start

```bash
# 1. Install root deps (Next.js app)
npm install

# 2. Install the Motion Canvas render host
npm --prefix ./mc-project install

# 3. Configure AI provider (copy + edit)
cp .env.example .env.local
#   -> set GROQ_API_KEY (free) at https://console.groq.com

# 4. Run BOTH dev servers (two terminals)
npm run dev          # Next.js UI  -> http://localhost:3000
npm run mc:dev       # MC editor   -> http://localhost:9000  (render host)
```

Open `http://localhost:3000`, enter a prompt, preview, then render.

> **FFmpeg:** no manual install needed — `@motion-canvas/ffmpeg` bundles a static FFmpeg binary (`ffmpeg-ffprobe-static`). If you prefer system FFmpeg, set `FFMPEG_PATH` in `.env.local`.

---

## Project layout

```
/app            Next.js routes (UI + API)
/components     Presentational UI
/modules        Domain logic: ai, scene, templates, subtitles, render, storage
/services       Cross-cutting facades
/lib            Pure helpers
/hooks          React hooks
/store          Zustand stores
/prompts        AI instruction system (master_prompt.md, scene_schema.md)
/skills         Modular AI capabilities (.skill.md)
/docs           Architecture, roadmap, render pipeline, AI flow
/scripts        CLI helpers
/mc-project     Motion Canvas render host (separate Vite app)
/output         Rendered MP4s
```

Full breakdown in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## Development rules

- Every source file **under 600 lines**. Split if exceeded.
- Strict modular separation: UI ≠ AI ≠ render ≠ animation ≠ subtitles ≠ state.
- **No raw AI-generated code** reaches the renderer. The AI emits *data* (`SceneJSON`); templates compile that data to Motion Canvas scenes.
- Functionality first — ugly-but-working beats pretty-but-incomplete.

---

## Status

MVP in progress. See [`ROADMAP.md`](./ROADMAP.md) and [`TASKS.md`](./TASKS.md).

## License

MIT. The application code you write here is yours to modify and monetize.
Component licenses are documented in [`ARCHITECTURE.md`](./ARCHITECTURE.md).
