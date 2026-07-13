/**
 * Default values for a SceneJSON project.
 *
 * Used when the AI omits optional fields or when creating
 * blank projects in the UI.
 */
import type { SceneJSON, ProjectMetaType, SceneType } from './schema';

/** Default project metadata. */
export const defaultMeta: ProjectMetaType = {
  title: 'Untitled Project',
  fps: 30,
  width: 1920,
  height: 1080,
  durationFrames: 0, // computed from scenes
  background: '#000000',
};

/** Create a blank SceneJSON with one empty scene. */
export function createBlankSceneJSON(title = 'Untitled Project'): SceneJSON {
  const scene: SceneType = {
    id: 'scene-1',
    durationFrames: 90, // 3 seconds at 30fps
    background: '#0a0a1a',
    elements: [
      {
        type: 'text',
        props: {
          text: 'Your text here',
          x: 0,
          y: 0,
          fontSize: 80,
          fill: '#ffffff',
        },
        animations: [
          {
            type: 'fade',
            startFrame: 0,
            durationFrames: 30,
            easing: 'easeOut',
            params: { fromOpacity: 0, toOpacity: 1 },
          },
        ],
      },
    ],
    subtitles: [],
  };

  return {
    meta: { ...defaultMeta, title },
    scenes: [scene],
    templateHints: ['fade'],
  };
}

/** Resolution presets keyed by common use case. */
export const RESOLUTION_PRESETS = {
  youtube: { width: 1920, height: 1080, fps: 30 as const },
  youtube_60: { width: 1920, height: 1080, fps: 60 as const },
  instagram_reels: { width: 1080, height: 1920, fps: 30 as const },
  instagram_post: { width: 1080, height: 1080, fps: 30 as const },
  cinematic: { width: 1920, height: 1080, fps: 24 as const },
  thumbnail: { width: 1280, height: 720, fps: 15 as const },
} as const;

export type ResolutionPreset = keyof typeof RESOLUTION_PRESETS;
