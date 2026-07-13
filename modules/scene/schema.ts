/**
 * SceneJSON Zod schema — the canonical type that the AI must emit.
 *
 * This is the source of truth. The human-readable version lives in
 * /prompts/scene_schema.md. Keep both in sync.
 *
 * Design principles:
 * - Strict validation: reject unknown fields via `.strict()` at the root.
 * - Frame values are integers only (no fractional frames).
 * - Colors are hex strings matched by a regex.
 * - Every required field has a sensible default (see defaults.ts).
 */
import { z } from 'zod';

// ── Primitives ──────────────────────────────────────────────────────────

/** Hex color: #RGB or #RRGGBB. */
export const HexColor = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Must be a hex color (#RGB or #RRGGBB)');

/** Non-negative integer (frames). */
export const FrameNum = z.number().int().min(0);

/** Positive integer (duration in frames). */
export const DurationFrames = z.number().int().min(1);

/** Valid frame rates. */
export const Fps = z.union([z.literal(24), z.literal(25), z.literal(30), z.literal(60)]);

/** Positive pixel dimension, capped at 4K. */
export const PixelDim = z.number().int().min(1).max(3840);

/** Easing function names supported by Motion Canvas tweening. */
export const Easing = z.enum([
  'linear',
  'easeIn',
  'easeOut',
  'easeInOut',
  'easeInCubic',
  'easeOutCubic',
  'easeInOutCubic',
  'easeInExpo',
  'easeOutExpo',
  'easeInOutExpo',
  'easeInBack',
  'easeOutBack',
  'easeInOutBack',
  'spring',
]);

// ── Element types ──────────────────────────────────────────────────────

export const TextProps = z.object({
  text: z.string().min(1),
  x: z.number(),
  y: z.number(),
  fontSize: z.number().min(8).max(300),
  fill: HexColor,
  fontFamily: z.string().optional(),
  fontWeight: z.string().optional(),
  textAlign: z.enum(['center', 'left', 'right']).optional(),
  lineHeight: z.number().optional(),
});

export const RectProps = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().min(1),
  height: z.number().min(1),
  fill: HexColor,
  radius: z.number().min(0).optional(),
  opacity: z.number().min(0).max(1).optional(),
});

export const CircleProps = z.object({
  x: z.number(),
  y: z.number(),
  radius: z.number().min(1),
  fill: HexColor,
  opacity: z.number().min(0).max(1).optional(),
});

export const ImageProps = z.object({
  src: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number().min(1),
  height: z.number().min(1),
  opacity: z.number().min(0).max(1).optional(),
  radius: z.number().min(0).optional(),
});

export interface GroupPropsType {
  x: number;
  y: number;
  elements?: SceneElementType[];
}

export const GroupProps: z.ZodType<GroupPropsType> = z.object({
  x: z.number(),
  y: z.number(),
  elements: z.lazy(() => z.array(SceneElement)).optional(),
});

export const ElementProps = z.union([
  TextProps,
  RectProps,
  CircleProps,
  ImageProps,
  GroupProps,
]);

// ── Animation types ──────────────────────────────────────────────────────

export const FadeParams = z.object({
  fromOpacity: z.number().min(0).max(1).optional().default(0),
  toOpacity: z.number().min(0).max(1).optional().default(1),
});

export const ZoomParams = z.object({
  fromScale: z.number().min(0).optional().default(0),
  toScale: z.number().min(0).optional().default(1),
});

export const SlideParams = z.object({
  direction: z.enum(['left', 'right', 'up', 'down']),
  distance: z.number().optional().default(200),
});

export const BounceParams = z.object({
  intensity: z.number().min(1).optional().default(1.2),
});

export const PopParams = z.object({
  fromScale: z.number().min(0).optional().default(0),
  overshoot: z.number().min(1).optional().default(1.3),
});

export const HighlightParams = z.object({
  color: HexColor.optional().default('#ffffff'),
});

export const TypewriterParams = z.object({
  charDelayFrames: z.number().int().min(1).optional().default(2),
});

export const AnimationParams = z.union([
  FadeParams,
  ZoomParams,
  SlideParams,
  BounceParams,
  PopParams,
  HighlightParams,
  TypewriterParams,
]);

export const Animation = z.object({
  type: z.enum(['fade', 'zoom', 'slide', 'bounce', 'pop', 'highlight', 'typewriter']),
  startFrame: FrameNum,
  durationFrames: DurationFrames,
  easing: Easing.optional().default('easeOut'),
  params: AnimationParams.optional().default({}),
});

// ── Subtitles ───────────────────────────────────────────────────────────

export const WordCue = z.object({
  text: z.string().min(1),
  startFrame: FrameNum,
  endFrame: FrameNum,
});

export const SubtitleCue = z.object({
  text: z.string().min(1),
  startFrame: FrameNum,
  endFrame: FrameNum,
  words: z.array(WordCue).optional(),
});

// ── Scene element ───────────────────────────────────────────────────────

export interface SceneElementType {
  type: 'text' | 'rect' | 'circle' | 'image' | 'group';
  props: any;
  animations: z.infer<typeof Animation>[];
}

export const SceneElement: z.ZodType<any> = z.lazy(() => z.object({
  type: z.enum(['text', 'rect', 'circle', 'image', 'group']),
  props: ElementProps,
  animations: z.array(Animation).optional().default([]),
}));

// ── Scene ───────────────────────────────────────────────────────────────

export const Scene = z.object({
  id: z.string().min(1),
  durationFrames: DurationFrames,
  background: HexColor.optional(),
  elements: z.array(SceneElement).min(1),
  subtitles: z.array(SubtitleCue).optional().default([]),
});

// ── Template hints ──────────────────────────────────────────────────────

export const TemplateHint = z.enum([
  'fade',
  'zoom',
  'slide',
  'bounce',
  'kinetic-typography',
  'word-highlight',
  'subtitle-pop',
  'cinematic-intro',
  'outro',
  'emoji-reaction',
]);

// ── Project meta ────────────────────────────────────────────────────────

export const ProjectMeta = z.object({
  title: z.string().max(100),
  fps: Fps.optional().default(30),
  width: PixelDim.optional().default(1920),
  height: PixelDim.optional().default(1080),
  durationFrames: FrameNum.optional(),  // computed from scenes; validated post-parse
  background: HexColor.optional().default('#000000'),
  audioUrl: z.string().url().optional().or(z.literal('')),
});

// ── Root schema ─────────────────────────────────────────────────────────

export const SceneJSONSchema = z
  .object({
    meta: ProjectMeta,
    scenes: z.array(Scene).min(1),
    templateHints: z.array(TemplateHint).optional().default([]),
  })
  .strict();

// ── Exported types ───────────────────────────────────────────────────────

export type SceneJSON = z.infer<typeof SceneJSONSchema>;
export type ProjectMetaType = z.infer<typeof ProjectMeta>;
export type SceneType = z.infer<typeof Scene>;
export type AnimationType = z.infer<typeof Animation>;
export type SubtitleCueType = z.infer<typeof SubtitleCue>;
export type WordCueType = z.infer<typeof WordCue>;
export type TemplateHintType = z.infer<typeof TemplateHint>;

/**
 * Validate + compute derived fields (meta.durationFrames = sum of scenes).
 * Returns the parsed SceneJSON or throws a detailed error.
 */
export function validateSceneJSON(raw: unknown): SceneJSON {
  const result = SceneJSONSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.map((i) => ({
      path: i.path.join('.'),
      message: i.message,
    }));
    throw new Error(`SceneJSON validation failed:\n${issues.map((i) => `  ${i.path}: ${i.message}`).join('\n')}`);
  }

  const data = result.data;

  // Compute total durationFrames
  const totalFrames = data.scenes.reduce((sum, s) => sum + s.durationFrames, 0);
  if (data.meta.durationFrames !== undefined && data.meta.durationFrames !== totalFrames) {
    throw new Error(
      `meta.durationFrames (${data.meta.durationFrames}) != sum of scenes (${totalFrames})`,
    );
  }
  data.meta.durationFrames = totalFrames;

  // Validate animation bounds within each scene
  for (const scene of data.scenes) {
    for (const el of scene.elements) {
      for (const anim of el.animations ?? []) {
        const end = anim.startFrame + anim.durationFrames;
        if (end > scene.durationFrames) {
          throw new Error(
            `Scene "${scene.id}": animation on element exceeds scene bounds ` +
              `(startFrame=${anim.startFrame} + durationFrames=${anim.durationFrames} = ${end} > ${scene.durationFrames})`,
          );
        }
      }
    }
    // Validate subtitle bounds
    for (const cue of scene.subtitles ?? []) {
      if (cue.endFrame > scene.durationFrames) {
        throw new Error(
          `Scene "${scene.id}": subtitle "${cue.text}" endFrame=${cue.endFrame} > scene duration=${scene.durationFrames}`,
        );
      }
    }
  }

  return data;
}
