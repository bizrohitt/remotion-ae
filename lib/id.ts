/**
 * Collision-resistant id generation. No external deps.
 *
 * Uses crypto.randomUUID when available (Node 19+, modern browsers),
 * with a safe fallback. Always returns a string safe for filenames and
 * JSON keys (alphanumeric + dashes).
 */
export function uid(prefix = ''): string {
  let id: string;
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    id = crypto.randomUUID();
  } else {
    // Fallback: timestamp + random. Good enough for local-first single-user.
    id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  return prefix ? `${prefix}_${id}` : id;
}

/**
 * Build a filesystem-safe slug from arbitrary text (e.g. a prompt title).
 * Lowercases, strips accents-free punctuation, collapses spaces to dashes.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'untitled';
}
