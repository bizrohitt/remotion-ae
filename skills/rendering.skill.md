# Rendering Skill

## Purpose
Guides the AI in designing SceneJSON that renders efficiently and reliably
through the Motion Canvas → FFmpeg pipeline. The AI should optimize for
render performance and output quality.

## Rendering pipeline overview

The AI's SceneJSON goes through:
1. **Scene compilation** — templates generate Motion Canvas .tsx files.
2. **Preview** — the Motion Canvas player renders in-browser (client-side).
3. **Export** — the Motion Canvas editor's FFmpeg exporter encodes to MP4.

The AI must produce SceneJSON that works at all three stages.

## Render-optimized design rules

### Resolution presets
Choose resolution based on the user's stated use case:

| Use case | Resolution | FPS | Notes |
|----------|-----------|-----|-------|
| YouTube | 1920×1080 | 30 | Standard HD |
| YouTube (high quality) | 1920×1080 | 60 | Smoother motion |
| Instagram Reels / TikTok | 1080×1920 | 30 | Vertical, 9:16 |
| Instagram post / Twitter | 1080×1080 | 30 | Square, 1:1 |
| Thumbnail / GIF | 1280×720 | 15 | Lower quality, faster |
| Cinematic | 1920×1080 | 24 | Film look |

Default to 1920×1080 @ 30fps unless the user specifies otherwise.

### Frame budget
Total project duration directly affects render time:
- 300 frames (10s @ 30fps) ≈ 10-20s render on mid-range hardware.
- 900 frames (30s @ 30fps) ≈ 30-60s render.
- 1800 frames (60s @ 30fps) ≈ 60-120s render.

Keep animations concise. If the user says "30-second video", consider
breaking it into multiple shorter scenes rather than one long scene.

### Background color
- **Solid dark backgrounds** render fastest (single fill, no alpha blending).
- Avoid transparent backgrounds unless specifically needed — alpha compositing
  increases encode time.
- Common background colors: `#000000`, `#0a0a1a`, `#1a1a2e`, `#0f0f23`.

### Text rendering
- Text is rasterized to canvas by Motion Canvas. Complex fonts may be slow.
- Stick to system fonts: Inter, Roboto, Arial, sans-serif.
- Avoid custom/imported fonts unless the user explicitly provides one.

### Element count per scene
- **Optimal:** 3-8 elements per scene.
- **Acceptable:** 8-15 elements (may slow preview slightly).
- **Warning:** >15 elements per scene — consider splitting into multiple scenes.

### Animation complexity
- Simultaneous animations on different elements are fast (parallel).
- Multiple overlapping animations on the SAME element are moderate cost.
- Avoid animating the same property of an element with two conflicting
  animations (e.g., two `zoom` animations with different targets).

## Output format expectations

The rendered output is an MP4 file (H.264 video codec, AAC audio if present).
- Located in `/output/<project-slug>.mp4`.
- File name derived from `meta.title` via slugify.
- Frame-accurate seeking is supported (constant frame rate).

## Audio considerations
- If `meta.audioUrl` is provided, the audio is mixed into the final MP4.
- Audio sync is frame-based — the audio starts at frame 0 of the project.
- Subtitles should be timed relative to the audio if both are present.

## Error-prone patterns to avoid
1. **Zero-duration scenes** (`durationFrames: 0`) — will cause render errors.
2. **Animations that exceed scene duration** — `startFrame + durationFrames`
   must be ≤ the scene's `durationFrames`.
3. **Negative coordinates far off-canvas** — elements at (-5000, -5000)
   waste render resources even though they're invisible.
4. **Very large elements** (10000×10000px) — cause memory issues in canvas.
5. **Empty scenes** — every scene must have at least one element.
