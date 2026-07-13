import type { SceneJSON, AnimationType } from '@/modules/scene/schema';

/**
 * Emoji reaction template mapper - generates Motion Canvas TSX for emoji reactions with pop/bounce animations
 * @param scene The scene data from SceneJSON
 * @param meta Project meta (for fps, dimensions, etc.)
 * @returns TSX string for the scene
 */
export function emojiReactionTemplate(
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
  
  // Process each element
  scene.elements.forEach((element, index) => {
    const id = `${element.type}${index}`;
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
    
    // Process animations for emoji reaction: emphasize pop and bounce
    scene.elements.forEach((element, index) => {
      const id = `${element.type}${index}`;
      const ref = `${id}Ref`;
      
      (element.animations || []).forEach((anim: AnimationType) => {
        const startSec = framesToSeconds(anim.startFrame);
        const durSec = framesToSeconds(anim.durationFrames);
        const easing = anim.easing || 'linear';
        
        let animCode = '';
        switch (anim.type) {
          case 'pop':
            if ('fromScale' in anim.params && 'overshoot' in anim.params) {
              const fromScale = anim.params.fromScale ?? 0;
              const overshoot = anim.params.overshoot ?? 1.3;
              const settle = 1.0;
              // Pop: fromScale -> overshoot -> settle
              animCode = `${ref}().scale(${fromScale}).to(${overshoot}, ${durSec * 0.6}, ${JSON.stringify(easing)}).to(${settle}, ${durSec * 0.4}, ${JSON.stringify(easing)})`;
            }
            break;
            
          case 'bounce':
            if ('intensity' in anim.params) {
              const intensity = anim.params.intensity ?? 1.2;
              // Bounce: scale from 1 to intensity and back to 1 (or from 0?)
              // We'll do a bounce in: from 0 to 1 with bounce
              const fromScale = 0;
              const toScale = 1;
              // Approximate bounce with two scales: to intensity then settle
              animCode = `${ref}().scale(${fromScale}).to(${intensity}, ${durSec * 0.5}, ${JSON.stringify(easing)}).to(${toScale}, ${durSec * 0.5}, ${JSON.stringify(easing)})`;
            }
            break;
            
          case 'fade':
            if ('fromOpacity' in anim.params && 'toOpacity' in anim.params) {
              const fromOpacity = anim.params.fromOpacity;
              const toOpacity = anim.params.toOpacity;
              animCode = `${ref}().opacity(${fromOpacity}).to(${toOpacity}, ${durSec}, ${JSON.stringify(easing)})`;
            }
            break;
            
          case 'zoom':
            if ('fromScale' in anim.params && 'toScale' in anim.params) {
              const fromScale = anim.params.fromScale ?? 0;
              const toScale = anim.params.toScale ?? 1;
              animCode = `${ref}().scale(${fromScale}).to(${toScale}, ${durSec}, ${JSON.stringify(easing)})`;
            }
            break;
            
          case 'slide': {
            if ('distance' in anim.params && 'direction' in anim.params) {
              const distance = anim.params.distance ?? 200;
              let offsetX = 0, offsetY = 0;
              switch (anim.params.direction) {
                case 'left': offsetX = -distance; break;
                case 'right': offsetX = distance; break;
                case 'up': offsetY = -distance; break;
                case 'down': offsetY = distance; break;
              }
              // Slide in from offset to center
              animCode = `${ref}().position().add({x: ${offsetX}, y: ${offsetY}}).to({x: 0, y: 0}, ${durSec}, ${JSON.stringify(easing)})`;
            }
            break;
          }
              
          case 'highlight':
            if ('color' in anim.params) {
              const color = anim.params.color ?? '#ffffff';
              animCode = `${ref}().fill(${JSON.stringify(color)})`; // instant change
            }
            break;
            
            case 'typewriter':
              if ('charDelayFrames' in anim.params) {
                const charDelayFrames = anim.params.charDelayFrames ?? 2;
                const charDelaySec = framesToSeconds(charDelayFrames);
                animCode = `${ref}().opacity(0).to(1, ${durSec}, ${JSON.stringify(easing)})`; // simplified
              }
              break;
            
            default:
              // For unsupported animations in emoji reaction template, we'll skip
              return;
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
    });
  
  // Handle background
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