'use client';

import { useState } from 'react';
import { useProjectStore } from '@/store/useProjectStore';

export function SubtitlePreview() {
  const project = useProjectStore();
  const scene = project.scene;
  const [idx, setIdx] = useState(0);

  if (!scene || !scene.scenes.length) return <p className="text-sm text-center py-8" style={{ color: 'var(--fg-faint)' }}>No scene loaded.</p>;

  const cues = scene.scenes.flatMap((s) => s.subtitles ?? []);
  if (!cues.length) return <p className="text-sm text-center py-8" style={{ color: 'var(--fg-faint)' }}>No subtitles yet.</p>;

  const i = Math.min(idx, cues.length - 1);
  const cue = cues[i];
  const fps = scene.meta.fps || 30;

  return (
    <div className="space-y-3">
      <div className="p-4 rounded-lg" style={{ background: 'var(--bg-muted)' }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>{i + 1}/{cues.length}</span>
        </div>
        <p className="text-base font-medium text-center" style={{ color: 'var(--fg)' }}>{cue.text}</p>
        {cue.words && cue.words.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1 mt-2">
            {cue.words.map((w, j) => <span key={j} className="px-1.5 py-0.5 rounded text-xs" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{w.text}</span>)}
          </div>
        )}
        <p className="text-xs text-center mt-2" style={{ color: 'var(--fg-faint)' }}>{(cue.startFrame / fps).toFixed(1)}s → {(cue.endFrame / fps).toFixed(1)}s</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setIdx(Math.max(0, i - 1))} disabled={i === 0} className="flex-1 py-1.5 rounded-lg text-xs font-medium disabled:opacity-40" style={{ background: 'var(--bg-muted)', color: 'var(--fg-muted)', border: '1px solid var(--border)' }}>Previous</button>
        <button onClick={() => setIdx(Math.min(cues.length - 1, i + 1))} disabled={i >= cues.length - 1} className="flex-1 py-1.5 rounded-lg text-xs font-medium disabled:opacity-40" style={{ background: 'var(--bg-muted)', color: 'var(--fg-muted)', border: '1px solid var(--border)' }}>Next</button>
      </div>

      <div className="max-h-60 overflow-y-auto rounded-lg" style={{ border: '1px solid var(--border)' }}>
        {cues.map((c, j) => (
          <button key={j} onClick={() => setIdx(j)} className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors" style={{ background: j === i ? 'var(--accent-soft)' : 'transparent', color: j === i ? 'var(--accent)' : 'var(--fg-muted)', borderBottom: '1px solid var(--border)' }}>
            <span className="w-5 text-xs" style={{ color: 'var(--fg-faint)' }}>{j + 1}</span>
            <span className="flex-1 truncate">{c.text}</span>
            <span className="text-xs" style={{ color: 'var(--fg-faint)' }}>{(c.startFrame / fps).toFixed(1)}s</span>
          </button>
        ))}
      </div>
    </div>
  );
}
