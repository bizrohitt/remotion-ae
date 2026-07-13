import { scopedLogger } from '@/lib/logger';
import type { SceneJSON } from '@/modules/scene/schema';
import { SceneJSONSchema } from '@/modules/scene/schema';
import { uid } from '@/lib/id';

const log = scopedLogger('projectStore');

export interface ProjectMetadata {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedProject {
  meta: ProjectMetadata;
  scene: SceneJSON;
}

const INDEX_KEY = 'motion-graphics-projects-index';
const PROJECT_PREFIX = 'motion-graphics-project-';

/**
 * Get all project metadata from local storage.
 */
export function listProjects(): ProjectMetadata[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ProjectMetadata[];
  } catch (err) {
    log.error('Failed to list projects', { error: String(err) });
    return [];
  }
}

/**
 * Save a project to local storage.
 * If id is not provided, a new project is created and the new ID is returned.
 */
export function saveProject(
  scene: SceneJSON,
  title: string,
  id?: string
): string {
  if (typeof window === 'undefined') {
    throw new Error('localStorage is not available on the server');
  }

  const projectId = id || uid('proj');
  const now = new Date().toISOString();

  // 1. Get or create metadata
  let index = listProjects();
  let existingMeta = index.find((p) => p.id === projectId);

  const meta: ProjectMetadata = {
    id: projectId,
    title,
    createdAt: existingMeta ? existingMeta.createdAt : now,
    updatedAt: now,
  };

  // 2. Update index
  if (existingMeta) {
    index = index.map((p) => (p.id === projectId ? meta : p));
  } else {
    index.push(meta);
  }

  // 3. Save to localStorage
  try {
    localStorage.setItem(INDEX_KEY, JSON.stringify(index));
    const fullProject: SavedProject = { meta, scene };
    localStorage.setItem(
      `${PROJECT_PREFIX}${projectId}`,
      JSON.stringify(fullProject)
    );
    log.info('Project saved', { id: projectId, title });
    return projectId;
  } catch (err) {
    log.error('Failed to save project', { id: projectId, error: String(err) });
    throw new Error('Failed to save project');
  }
}

/**
 * Load a project from local storage.
 */
export function getProject(id: string): SavedProject | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(`${PROJECT_PREFIX}${id}`);
    if (!raw) return null;

    const data = JSON.parse(raw);
    if (!data.meta || !data.scene) return null;

    // Validate scene data structure
    const validScene = SceneJSONSchema.parse(data.scene);
    return {
      meta: data.meta,
      scene: validScene,
    };
  } catch (err) {
    log.error('Failed to load project', { id, error: String(err) });
    return null;
  }
}

/**
 * Delete a project from local storage.
 */
export function deleteProject(id: string): boolean {
  if (typeof window === 'undefined') return false;

  try {
    // Remove from index
    const index = listProjects().filter((p) => p.id !== id);
    localStorage.setItem(INDEX_KEY, JSON.stringify(index));

    // Remove actual data
    localStorage.removeItem(`${PROJECT_PREFIX}${id}`);
    log.info('Project deleted', { id });
    return true;
  } catch (err) {
    log.error('Failed to delete project', { id, error: String(err) });
    return false;
  }
}
