# Motion Canvas Skill

## Purpose
Guides the AI in designing SceneJSON that maps cleanly to Motion Canvas's
capabilities and conventions. The AI doesn't write Motion Canvas code —
but it must understand the target engine's constraints to produce
SceneJSON that the template compiler can render.

## Motion Canvas concepts (AI must know)

### Coordinate system
- **Origin is center.** (0, 0) is the middle of the canvas.
- Positive X = right. Positive Y = down.
- A 1920×1080 canvas has corners at (-960, -540) to (960, 540).

### Frame-based timing
- Everything is measured in **frames**, not seconds.
- At 30fps: 1 second = 30 frames. At 60fps: 1 second = 60 frames.
- Animations reference absolute frame positions (`startFrame`), not offsets.

### Scene structure
- A Motion Canvas project is a sequence of scenes.
- Each scene is a generator function (`function*`) that yields animation steps.
- The SceneJSON `scenes[]` array maps 1:1 to Motion Canvas scenes.

### Element model
Motion Canvas uses a node tree (similar to DOM):
- `Rect`, `Circle`, `Text`, `Layout`, `Node` are the core 2D node types.
- Nodes can be nested (groups → children).
- Properties like `position()`, `scale()`, `opacity()`, `fill()` are tweenable.
- Refs (`createRef<T>()`) let you animate specific nodes.

### Tweening
- `yield* node.scale(2, 1, easeOut)` — tween scale to 2 over 1 second.
- `yield* all(a(), b())` — run animations in parallel.
- `yield* sequence(a(), b())` — run animations in sequence.
- The compiler translates SceneJSON animations into these tween calls.

## Constraints for AI output

1. **No code execution.** The AI produces SceneJSON data only. The template
   compiler handles all Motion Canvas API calls.

2. **Supported element types only.** SceneJSON supports: `text`, `rect`,
   `circle`, `image`, `group`. Don't request custom shapes or SVG paths —
   these aren't in the schema and the compiler can't generate them.

3. **Supported animation types only.** `fade`, `zoom`, `slide`, `bounce`,
   `pop`, `highlight`, `typewriter`. Don't invent animation types outside
   this set — they'll be silently ignored by the compiler.

4. **No external dependencies.** SceneJSON scenes are self-contained.
   Don't reference Motion Canvas plugins or third-party packages.

5. **Z-index = array order.** Elements earlier in the `elements[]` array
   render behind elements later in the array. Put backgrounds first.

6. **Position values are center-relative.** An element at `x: -400, y: 0`
   appears 400px to the left of center on a 1920-wide canvas.

## Template mapping

The SceneJSON `templateHints` array tells the compiler which template
mappers to use. The AI should suggest the most appropriate templates:

| Intent | templateHints |
|--------|--------------|
| Simple fade/scale intro | `["fade", "zoom"]` |
| Text sliding in from sides | `["slide", "fade"]` |
| Bouncy, playful animation | `["bounce", "pop"]` |
| Word-by-word text reveal | `["kinetic-typography"]` |
| Karaoke-style captions | `["word-highlight", "subtitle-pop"]` |
| Movie-style opening | `["cinematic-intro", "fade"]` |
| Channel sign-off | `["outro", "fade"]` |
| Reaction emojis | `["emoji-reaction", "pop"]` |

## Performance considerations

- Scenes with >15 elements may render slowly on mid-range machines.
- Complex overlapping animations increase render time.
- For social media (short-form), keep total frames under 300 (10 sec at 30fps).
