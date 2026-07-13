const fs = require('fs');
const path = require('path');

const templates = [
  'advanced/cinematicIntro.ts',
  'advanced/emojiReaction.ts',
  'advanced/outroTemplate.ts',
  'base/bounceTemplate.ts',
  'base/fadeTemplate.ts',
  'base/slideTemplate.ts',
  'base/zoomTemplate.ts',
  'typography/kineticTypography.ts',
];

const basePath = path.join(__dirname, '../modules/templates');

for (const file of templates) {
  const fullPath = path.join(basePath, file);
  let content = fs.readFileSync(fullPath, 'utf8');

  // Fix import
  content = content.replace(
    /import \{ SceneJSON \} from '@\/modules\/scene\/schema';/,
    "import { SceneJSON, AnimationType } from '@/modules/scene/schema';"
  );
  
  // Also check if we missed replacing the previous one
  if (!content.includes('AnimationType } from')) {
    content = content.replace(
      /import type \{ SceneJSON \} from '@\/modules\/scene\/schema';/,
      "import type { SceneJSON, AnimationType } from '@/modules/scene/schema';"
    );
  }

  fs.writeFileSync(fullPath, content);
}
console.log('Fixed AnimationType imports');
