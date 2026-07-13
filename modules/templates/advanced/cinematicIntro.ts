import type { SceneJSON, AnimationType } from '@/modules/scene/schema';

/**
 * Cinematic intro template mapper - generates Motion Canvas TSX for cinematic-style title intro
 * @param scene The scene data from SceneJSON
 * @param meta Project meta (for fps, dimensions, etc.)
 * @returns TSX string for the scene
 */
export function cinematicIntroTemplate(
  scene: SceneJSON['scenes'][number],
  meta: SceneJSON['meta']
): string {
  const fps = meta.fps;
  
  // Helper to convert frames to seconds
  const framesToSeconds = (frames: number) => frames / fps;
  
  // Generate element declarations
  const elementDecls: string[] = [];
  const elementAdds: string[] = [];
  const animations: string[] = [];
  
  // Process each element from scene.elements (we expect at least one text element for title)
  scene.elements.forEach((element, elementIndex) => {
    const id = `${element.type}${elementIndex}`;
    const ref = `${id}Ref`;
    
    // Create ref declaration with proper typing based on element type
    let decl = '';
    let jsx = `<${element.type.charAt(0).toUpperCase() + element.type.slice(1)} ref={${ref}} `;
    
    // Add props based on element type and create typed ref
    switch (element.type) {
      case 'text':
        decl = `const ${ref} = createRef<Text>();`;
        jsx += `x="${element.props.x}" y="${element.props.y}" `;
        jsx += `fontSize="${element.props.fontSize}" fill="${element.props.fill}" `;
        if (element.props.fontFamily) jsx += `fontFamily="${element.props.fontFamily}" `;
        if (element.props.fontWeight) jsx += `fontWeight="${element.props.fontWeight}" `;
        if (element.props.textAlign) jsx += `textAlign="${element.props.textAlign}" `;
        if (element.props.lineHeight) jsx += `lineHeight="${element.props.lineHeight}" `;
        jsx += `>${element.props.text}</${element.type.charAt(0).toUpperCase() + element.type.slice(1)}>`;
        break;
        
      case 'rect':
        decl = `const ${ref} = createRef<Rect>();`;
        jsx += `x="${element.props.x}" y="${element.props.y}" `;
        jsx += `width="${element.props.width}" height="${element.props.height}" `;
        jsx += `fill="${element.props.fill}" `;
        if (element.props.radius) jsx += `radius="${element.props.radius}" `;
        if (element.props.opacity !== undefined) jsx += `opacity="${element.props.opacity}" `;
        jsx += '/>';
        break;
        
      case 'circle':
        decl = `const ${ref} = createRef<Circle>();`;
        jsx += `x="${element.props.x}" y="${element.props.y}" `;
        jsx += `radius="${element.props.radius}" fill="${element.props.fill}" `;
        if (element.props.opacity !== undefined) jsx += `opacity="${element.props.opacity}" `;
        jsx += '/>';
        break;
        
      case 'image':
        decl = `const ${ref} = createRef<Image>();`;
        jsx += `src="${element.props.src}" `;
        jsx += `x="${element.props.x}" y="${element.props.y}" `;
        jsx += `width="${element.props.width}" height="${element.props.height}" `;
        if (element.props.opacity !== undefined) jsx += `opacity="${element.props.opacity}" `;
        if (element.props.radius) jsx += `radius="${element.props.radius}" `;
        jsx += '/>';
        break;
        
      case 'group':
        decl = `const ${ref} = createRef<Node>();`;
        jsx += `x="${element.props.x}" y="${element.props.y}" `;
        jsx += `>`;
        // For simplicity, skipping nested elements in groups for now
        jsx += `</${element.type.charAt(0).toUpperCase() + element.type.slice(1)}>`;
        break;
    }
    
    elementDecls.push(decl);
    elementAdds.push(`view.add(${jsx});`);
    
    // Process animations for cinematic intro: typically fade + zoom
    (element.animations || []).forEach((anim: AnimationType) => {
      const startSec = framesToSeconds(anim.startFrame);
      const durSec = framesToSeconds(anim.durationFrames);
      const easing = anim.easing || 'linear';
      
      let animCode = '';
      switch (anim.type) {
        case 'fade':
          if ('fromOpacity' in anim.params && 'toOpacity' in anim.params) {
            const fromOpacity = anim.params.fromOpacity;
            const toOpacity = anim.params.toOpacity;
            animCode = `${ref}().opacity(${fromOpacity}).to(${toOpacity}, ${durSec}, ${JSON.stringify(easing)})`;
          }
          break;
          
        case 'zoom':
          if ('fromScale' in anim.params && 'toScale' in anim.params) {
            const fromScale = anim.params.fromScale;
            const toScale = anim.params.toScale;
            // Cinematic zoom often starts very small and grows large
            animCode = `${ref}().scale(${fromScale}).to(${toScale}, ${durSec}, ${JSON.stringify(easing)})`;
          }
          break;
          
        default:
          // For other animations, we'll still support them if params exist
          if (anim.type === 'slide') {
            if ('distance' in anim.params && 'direction' in anim.params) {
              const distance = anim.params.distance ?? 200;
              let offsetX = 0, offsetY = 0;
              switch (anim.params.direction) {
                case 'left': offsetX = -distance; break;
                case 'right': offsetX = distance; break;
                case 'up': offsetY = -distance; break;
                case 'down': offsetY = distance; break;
              }
              animCode = `${ref}().position().add({x: ${offsetX}, y: ${offsetY}}).to({x: 0, y: 0}, ${durSec}, ${JSON.stringify(easing)})`;
            }
          } else if (anim.type === 'bounce') {
            if ('intensity' in anim.params) {
              const intensity = anim.params.intensity ?? 1.2;
              const halfDuration = durSec / 2;
              animCode = `${ref}().scale(1).to(${intensity}, ${halfDuration}, ${JSON.stringify(easing)}).to(1, ${halfDuration}, ${JSON.stringify(easing)})`;
            }
          } else if (anim.type === 'pop') {
            if ('fromScale' in anim.params && 'overshoot' in anim.params) {
              const fromScale = anim.params.fromScale ?? 0;
              const overshoot = anim.params.overshoot ?? 1.3;
              const settle = 1.0;
              animCode = `${ref}().scale(${fromScale}).to(${overshoot}, ${durSec * 0.7}, ${JSON.stringify(easing)}).to(${settle}, ${durSec * 0.3}, ${JSON.stringify(easing)})`;
            }
          } else if (anim.type === 'highlight') {
            if ('color' in anim.params) {
              const color = anim.params.color ?? '#ffffff';
              animCode = `${ref}().fill(${JSON.stringify(color)})`; // instant change
            }
          } else if (anim.type === 'typewriter') {
            if ('charDelayFrames' in anim.params) {
              const charDelayFrames = anim.params.charDelayFrames ?? 2;
              const charDelaySec = framesToSeconds(charDelayFrames);
              animCode = `${ref}().opacity(0).to(1, ${durSec}, ${JSON.stringify(easing)})`; // simplified
            }
          }
          // If none matched or missing params, skip
          if (!animCode) return;
      }
      
      if (animCode) {
        // Add delay if needed
        if (startSec > 0) {
          animations.push(`yield* waitFor(${startSec});`);
        }
        animations.push(`yield* ${animCode};`);
      }
    });
  });
  
  // Optional: process subtitles for a subtitle line below main title
  // We'll treat the first subtitle cue as a subtitle line
  if (scene.subtitles.length > 0) {
    const cue = scene.subtitles[0];
    // Approximate width
    const fontSize = 36; // smaller than main title
    const textWidth = fontSize * 0.6 * cue.text.length;
    const subtitleRefId = `subtitleText0`;
    const subtitleDecl = `const ${subtitleRefId} = createRef<Text>();`;
    const subtitleX = -textWidth / 2;
    const subtitleY = 200; // above center? actually below main title; we'll put at y = 100 (adjustable)
    const subtitleAdd = `view.add(<Text ref={${subtitleRefId}} x={${subtitleX}} y={${subtitleY}} fontSize={${fontSize}} fill={${JSON.stringify("#cccccc")}} >${cue.text}</Text>);`;
    elementDecls.push(subtitleDecl);
    elementAdds.push(subtitleAdd);
    
    // Fade in subtitle slightly after main title
    const startSec = framesToSeconds(cue.startFrame);
    const endSec = framesToSeconds(cue.endFrame);
    const durSec = endSec - startSec;
    if (startSec > 0) {
      animations.push(`yield* waitFor(${startSec});`);
    }
    animations.push(`yield* ${subtitleRefId}().opacity(0).to(1, 0.5, "easeOut");`);
    // Hold until end
    if (durSec > 0.5) {
      animations.push(`yield* waitFor(${durSec - 0.5});`);
    }
    animations.push(`yield* ${subtitleRefId}().opacity(1).to(0, 0.5, "easeIn");`);
  }
  
  // Handle background (scene or project) - cinematic often dark background
  const bgColor = scene.background || meta.background || '#000000';
  let bgDecl = '';
  let bgAdd = '';
  if (bgColor) {
    bgDecl = `const bgRef = createRef<Rect>();`;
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