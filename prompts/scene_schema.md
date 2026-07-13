# SceneJSON Schema — AI Output Contract

This document defines the **exact JSON structure** that the AI model must
emit. It is both the prompt engineering reference (given to the AI) and
the Zod schema source of truth (implemented in `modules/scene/schema.ts`).

The TypeScript/Zod types are authoritative. This document is the
human-readable companion.

---

## Root object

```jsonc
{
  "meta": { /* ProjectMeta */ },
  "scenes": [ /* Scene[] */ ],
  "templateHints": ["fade", "zoom", "cinematic-intro"]
}
```

---

## ProjectMeta

```jsonc
{
  "title": "string — project name (max 100 chars)",
  "fps": "number — frames per second (default 30, valid: 24|25|30|60)",
  "width": "number — canvas width in pixels (default 1920)",
  "height": "number — canvas height in pixels (default 1080)",
  "durationFrames": "number — total project duration in frames (computed: sum of scenes)",
  "background": "string — hex color (default #000000)",
  "audioUrl": "string? — optional URL to background audio"
}
```

Rules:
- `fps` must be one of: 24, 25, 30, 60.
- `width` and `height` must be positive integers, ≤ 3840.
- `durationFrames` must equal the sum of all `scenes[].durationFrames`.
- `audioUrl` is optional. If provided, must be a valid URL string.

---

## Scene

```jsonc
{
  "id": "string — unique scene identifier (e.g. 'scene-1', 'scene-2')",
  "durationFrames": "number — scene duration in frames (min 1)",
  "background": "string — hex color override for this scene (optional, inherits from meta)",
  "elements": [ /* SceneElement[] */ ],
  "subtitles": [ /* SubtitleCue[] — optional */ ]
}
```

Rules:
- `id` must be unique within the project.
- `durationFrames` must be ≥ 1.
- `background` is optional; if omitted, the scene uses `meta.background`.
- At least one element is required per scene.

---

## SceneElement

```jsonc
{
  "type": "text | rect | circle | image | group",
  "props": { /* element-specific properties */ },
  "animations": [ /* Animation[] */ ]
}
```

### Props by type

**text:**
```jsonc
{
  "text": "string — the text content",
  "x": "number — x position (0 = center)",
  "y": "number — y position (0 = center)",
  "fontSize": "number — font size in pixels (min 8, max 300)",
  "fill": "string — hex color",
  "fontFamily": "string? — font family name (default 'Inter, sans-serif')",
  "fontWeight": "string? — 'normal' | 'bold' | '100'-'900'",
  "textAlign": "string? — 'center' | 'left' | 'right' (default 'center')",
  "lineHeight": "number? — line height multiplier (default 1.2)"
}
```

**rect:**
```jsonc
{
  "x": "number", "y": "number",
  "width": "number — min 1", "height": "number — min 1",
  "fill": "string — hex color",
  "radius": "number? — corner radius (default 0)",
  "opacity": "number? — 0-1 (default 1)"
}
```

**circle:**
```jsonc
{
  "x": "number", "y": "number",
  "radius": "number — min 1",
  "fill": "string — hex color",
  "opacity": "number? — 0-1 (default 1)"
}
```

**image:**
```jsonc
{
  "src": "string — URL or file path",
  "x": "number", "y": "number",
  "width": "number", "height": "number",
  "opacity": "number? — 0-1 (default 1)",
  "radius": "number? — corner radius for clipping (default 0)"
}
```

**group:**
```jsonc
{
  "x": "number", "y": "number",
  "elements": [ /* nested SceneElement[] */ ]
}
```

---

## Animation

```jsonc
{
  "type": "fade | zoom | slide | bounce | pop | highlight | typewriter",
  "startFrame": "number — when this animation begins (≥ 0)",
  "durationFrames": "number — how many frames this animation lasts (≥ 1)",
  "easing": "string — easing function name (see list in master_prompt.md)",
  "params": { /* animation-specific parameters */ }
}
```

Rules:
- `startFrame` + `durationFrames` must not exceed the scene's `durationFrames`.
- Multiple animations on the same element can overlap.
- `params` varies by animation type (see below).

### Animation params

**fade:** `{ "fromOpacity": 0, "toOpacity": 1 }` (0-1 each)
**zoom:** `{ "fromScale": 0, "toScale": 1 }` (positive numbers)
**slide:** `{ "direction": "left|right|up|down", "distance": 200 }`
**bounce:** `{ "intensity": 1.2 }` (scale multiplier overshoot)
**pop:** `{ "fromScale": 0, "overshoot": 1.3 }` (scale overshoot)
**highlight:** `{ "color": "#ffffff" }` (target highlight color)
**typewriter:** `{ "charDelayFrames": 2 }` (frames between each character reveal)

---

## SubtitleCue

```jsonc
{
  "text": "string — subtitle text",
  "startFrame": "number — when this subtitle appears",
  "endFrame": "number — when this subtitle disappears",
  "words": [ /* WordCue[] — optional, for word-level effects */ ]
}
```

Rules:
- `endFrame` must be > `startFrame`.
- If `words` is omitted, the subtitle is displayed as a whole block.

### WordCue

```jsonc
{
  "text": "string — one word",
  "startFrame": "number — when this word highlights",
  "endFrame": "number — when this word un-highlights"
}
```

Rules:
- Word timing must fit within the parent cue's `startFrame..endFrame`.
- Words should tile the parent cue's duration without gaps.

---

## templateHints

An array of strings suggesting which templates the compiler should use.
Valid values:

| Hint | Category |
|------|----------|
| `fade` | Base animation |
| `zoom` | Base animation |
| `slide` | Base animation |
| `bounce` | Base animation |
| `kinetic-typography` | Typography |
| `word-highlight` | Typography |
| `subtitle-pop` | Typography |
| `cinematic-intro` | Advanced |
| `outro` | Advanced |
| `emoji-reaction` | Advanced |

The compiler uses these as hints — it may fall back to a default template
if a hint has no registered mapper.

---

## Full example

```json
{
  "meta": {
    "title": "Tech Review Intro",
    "fps": 30,
    "width": 1920,
    "height": 1080,
    "durationFrames": 150,
    "background": "#0a0a1a"
  },
  "scenes": [
    {
      "id": "scene-1",
      "durationFrames": 150,
      "background": "#0a0a1a",
      "elements": [
        {
          "type": "rect",
          "props": { "x": 0, "y": 0, "width": 1920, "height": 1080, "fill": "#0a0a1a" },
          "animations": []
        },
        {
          "type": "text",
          "props": {
            "text": "TECH REVIEW",
            "x": 0, "y": -40,
            "fontSize": 120, "fill": "#ffffff",
            "fontWeight": "bold"
          },
          "animations": [
            { "type": "fade", "startFrame": 0, "durationFrames": 30, "easing": "easeOut", "params": { "fromOpacity": 0, "toOpacity": 1 } },
            { "type": "zoom", "startFrame": 0, "durationFrames": 60, "easing": "easeOut", "params": { "fromScale": 0.3, "toScale": 1 } }
          ]
        },
        {
          "type": "text",
          "props": {
            "text": "Episode 42",
            "x": 0, "y": 60,
            "fontSize": 48, "fill": "#f3303f"
          },
          "animations": [
            { "type": "fade", "startFrame": 30, "durationFrames": 30, "easing": "easeOut", "params": { "fromOpacity": 0, "toOpacity": 1 } },
            { "type": "slide", "startFrame": 30, "durationFrames": 45, "easing": "easeOut", "params": { "direction": "up", "distance": 50 } }
          ]
        }
      ]
    }
  ],
  "templateHints": ["fade", "zoom", "slide", "cinematic-intro"]
}
```
