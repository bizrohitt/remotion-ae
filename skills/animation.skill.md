# Animation Skill

## Purpose
Guides the AI in designing effective, visually appealing animations
within the SceneJSON format.

## Instructions

### Motion principles
1. **Ease in, don't snap.** Every animation should use an easing function.
   Never use `linear` for UI-style elements — it looks robotic.
   Prefer `easeOut` for entrances, `easeIn` for exits, `easeInOut` for transitions.

2. **Stagger, don't overlap randomly.** When multiple elements appear,
   stagger their `startFrame` values so they enter sequentially, not all at once.
   A stagger of 5-15 frames between elements looks natural.

3. **Use the "pop" pattern for emphasis.** `pop` animation (scale from 0 → overshoot → 1)
   draws the eye. Use it for the most important element in each scene.

4. **Less is more.** 2-3 animations per element is plenty. An element with
   5+ animations looks chaotic, not dynamic.

5. **Anchor motion to meaning.** A word flying in from the left should use
   `slide: { direction: "left" }`, not zoom or bounce. Match the animation
   type to what the element represents.

### Composition rules
1. **Center of attention.** The primary element should be at (0, 0) — dead center.
   Supporting elements orbit around it (offset by 100-300px).

2. **Visual hierarchy.** The most important text should be largest (80-120px).
   Secondary text is 40-60px. Tertiary / labels are 20-30px.

3. **Background layer first.** Place background rects/circles first in the
   `elements` array (they render bottom-to-top in Motion Canvas).

4. **Negative space.** Don't fill every pixel. Let the animation breathe.
   Elements with 100-200px gaps between them read better than a wall of text.

### Common animation recipes

**Hero text entrance:**
```
animation 1: fade in (0→1) over 30 frames, easeOut
animation 2: zoom from 0.5→1 over 45 frames, easeOut, startFrame 0
```

**Subtitle line appear:**
```
animation 1: slide up 40px over 25 frames, easeOut, startFrame 0
animation 2: fade 0→1 over 20 frames, easeOut, startFrame 0
```

**Word-by-word reveal (kinetic typography):**
```
Each word is a separate text element.
Stagger startFrame by 8-12 frames per word.
Each word uses: slide up 60px + fade 0→1 over 15 frames, easeOut.
```

**Emoji reaction pop:**
```
animation 1: pop from 0 with overshoot 1.4 over 20 frames, spring easing
animation 2: fade 1→0 over 15 frames at end of scene, easeIn
```

### Duration guidelines by context
| Context | Total duration | Frames at 30fps |
|---------|---------------|-----------------|
| YouTube intro | 3-5 sec | 90-150 |
| Single subtitle | 2-4 sec | 60-120 |
| Kinetic phrase | 4-8 sec | 120-240 |
| Logo reveal | 2-3 sec | 60-90 |
| Social post | 5-10 sec | 150-300 |
| Outro | 3-5 sec | 90-150 |
