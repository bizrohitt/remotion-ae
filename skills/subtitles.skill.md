# Subtitles Skill

## Purpose
Guides the AI in generating subtitle/caption data within SceneJSON,
including word-level timing for highlight and karaoke effects.

## Instructions

### When to generate subtitles
Include the `subtitles` array in a scene when the user's prompt mentions:
- subtitles, captions, closed captions, CC
- karaoke, word highlight, word-by-word
- SRT, VTT, transcript
- "animated text", "word pop", "lyrics"

If the prompt is about intros/outros/general motion graphics and doesn't
mention text-to-speech or transcripts, subtitles are optional.

### SubtitleCue structure
```json
{
  "text": "Full line of subtitle text",
  "startFrame": 0,
  "endFrame": 90,
  "words": [
    { "text": "Full", "startFrame": 0, "endFrame": 18 },
    { "text": "line", "startFrame": 18, "endFrame": 45 },
    { "text": "of", "startFrame": 45, "endFrame": 60 },
    { "text": "text", "startFrame": 60, "endFrame": 90 }
  ]
}
```

### Word-level timing rules
1. **Tile the duration evenly** across words. For N words over F frames,
   each word gets approximately F/N frames.
2. **Slight overlap is OK** (1-2 frames) — prevents gaps in the highlight.
3. **Stress syllables** can get more time. A 2-syllable word might get 60%
   of the per-word average while a 1-syllable word gets 40%.
4. **Punctuation pauses** — add 5-10 extra frames after commas, 10-15
   after periods/question marks. These absorb into the last word's endFrame.

### Subtitle visual styles

**Standard captions:**
- Text element at y = 350 (below center), fontSize 48-56, white, bold.
- Background rect behind text (semi-transparent dark, rounded).
- Fade in at startFrame, fade out before endFrame.

**Karaoke / word highlight:**
- Each word is a separate text element with individual color animation.
- Active word: bright color (e.g. #f3303f). Inactive words: dim (e.g. #666666).
- Use `highlight` animation type per word.

**Cinematic subtitles:**
- Larger text (64-80px), centered, with a slow fade.
- Optional: text shadow effect (via a slightly offset dark duplicate element).
- Used for dramatic quotes, movie-style text.

### Timing calculations

At 30fps:
- Average reading speed: ~3 words per second = ~10 frames per word.
- Fast reading: ~5 words per second = ~6 frames per word.
- Slow/dramatic: ~1.5 words per second = ~20 frames per word.

At 60fps, double all frame values.

### Example patterns

**Simple caption (no word timing):**
```json
{
  "text": "Welcome to the channel",
  "startFrame": 0,
  "endFrame": 90
}
```

**Word-highlighted karaoke:**
```json
{
  "text": "Welcome to the channel",
  "startFrame": 0,
  "endFrame": 90,
  "words": [
    { "text": "Welcome", "startFrame": 0, "endFrame": 15 },
    { "text": "to", "startFrame": 15, "endFrame": 25 },
    { "text": "the", "startFrame": 25, "endFrame": 40 },
    { "text": "channel", "startFrame": 40, "endFrame": 90 }
  ]
}
```

**Multiple subtitle cues in one scene:**
```json
"subtitles": [
  { "text": "First line", "startFrame": 0, "endFrame": 60, "words": [...] },
  { "text": "Second line", "startFrame": 60, "endFrame": 120, "words": [...] }
]
```

### Template hints for subtitles
When generating subtitle content, include these in `templateHints`:
- `subtitle-pop` — for standard animated captions with a pop effect
- `word-highlight` — for karaoke-style word-by-word highlighting
- `kinetic-typography` — for full kinetic text with dramatic entrance animations
