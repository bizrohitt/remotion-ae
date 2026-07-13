// Test scene compiler with subtitles and wordHighlight template
import { compileSceneJSON } from './modules/templates/sceneCompiler';
import type { SceneJSON } from '@/modules/scene/schema';

// Create a test SceneJSON with subtitles
const testSceneJSON: SceneJSON = {
  meta: {
    title: 'Subtitle Test',
    fps: 30,
    width: 1920,
    height: 1080,
    background: '#000000'
  },
  scenes: [
    {
      id: 'subtitle-scene-1',
      durationFrames: 180, // 6 seconds at 30fps
      background: '#000000',
      elements: [
        {
          type: 'text',
          props: {
            text: 'Karaoke Time',
            x: 0,
            y: -100, // above center
            fontSize: 60,
            fill: '#ffffff'
          },
          animations: [] // no animation on main title, but we could add fade-in
        }
      ],
      subtitles: [
        {
          text: 'We are the champions',
          startFrame: 30, // start at 1 second
          endFrame: 150,  // end at 5 seconds
          words: [
            { text: 'We', startFrame: 30, endFrame: 45 },
            { text: 'are', startFrame: 45, endFrame: 60 },
            { text: 'the', startFrame: 60, endFrame: 75 },
            { text: 'champions', startFrame: 75, endFrame: 150 }
          ]
        }
      ]
    }
  ],
  templateHints: ['word-highlight'],
};

try {
  console.log('Testing scene compiler with subtitles...');
  compileSceneJSON(testSceneJSON);
  console.log('✅ Scene compilation successful!');
  
  // Also check the generated file
  const fs = require('fs');
  const path = require('path');
  const generatedPath = path.join(process.cwd(), 'mc-project/src/scenes/generated/subtitle-scene-1.tsx');
  if (fs.existsSync(generatedPath)) {
    console.log('Generated file exists.');
    const content = fs.readFileSync(generatedPath, 'utf8');
    console.log('First 500 chars of generated file:\\n' + content.substring(0, 500));
  } else {
    console.log('❌ Generated file not found.');
  }
} catch (error) {
  console.error('❌ Scene compilation failed:', error);
  process.exit(1);
}