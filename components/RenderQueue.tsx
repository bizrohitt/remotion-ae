'use client';

import { useMemo } from 'react';
import type { RenderTask } from '@/modules/render/types';

export function RenderQueue({ tasks = [], maxItems = 10 }: { tasks?: RenderTask[]; onRefresh?: () => void; maxItems?: number }) {
  const stats = useMemo(() => ({
    queued: tasks.filter((t) => !t.startedAt).length,
    active: tasks.filter((t) => t.isActive).length,
    done: tasks.filter((t) => t.success === true).length,
    failed: tasks.filter((t) => t.success === false).length,
  }), [tasks]);

  const items = tasks.slice(0, maxItems);
  const fmt = (d: string) => { const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000); return m < 1 ? 'now' : m < 60 ? `${m}m` : `${Math.floor(m / 60)}h`; };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {([
          ['Queued', stats.queued, 'var(--warning)', '○'],
          ['Active', stats.active, 'var(--accent)', '●'],
          ['Done', stats.done, 'var(--success)', '✓'],
          ['Failed', stats.failed, 'var(--error)', '✕'],
        ] as const).map(([label, count, color, icon]) => (
          <div key={label} className="flex items-center gap-2.5 p-2.5 rounded-xl" style={{ background: `color-mix(in srgb, ${color} 8%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 15%, transparent)` }}>
            <span className="text-sm" style={{ color }}>{icon}</span>
            <div>
              <div className="text-sm font-bold tabular-nums" style={{ color }}>{count}</div>
              <div className="text-xs" style={{ color: 'var(--fg-faint)' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 rounded-xl" style={{ background: 'var(--bg-muted)', border: '1px dashed var(--border)' }}>
          <span className="text-2xl mb-2 opacity-20">↗</span>
          <p className="text-sm" style={{ color: 'var(--fg-faint)' }}>No renders yet</p>
        </div>
      ) : (
        <div className="space-y-1.5 max-h-80 overflow-y-auto">
          {items.map((t) => {
            const color = t.isActive ? 'var(--accent)' : t.success === true ? 'var(--success)' : t.success === false ? 'var(--error)' : 'var(--fg-faint)';
            return (
              <div key={t.jobId} className="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-[var(--bg-hover)]" style={{ background: `color-mix(in srgb, ${color} 5%, transparent)` }}>
                <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>
                  {t.isActive ? '●' : t.success === true ? '✓' : t.success === false ? '✕' : '○'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--fg)' }}>{t.scene.meta.title}</p>
                  <p className="text-xs" style={{ color: 'var(--fg-faint)' }}>{t.queuedAt && fmt(t.queuedAt)}{t.durationMs && ` · ${(t.durationMs / 1000).toFixed(1)}s`}</p>
                </div>
                {t.lastProgress?.progress != null && (
                  <span className="text-xs font-mono font-medium tabular-nums" style={{ color: 'var(--fg-muted)' }}>{t.lastProgress.progress}%</span>
                )}
              </div>
            );
          })}
          {tasks.length > maxItems && (
            <p className="text-xs text-center py-2" style={{ color: 'var(--fg-faint)' }}>+{tasks.length - maxItems} more</p>
          )}
        </div>
      )}
    </div>
  );
}
