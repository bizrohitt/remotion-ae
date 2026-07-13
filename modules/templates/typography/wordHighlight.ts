import type { SceneJSON } from '@/modules/scene/schema';

/**
 * Word highlight template mapper - generates Motion Canvas TSX for karaoke-style word-by-word highlighting
 * @param scene The scene data from SceneJSON (includes subtitles)
 * @param meta Project meta (for fps, dimensions, etc.)
 * @returns TSX string for the scene
 */
export function wordHighlightTemplate(
  scene: SceneJSON['scenes'][number],
  meta: SceneJSON['meta']
): string {
  const fps = meta.fps;
  
  // Helper to convert frames to seconds
  const framesToSeconds = (frames: number) => frames / fps;
  
  // Default subtitle style (can be overridden by scene props? but subtitles don't have props)
  const baseY = 300; // below center as per subtitles skill
  const fontSize = 48; // default font size for subtitles
  const spaceWidth = fontSize * 0.2; // space between words
  const charWidthFactor = 0.6; // approximate width factor per character
  const inactiveColor = '#666666';
  const activeColor = '#f3303f'; // from subtitles skill
  
  // Generate element declarations
  const elementDecls: string[] = [];
  const elementAdds: string[] = [];
  const animations: string[] = [];
  
    let wordIndex = 0; // global word index across all cues for unique IDs
   
    // Process each subtitle cue
    scene.subtitles.forEach((cue, cueIndex) => {
      // Skip if no words
      if (!cue.words || cue.words.length === 0) {
        // Fallback: treat whole cue as a single word? Or skip.
        // We'll just skip for simplicity.
        return;
      }
      const words = cue.words!;
      // Calculate total width of the line for background rect
      let lineWidth = 0;
      words.forEach((word, wordIdx) => {
        const wordWidth = fontSize * charWidthFactor * word.text.length;
        lineWidth += wordWidth + (wordIdx < words.length - 1 ? spaceWidth : 0);
      });
     
      // Background rect for the whole line (optional, for readability)
      const lineBgRefId = `lineBg${cueIndex}`;
      const lineBgDecl = `const ${lineBgRefId} = createRef<Rect>();`;
      const lineBgX = -lineWidth / 2; // center aligned
      const lineBgY = baseY - fontSize * 0.5; // approximate baseline adjustment
      const lineBgAdd = `view.add(<Rect ref={${lineBgRefId}} x={${lineBgX}} y={${lineBgY}} width={${lineWidth}} height={${fontSize * 1.2}} fill={"#000000"} opacity={0.4} />);`;
      elementDecls.push(lineBgDecl);
      elementAdds.push(lineBgAdd);
     
      // Process each word in the cue
      let runningX = -lineWidth / 2; // start at left edge
      words.forEach((word, wordIdx) => {
        const wordWidth = fontSize * charWidthFactor * word.text.length;
        const wordX = runningX;
        const wordY = baseY;
        const wordRefId = `word${wordIndex}`;
       
        // Text element for the word
        const wordDecl = `const ${wordRefId} = createRef<Text>();`;
        const wordAdd = `view.add(<Text ref={${wordRefId}} x={${wordX}} y={${wordY}} fontSize={${fontSize}} fill={${JSON.stringify(inactiveColor)}} >${word.text}</Text>);`;
       
        // Highlight animation: change fill from inactive to active during word's time
        const startSec = framesToSeconds(word.startFrame);
        const endSec = framesToSeconds(word.endFrame);
        const durSec = endSec - startSec;
       
        // We'll animate fill color directly (instant change at start, then hold, then change back?)
        // Actually we want: at startFrame, change to active; at endFrame, change back to inactive.
        // We can do two animations: to active at start, to inactive at end.
        // But we can also use a single animation with keyframes? Not supported.
        // We'll do two separate animations with delays.
        // First: to active at startFrame
        // Second: to inactive at endFrame
       
        elementDecls.push(wordDecl);
        elementAdds.push(wordAdd);
       
        // Activate color at startFrame
        if (startSec > 0) {
          animations.push(`yield* waitFor(${startSec});`);
        }
        animations.push(`yield* ${wordRefId}().fill(${JSON.stringify(activeColor)});`); // instant change
       
        // Hold active color until endFrame (already done by waiting)
        // Then change back to inactive at endFrame
        const holdDuration = endSec - startSec;
        if (holdDuration > 0) {
          animations.push(`yield* waitFor(${holdDuration});`);
        }
        animations.push(`yield* ${wordRefId}().fill(${JSON.stringify(inactiveColor)});`); // instant change back
       
        // Update runningX for next word
        runningX += wordWidth + spaceWidth;
        wordIndex++;
      });
    });
  
  // Handle background (scene or project)
  const bgColor = scene.background || meta.background;
  let bgDecl = '';
  let bgAdd = '';
  if (bgColor) {
    bgDecl = 'const bgRef = createRef<Rect>();';
    bgAdd = `view.add(<Rect ref={bgRef} x={0} y={0} width={${meta.width}} height={${meta.height}} fill={${JSON.stringify(bgColor)}} />);`;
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