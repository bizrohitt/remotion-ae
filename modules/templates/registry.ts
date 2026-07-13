// Template registry - maps template names to mapper functions
import { fadeTemplate } from './base/fadeTemplate';
import { zoomTemplate } from './base/zoomTemplate';
import { slideTemplate } from './base/slideTemplate';
import { bounceTemplate } from './base/bounceTemplate';
import { kineticTypographyTemplate } from './typography/kineticTypography';
import { wordHighlightTemplate } from './typography/wordHighlight';
import { subtitlePopTemplate } from './typography/subtitlePop';
import { cinematicIntroTemplate } from './advanced/cinematicIntro';
import { outroTemplate } from './advanced/outroTemplate';
import { emojiReactionTemplate } from './advanced/emojiReaction';

export const templateRegistry = {
  fade: fadeTemplate,
  zoom: zoomTemplate,
  slide: slideTemplate,
  bounce: bounceTemplate,
  'kinetic-typography': kineticTypographyTemplate,
  'word-highlight': wordHighlightTemplate,
  'subtitle-pop': subtitlePopTemplate,
  'cinematic-intro': cinematicIntroTemplate,
  outro: outroTemplate,
  'emoji-reaction': emojiReactionTemplate,
};