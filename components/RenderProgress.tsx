'use client';

import { useEffect, useState } from 'react';
import type { RenderProgress as RenderProgressType } from '@/modules/render/types';

const STAGES: Record<string, { label: string; icon: string }> = {
  queued: { label: 'Queued', icon: '○' },
  initializing: { label: 'Initializing', icon: '◎' },
  compiling: { label: 'Compiling', icon: '◉' },
  rendering: { label: 'Rendering', icon: '●' },
  encoding: { label: 'Encoding', icon: '◆' },
  finalizing: { label: 'Finalizing', icon: '◇' },
  done: { label: 'Complete', icon: '✓' },
  error: { label: 'Failed', icon: '✕' },
};

export function RenderProgress({ progress, isActive, onCancel }: { progress: RenderProgressType | null; isActive: boolean; onCancel?: () => void }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isActive || !progress?.startedAt) { setElapsed(0); return; }
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - new Date(progress.startedAt!).getTime()) / 1000)), 1000);
    return () => clearInterval(t);
  }, [isActive, progress?.startedAt]);

  if (!progress) return (
    <div className="flex flex-col items-center justify-center py-8 rounded-xl" style={{ background: 'var(--bg-muted)', border: '1px dashed var(--border)' }}>
      <span className="text-2xl mb-2 opacity-20">↗</span>
      <p className="text-sm" style={{ color: 'var(--fg-faint)' }}>No render in progress</p>
    </div>
  );

  const done = progress.stage === 'done' || progress.stage === 'error';
  const err = progress.stage === 'error';
  const stage = STAGES[progress.stage] || STAGES.queued;
  const fmt = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60; return h > 0 ? `${h}h ${m}m` : m > 0 ? `${m}m ${sec}s` : `${sec}s`; };

  return (
    <div className="rounded-xl p-5" style={{ background: err ? 'var(--error-soft)' : 'var(--accent-soft)', border: `1px solid ${err ? 'color-mix(in srgb, var(--error) 30%, transparent)' : 'color-mix(in srgb, var(--accent) 30%, transparent)'}` }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center text-lg" style={{ background: err ? 'var(--error)' : 'var(--accent)', color: 'white' }}>
            {stage.icon}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{stage.label}</p>
            <p className="text-xs font-mono" style={{ color: 'var(--fg-faint)' }}>{progress.jobId}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums" style={{ color: err ? 'var(--error)' : 'var(--accent)' }}>{progress.progress}%</p>
          <p className="text-xs tabular-nums" style={{ color: 'var(--fg-faint)' }}>{fmt(elapsed)}</p>
        </div>
      </div>

      <div className="h-2 rounded-full overflow-hidden mb-3" style={{ background: 'var(--bg-muted)' }} role="progressbar" aria-valuenow={progress.progress} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${Math.min(progress.progress, 100)}%`,
            background: err ? 'var(--error)' : 'var(--gradient)',
            boxShadow: err ? '0 0 12px var(--error)' : '0 0 12px var(--accent-glow)',
          }}
        />
      </div>

      <p className="text-xs mb-3" style={{ color: 'var(--fg-muted)' }}>{progress.message}</p>

      {progress.error && (
        <div className="flex items-start gap-2 p-3 rounded-lg mb-3 text-xs" style={{ background: 'var(--error-soft)', border: '1px solid color-mix(in srgb, var(--error) 20%, transparent)', color: 'var(--error)' }}>
          <span className="mt-0.5">⚠</span>
          <div>
            <strong>{progress.error.code}</strong>
            <p className="mt-0.5">{progress.error.message}</p>
          </div>
        </div>
      )}

      {done && (
        <div className="flex items-center gap-4 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
          {progress.durationMs && (
            <div className="text-xs">
              <span style={{ color: 'var(--fg-faint)' }}>Duration </span>
              <span className="font-medium tabular-nums" style={{ color: 'var(--fg)' }}>{fmt(Math.floor(progress.durationMs / 1000))}</span>
            </div>
          )}
          {progress.fileSizeBytes && (
            <div className="text-xs">
              <span style={{ color: 'var(--fg-faint)' }}>Size </span>
              <span className="font-medium tabular-nums" style={{ color: 'var(--fg)' }}>{(progress.fileSizeBytes / 1024 / 1024).toFixed(1)} MB</span>
            </div>
          )}
        </div>
      )}

      {!done && (
        <button
          onClick={onCancel}
          className="w-full py-2 rounded-xl text-xs font-medium transition-all"
          style={{ background: 'var(--bg-muted)', color: 'var(--fg-alt)', border: '1px solid var(--border)' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
        >
          Cancel Render
        </button>
      )}
      {done && !err && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <span className="h-2 w-2 rounded-full" style={{ background: 'var(--success)' }} />
          <p className="text-xs font-medium" style={{ color: 'var(--success)' }}>Render complete</p>
        </div>
      )}
    </div>
  );
}
