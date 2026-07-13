'use client';

import { useState, useRef, useCallback } from 'react';
import { useProjectStore } from '@/store/useProjectStore';

export function PreviewPlayer({ aspectRatio = '16/9', showControls = true }: { aspectRatio?: string; showControls?: boolean }) {
  const project = useProjectStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [showSubs, setShowSubs] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const toggleFullscreen = useCallback(async () => {
    if (!ref.current) return;
    try {
      if (!document.fullscreenElement) { await ref.current.requestFullscreen(); setIsFullscreen(true); }
      else { await document.exitFullscreen(); setIsFullscreen(false); }
    } catch { setIsFullscreen(!isFullscreen); }
  }, [isFullscreen]);

  if (!project.scene) {
    return (
      <div className="flex flex-col items-center justify-center py-16 rounded-2xl" style={{ background: 'var(--bg-muted)', border: '2px dashed var(--border)' }}>
        <div className="h-16 w-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'var(--accent-soft)' }}>
          <span className="text-3xl opacity-40">▶</span>
        </div>
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--fg)' }}>No scene to preview</p>
        <p className="text-xs" style={{ color: 'var(--fg-faint)' }}>Generate a scene from the Compose tab</p>
      </div>
    );
  }

  const scene = project.scene;
  const current = scene.scenes[sceneIdx] ?? scene.scenes[0];
  const hasSubs = current.subtitles && current.subtitles.length > 0;

  return (
    <div className="flex flex-col gap-3">
      <div ref={ref} className={`rounded-2xl overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`} style={{ aspectRatio: isFullscreen ? undefined : aspectRatio, border: isFullscreen ? 'none' : '1px solid var(--border)', boxShadow: 'var(--shadow-lg)' }}>
        <div className="relative w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--bg-muted) 0%, var(--bg-alt) 100%)' }}>
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, var(--fg) 1px, transparent 0)', backgroundSize: '24px 24px' }} />

          <div className="relative text-center z-10">
            <div className="h-20 w-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent-soft)', boxShadow: '0 0 40px var(--accent-glow)' }}>
              <span className="text-4xl" style={{ color: 'var(--accent)' }}>▶</span>
            </div>
            <p className="text-base font-semibold mb-1" style={{ color: 'var(--fg)' }}>{scene.meta.title}</p>
            <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>{scene.meta.width}×{scene.meta.height} @ {scene.meta.fps}fps</p>
            {hasSubs && (
              <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full text-xs" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                <span className="h-1 w-1 rounded-full" style={{ background: 'var(--accent)' }} />
                {current.subtitles!.length} subtitles
              </div>
            )}
          </div>

          {showControls && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-all duration-200" style={{ background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)' }}>
              <button className="h-16 w-16 rounded-full flex items-center justify-center text-white transition-transform hover:scale-110" style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }} aria-label="Play">
                <span className="ml-1 text-xl" style={{ color: 'var(--fg)' }}>▶</span>
              </button>
            </div>
          )}

          <button onClick={toggleFullscreen} className="absolute top-3 right-3 p-2 rounded-xl text-xs transition-all hover:scale-105" style={{ background: 'rgba(0,0,0,0.5)', color: 'white', backdropFilter: 'blur(8px)' }} aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
            {isFullscreen ? '✕' : '⛶'}
          </button>
        </div>
      </div>

      {showControls && (
        <div className="flex items-center gap-4 p-3.5 rounded-xl" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
          {scene.scenes.length > 1 && (
            <div className="flex items-center gap-2">
              <label htmlFor="scene-select" className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>Scene</label>
              <select
                id="scene-select"
                value={sceneIdx}
                onChange={(e) => setSceneIdx(Number(e.target.value))}
                className="px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
                style={{ background: 'var(--bg-muted)', color: 'var(--fg)', border: '1px solid var(--border)' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--border-focus)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
              >
                {scene.scenes.map((s, i) => <option key={i} value={i}>{s.id || `Scene ${i + 1}`}</option>)}
              </select>
            </div>
          )}

          <div className="ml-auto flex items-center gap-3">
            <div className="text-xs tabular-nums px-2.5 py-1 rounded-lg" style={{ background: 'var(--bg-muted)', color: 'var(--fg-muted)' }}>
              {current.durationFrames}f · ~{Math.round(current.durationFrames / (scene.meta.fps || 30))}s
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
              <button className="h-7 w-7 rounded-md flex items-center justify-center text-sm transition-colors hover:bg-[var(--bg-hover)]" style={{ color: 'var(--fg-muted)' }} aria-label="Play">▶</button>
              <button className="h-7 w-7 rounded-md flex items-center justify-center text-sm transition-colors hover:bg-[var(--bg-hover)]" style={{ color: 'var(--fg-muted)' }} aria-label="Pause">⏸</button>
            </div>

            {hasSubs && (
              <button
                onClick={() => setShowSubs(!showSubs)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: showSubs ? 'var(--accent-soft)' : 'var(--bg-muted)',
                  color: showSubs ? 'var(--accent)' : 'var(--fg-muted)',
                  border: `1px solid ${showSubs ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                Subtitles
              </button>
            )}
          </div>
        </div>
      )}

      {hasSubs && showSubs && (
        <div className="p-4 rounded-xl animate-fade-in" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--fg-faint)' }}>Cues ({current.subtitles!.length})</h3>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {current.subtitles!.map((cue, i) => {
              const fps = scene.meta.fps || 30;
              return (
                <div key={i} className="p-3 rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ background: 'var(--bg-muted)' }}>
                  <p className="text-xs font-mono mb-1" style={{ color: 'var(--accent)' }}>{(cue.startFrame / fps).toFixed(1)}s – {(cue.endFrame / fps).toFixed(1)}s</p>
                  <p className="text-sm" style={{ color: 'var(--fg)' }}>{cue.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
