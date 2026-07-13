/**
 * Prompt builder — assembles the system prompt from master_prompt.md +
 * skill files + scene_schema.md.
 *
 * The AI receives:
 *   system = master_prompt + skills + scene_schema (output spec)
 *   user   = the user's natural-language prompt
 *
 * Skills are loaded from /skills/*.skill.md at build time (read from disk
 * on first call, cached in memory after that).
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { SkillId } from './types';
import { scopedLogger } from '@/lib/logger';
import { PROJECT_ROOT } from '@/lib/paths';

const log = scopedLogger('prompt-builder');

/** Cache of skill file contents (read once, kept in memory). */
const skillCache = new Map<string, string | null>();

/** Map from skill ID to its file path. */
const SKILL_FILES: Record<SkillId, string> = {
  animation: 'skills/animation.skill.md',
  subtitles: 'skills/subtitles.skill.md',
  motioncanvas: 'skills/motioncanvas.skill.md',
  rendering: 'skills/rendering.skill.md',
  prompt_engineering: 'skills/prompt_engineering.skill.md',
};

/** Paths to always-included reference docs. */
const MASTER_PROMPT_PATH = 'prompts/master_prompt.md';
const SCENE_SCHEMA_PATH = 'prompts/scene_schema.md';

/**
 * Read a text file from the project root. Returns null if not found.
 * Results are cached after first read.
 */
async function readProjectFile(relativePath: string): Promise<string | null> {
  if (skillCache.has(relativePath)) return skillCache.get(relativePath) ?? null;
  try {
    const content = await readFile(path.resolve(PROJECT_ROOT, relativePath), 'utf-8');
    skillCache.set(relativePath, content);
    return content;
  } catch {
    log.warn(`File not found: ${relativePath}`);
    skillCache.set(relativePath, null);
    return null;
  }
}

/**
 * Build the complete system prompt.
 *
 * @param skills - Which skill files to include. All skills are loaded by default.
 * @returns The assembled system prompt string.
 */
export async function buildSystemPrompt(skills: SkillId[] = Object.keys(SKILL_FILES) as SkillId[]): Promise<string> {
  const sections: string[] = [];

  // 1. Master prompt (always)
  const master = await readProjectFile(MASTER_PROMPT_PATH);
  if (master) sections.push(master);

  // 2. Skill files
  for (const skill of skills) {
    const filePath = SKILL_FILES[skill];
    const content = await readProjectFile(filePath);
    if (content) {
      sections.push(`\n--- SKILL: ${skill.toUpperCase()} ---\n${content}`);
    }
  }

  // 3. Scene schema (always, as the "output spec")
  const schema = await readProjectFile(SCENE_SCHEMA_PATH);
  if (schema) {
    sections.push(`\n--- OUTPUT SPEC: SCENEJSON SCHEMA ---\n${schema}`);
  }

  const result = sections.join('\n\n');
  log.debug(`System prompt assembled (${result.length} chars, ${skills.length} skills)`);
  return result;
}

/**
 * Clear the skill cache. Useful for hot-reload during development.
 */
export function clearPromptCache(): void {
  skillCache.clear();
}
