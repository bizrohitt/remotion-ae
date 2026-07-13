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

  // Replace import
  content = content.replace(
    /import \{ SceneJSON \} from '@\/modules\/scene\/schema';/,
    "import { SceneJSON, AnimationType } from '@/modules/scene/schema';"
  );

  // Replace forEach
  content = content.replace(
    /element\.animations\.forEach\(\(anim: SceneJSON\['scenes'\]\[number\]\['elements'\]\[number\]\['animations'\]\[number\]\)\s*=>\s*\{/g,
    "(element.animations || []).forEach((anim: AnimationType) => {"
  );

  fs.writeFileSync(fullPath, content);
}
console.log('Done fixing templates');
