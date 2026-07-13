import type { SceneJSON } from '@/modules/scene/schema';

/**
 * Subtitle pop template mapper - generates Motion Canvas TSX for standard animated captions with pop effect
 *
 * Supports both cue-level animations (pops entire subtitle) and word-level animations
 * (pops each word sequentially if word timing is available).
 *
 * @param scene The scene data from SceneJSON (includes subtitles and optional word timing)
 * @param meta Project meta (for fps, dimensions, etc.)
 * @returns TSX string for the scene
 */
export function subtitlePopTemplate(
  scene: SceneJSON['scenes'][number],
  meta: SceneJSON['meta']
): string {
  const fps = meta.fps;

  // Helper to convert frames to seconds
  const framesToSeconds = (frames: number) => frames / fps;

  // Default subtitle style
  const baseY = 300; // below center
  const fontSize = 48;
  const paddingX = 20; // horizontal padding for background rect
  const paddingY = 10; // vertical padding for background rect
  const textColor = '#ffffff';
  const bgColor = '#000000';
  const bgOpacity = 0.6;

  // Generate element declarations
  const elementDecls: string[] = [];
  const elementAdds: string[] = [];
  const animations: string[] = [];

  // Process each subtitle cue
  scene.subtitles.forEach((cue, cueIndex) => {
    // Check if we have word-level timing
    const hasWordTiming = cue.words && cue.words.length > 0;

    if (hasWordTiming) {
      // Word-level animation: pop each word sequentially
      const words = cue.words!;
      let runningX = 0;

      // Calculate total width for centering
      let totalWidth = 0;
      words.forEach((word, idx) => {
        const wordWidth = fontSize * 0.6 * word.text.length;
        totalWidth += wordWidth + (idx < words.length - 1 ? fontSize * 0.2 : 0); // space between words
      });

      // Animate each word
      words.forEach((word, wordIdx) => {
        const wordWidth = fontSize * 0.6 * word.text.length;
        const wordX = runningX - totalWidth / 2; // center the entire line
        const wordY = baseY;

        const textRefId = `wordText${cueIndex}_${wordIdx}`;
        const bgRefId = `wordBg${cueIndex}_${wordIdx}`;

        // Background rect for word
        const rectWidth = wordWidth + 2 * paddingX;
        const rectHeight = fontSize + 2 * paddingY;

        const bgDecl = `const ${bgRefId} = createRef<Rect>();`;
        const bgX = wordX - paddingX;
        const bgY = wordY - fontSize * 0.5 - paddingY;
        const bgAdd = `view.add(<Rect ref={${bgRefId}} x={${bgX}} y={${bgY}} width={${rectWidth}} height={${rectHeight}} fill={${JSON.stringify(bgColor)}} opacity={${bgOpacity}} />);`;

        // Text element
        const textDecl = `const ${textRefId} = createRef<Text>();`;
        const textAdd = `view.add(<Text ref={${textRefId}} x={${wordX}} y={${wordY}} fontSize={${fontSize}} fill={${JSON.stringify(textColor)}} >${word.text}</Text>);`;

        elementDecls.push(bgDecl, textDecl);
        elementAdds.push(bgAdd, textAdd);

        // Pop animation for this word
        const startSec = framesToSeconds(word.startFrame);
        const endSec = framesToSeconds(word.endFrame);
        const popDuration = 0.2; // seconds for pop effect
        const fadeDuration = 0.15; // seconds for fade

        // Fade in BG
        if (startSec > 0) {
          animations.push(`yield* waitFor(${startSec});`);
        }
        animations.push(`yield* ${bgRefId}().opacity(0).to(${bgOpacity}, ${fadeDuration}, "easeOut");`);

        // Pop effect: scale 0.8 -> 1.1 -> 1.0
        animations.push(`yield* ${bgRefId}().scale(0.8).to(1.1, ${popDuration * 0.6}, "easeOut").to(1.0, ${popDuration * 0.4}, "easeOut");`);

        // Text fade in
        animations.push(`yield* ${textRefId}().opacity(0).to(1, ${fadeDuration}, "easeOut");`);

        // Hold and fade out
        const holdDuration = endSec - startSec - fadeDuration - popDuration;
        if (holdDuration > 0) {
          animations.push(`yield* waitFor(${holdDuration});`);
        }
        animations.push(`yield* ${bgRefId}().opacity(${bgOpacity}).to(0, ${fadeDuration}, "easeIn");`);
        animations.push(`yield* ${textRefId}().opacity(1).to(0, ${fadeDuration}, "easeIn");`);

        // Update running position for next word
        runningX += wordWidth + fontSize * 0.2; // space between words
      });
    } else {
      // Fallback: cue-level animation (treat whole cue as one unit)
      // Approximate width of the text
      const textWidth = fontSize * 0.6 * cue.text.length;
      const rectWidth = textWidth + 2 * paddingX;
      const rectHeight = fontSize + 2 * paddingY;

      const textRefId = `subtitleText${cueIndex}`;
      const bgRefId = `subtitleBg${cueIndex}`;

      // Text element
      const textDecl = `const ${textRefId} = createRef<Text>();`;
      const textX = -textWidth / 2;
      const textY = baseY;
      const textAdd = `view.add(<Text ref={${textRefId}} x={${textX}} y={${textY}} fontSize={${fontSize}} fill={${JSON.stringify(textColor)}} >${cue.text}</Text>);`;

      // Background rect
      const bgDecl = `const ${bgRefId} = createRef<Rect>();`;
      const bgX = -rectWidth / 2;
      const bgY = baseY - fontSize * 0.5 - paddingY;
      const bgAdd = `view.add(<Rect ref={${bgRefId}} x={${bgX}} y={${bgY}} width={${rectWidth}} height={${rectHeight}} fill={${JSON.stringify(bgColor)}} opacity={${bgOpacity}} />);`;

      elementDecls.push(textDecl, bgDecl);
      elementAdds.push(textAdd, bgAdd);

      // Pop and fade animation
      const startSec = framesToSeconds(cue.startFrame);
      const endSec = framesToSeconds(cue.endFrame);
      const totalDur = endSec - startSec;
      const popDuration = 0.3; // seconds for pop effect
      const fadeDuration = 0.3; // seconds for fade in/out

      // Fade in from 0 to bgOpacity at start
      if (startSec > 0) {
        animations.push(`yield* waitFor(${startSec});`);
      }
      animations.push(`yield* ${bgRefId}().opacity(0).to(${bgOpacity}, ${fadeDuration}, "easeOut");`);

      // Pop: scale from 0.8 to 1.1 to 1.0
      animations.push(`yield* ${bgRefId}().scale(0.9).to(1.1, ${popDuration * 0.5}, "easeOut").to(1.0, ${popDuration * 0.5}, "easeOut");`);

      // Hold until near end, then fade out
      const holdStart = startSec + fadeDuration + popDuration;
      const holdEnd = endSec - fadeDuration;
      if (holdEnd > holdStart) {
        const holdTime = holdEnd - holdStart;
        animations.push(`yield* waitFor(${holdTime});`);
      }
      // Fade out
      animations.push(`yield* ${bgRefId}().opacity(${bgOpacity}).to(0, ${fadeDuration}, "easeIn");`);

      // Also animate text opacity to match
      if (startSec > 0) {
        animations.push(`yield* waitFor(${startSec});`);
      }
      animations.push(`yield* ${textRefId}().opacity(0).to(1, ${fadeDuration}, "easeOut");`);

      if (holdEnd > holdStart) {
        const holdTime = holdEnd - holdStart;
        animations.push(`yield* waitFor(${holdTime});`);
      }
      animations.push(`yield* ${textRefId}().opacity(1).to(0, ${fadeDuration}, "easeIn");`);
    }
  });

  // Handle background (scene or project)
  const bgColorScene = scene.background || meta.background;
  let bgDecl = '';
  let bgAdd = '';
  if (bgColorScene) {
    bgDecl = 'const bgRef = createRef<Rect>();';
    bgAdd = `view.add(<Rect ref={bgRef} x={0} y={0} width={${meta.width}} height={${meta.height}} fill={${JSON.stringify(bgColorScene)}} />);`;
    elementDecls.unshift(bgDecl);
    elementAdds.unshift(bgAdd);
  }

  // Build the final TSX
  return `import { Rect, Circle, Text, Image, Node, makeScene2D } from '@motion-canvas/2d';
import { createRef, easeIn, easeOut, easeInOut, linear, waitFor } from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  ${elementDecls.join('\n  ')}

  ${elementAdds.join('\n  ')}

  // Wait for elements to be ready
  yield* waitFor(0);

  ${animations.join('\n  ')}
});`;
}