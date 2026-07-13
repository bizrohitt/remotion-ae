'use client';

import { useState, useRef } from 'react';

export function SubtitleUploader({ onSubtitlesLoaded }: { onSubtitlesLoaded?: (content: string, format: 'srt' | 'vtt' | 'json') => void }) {
  const [drag, setDrag] = useState(false);
  const [loaded, setLoaded] = useState<{ name: string; format: string; cues: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  const detect = (f: string) => { const e = f.split('.').pop()?.toLowerCase(); return e === 'vtt' ? 'vtt' : e === 'json' ? 'json' : 'srt'; };

  const count = (c: string, fmt: string) => {
    if (fmt === 'json') { try { const p = JSON.parse(c); return Array.isArray(p) ? p.length : 0; } catch { return 0; } }
    return (c.match(/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/g) || []).length;
  };

  const handle = (file: File) => {
    setError(null);
    if (file.size > 1024 * 1024) { setError('Max 1MB'); return; }
    const fmt = detect(file.name);
    const reader = new FileReader();
    reader.onload = (e) => { const c = e.target?.result as string; setLoaded({ name: file.name, format: fmt, cues: count(c, fmt) }); onSubtitlesLoaded?.(c, fmt); };
    reader.onerror = () => setError('Read failed');
    reader.readAsText(file);
  };

  if (!loaded) {
    return (
      <div className="flex flex-col gap-2">
        <div
          onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) handle(e.dataTransfer.files[0]); }}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onClick={() => ref.current?.click()}
          onKeyDown={(e) => { if (e.key === 'Enter') ref.current?.click(); }}
          role="button"
          tabIndex={0}
          aria-label="Upload subtitle"
          className="group flex flex-col items-center justify-center p-8 rounded-xl cursor-pointer transition-all"
          style={{
            border: `2px dashed ${drag ? 'var(--success)' : 'var(--border)'}`,
            background: drag ? 'var(--success-soft)' : 'var(--bg-muted)',
            boxShadow: drag ? '0 0 0 4px var(--accent-glow)' : 'none',
          }}
          onMouseEnter={(e) => { if (!drag) { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.background = 'var(--bg-hover)'; }}}
          onMouseLeave={(e) => { if (!drag) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-muted)'; }}}
        >
          <div className="h-12 w-12 rounded-xl flex items-center justify-center mb-3 transition-all" style={{ background: drag ? 'var(--success)' : 'var(--bg-alt)', color: drag ? 'white' : 'var(--fg-faint)', border: `1px solid ${drag ? 'var(--success)' : 'var(--border)'}` }}>
            <span className="text-xl">{drag ? '↓' : '↑'}</span>
          </div>
          <p className="text-sm font-medium mb-1" style={{ color: drag ? 'var(--success)' : 'var(--fg)' }}>
            {drag ? 'Drop here' : 'Drop subtitle file'}
          </p>
          <p className="text-xs" style={{ color: 'var(--fg-faint)' }}>SRT, VTT, or JSON · Max 1MB</p>
          <input ref={ref} type="file" accept=".srt,.vtt,.json" onChange={(e) => { if (e.target.files?.[0]) handle(e.target.files[0]); }} className="hidden" />
        </div>
        {error && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs" style={{ background: 'var(--error-soft)', color: 'var(--error)' }}>
            <span>⚠</span> {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'var(--success-soft)', border: '1px solid color-mix(in srgb, var(--success) 30%, transparent)' }}>
        <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'var(--success)', color: 'white' }}>
          <span className="text-lg">✓</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate" style={{ color: 'var(--fg)' }}>{loaded.name}</p>
          <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>{loaded.format.toUpperCase()} · {loaded.cues} cue{loaded.cues !== 1 ? 's' : ''}</p>
        </div>
      </div>
      <button
        onClick={() => setLoaded(null)}
        className="self-start px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
        style={{ background: 'var(--bg-muted)', color: 'var(--fg-muted)', border: '1px solid var(--border)' }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--error)'; e.currentTarget.style.borderColor = 'var(--error)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-muted)'; e.currentTarget.style.color = 'var(--fg-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
      >
        Remove
      </button>
    </div>
  );
}
