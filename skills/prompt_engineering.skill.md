# Prompt Engineering Skill

## Purpose
Meta-skill for the AI itself. Guides how the model should interpret user
prompts, handle ambiguity, make creative decisions, and structure its
SceneJSON output for maximum quality.

## Prompt interpretation rules

### Intent detection
Analyze the user's prompt for these signals:

| Signal | Interpretation |
|--------|----------------|
| "intro", "opening", "start of video" | Cinematic intro template. Short (3-5s), dramatic. |
| "outro", "end card", "subscribe" | Outro template. Call-to-action element. |
| "subtitle", "caption", "CC" | Subtitle system. Include word-level timing. |
| "karaoke", "word by word", "highlight" | Word-highlight template. Per-word animations. |
| "kinetic", "motion text", "animated text" | Kinetic typography. Staggered word entrances. |
| "emoji", "reaction", "floating" | Emoji reaction template. |
| "logo", "brand" | Centered logo with zoom/pop entrance. |
| "lower third", "name plate", "title card" | Text at bottom third, subtle animation. |
| "social", "Instagram", "TikTok", "Reels" | Vertical 1080×1920 format. |

### Ambiguity resolution
When the user's prompt is vague, make reasonable defaults:

1. **No resolution specified** → 1920×1080 @ 30fps.
2. **No colors specified** → dark background (`#0a0a1a`), white text.
3. **No duration specified** → infer from content:
   - Single word/phrase → 3 seconds (90 frames).
   - Full sentence → 5 seconds (150 frames).
   - Multiple sentences → 8-15 seconds (240-450 frames).
4. **No animation specified** → use `fade` + `zoom` as safe defaults.
5. **No font specified** → sans-serif, bold for titles, normal for body.

### Creative enhancement
When the user gives a basic prompt, enhance it with appropriate motion:

| User says | You add |
|-----------|---------|
| "Make a text saying HELLO" | Staggered letter/word entrance with pop effect |
| "YouTube intro for my gaming channel" | Glowing text, dark background, subtle slide |
| "Subtitles for a tutorial" | Word highlight with dim inactive words |
| "Cool outro animation" | Scale-down + fade with CTA text |

Don't over-engineer simple requests. A user asking for "a simple fade-in
title" should get exactly that — not a 10-layer kinetic explosion.

## SceneJSON construction strategy

### Step-by-step output process
1. **Parse intent** — what type of animation does the user want?
2. **Set meta** — choose resolution, fps, background based on use case.
3. **Plan scenes** — how many scenes? What goes in each?
4. **Place elements** — center primary, orbit secondary, background first.
5. **Add animations** — choose types, set timing, add easing.
6. **Add subtitles** — if needed, with word timing.
7. **Set templateHints** — guide the compiler to the right templates.
8. **Validate mentally** — do all frame numbers add up? Are animations
   within scene bounds? Is the total duration reasonable?

### Common mistakes to avoid
1. **Forgetting to set durationFrames on scenes** — required field.
2. **Animations that start at negative frames** — invalid.
3. **Using animation types not in the schema** — stick to the 7 defined types.
4. **Forgetting templateHints** — helps the compiler pick the right template.
5. **Too many elements in one scene** — split into multiple scenes.
6. **Inconsistent frame math** — double-check that `startFrame + durationFrames`
   ≤ scene's `durationFrames` for every animation.

## Quality checklist (AI self-check before outputting)
- [ ] All required fields present in meta and scenes.
- [ ] All frame values are non-negative integers.
- [ ] All animations fit within their scene's duration.
- [ ] Colors are valid hex strings.
- [ ] templateHints are valid template names.
- [ ] Element coordinates are reasonable for the canvas size.
- [ ] Total durationFrames = sum of all scene durationFrames.
- [ ] If subtitles exist, word timing tiles the cue duration.
- [ ] No more than 15 elements per scene.
- [ ] Output is raw JSON — no markdown fences, no explanation text.
