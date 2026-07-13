'use client';

import { useState } from 'react';
import { useProjectStore } from '@/store/useProjectStore';

const TEMPLATES = {
  base: [
    { id: 'fade', name: 'Fade', desc: 'Opacity transition', icon: '◐' },
    { id: 'zoom', name: 'Zoom', desc: 'Scale transform', icon: '⊕' },
    { id: 'slide', name: 'Slide', desc: 'Positional movement', icon: '→' },
    { id: 'bounce', name: 'Bounce', desc: 'Overshoot bounce', icon: '↕' },
  ],
  typography: [
    { id: 'kinetic-typography', name: 'Kinetic', desc: 'Dynamic text', icon: 'Aa' },
    { id: 'word-highlight', name: 'Highlight', desc: 'Word emphasis', icon: '▬' },
    { id: 'subtitle-pop', name: 'Pop', desc: 'Subtitle reveal', icon: '✦' },
  ],
  advanced: [
    { id: 'cinematic-intro', name: 'Cinematic', desc: 'Film opening', icon: '◀' },
    { id: 'outro-template', name: 'Outro', desc: 'Closing sequence', icon: '■' },
    { id: 'emoji-reaction', name: 'Emoji', desc: 'Emoji animations', icon: '☺' },
  ],
};

type Cat = keyof typeof TEMPLATES;

const CAT_LABELS: Record<Cat, string> = {
  base: 'Base',
  typography: 'Typography',
  advanced: 'Advanced',
};

export function TemplateGallery() {
  const project = useProjectStore();
  const [cat, setCat] = useState<Cat>('base');
  const selected = new Set(project.selectedTemplates);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-muted)' }}>
        {(Object.keys(TEMPLATES) as Cat[]).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className="flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all"
            style={{
              background: cat === c ? 'var(--bg-alt)' : 'transparent',
              color: cat === c ? 'var(--accent)' : 'var(--fg-muted)',
              boxShadow: cat === c ? 'var(--shadow-sm)' : 'none',
              border: cat === c ? '1px solid var(--border)' : '1px solid transparent',
            }}
          >
            {CAT_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {TEMPLATES[cat].map((t) => {
          const sel = selected.has(t.id);
          return (
            <button
              key={t.id}
              onClick={() => sel ? project.removeTemplate(t.id) : project.addTemplate(t.id)}
              className="group p-3 rounded-xl text-left transition-all"
              style={{
                background: sel ? 'var(--accent-soft)' : 'var(--bg-muted)',
                border: `1px solid ${sel ? 'var(--accent)' : 'var(--border)'}`,
                boxShadow: sel ? '0 0 0 1px var(--accent-glow)' : 'none',
              }}
              onMouseEnter={(e) => { if (!sel) { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.background = 'var(--bg-hover)'; }}}
              onMouseLeave={(e) => { if (!sel) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-muted)'; }}}
            >
              <div className="flex items-start gap-2.5">
                <div className="h-8 w-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ background: sel ? 'var(--accent)' : 'var(--bg-alt)', color: sel ? 'white' : 'var(--fg-muted)', border: `1px solid ${sel ? 'var(--accent)' : 'var(--border)'}` }}>
                  {t.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: sel ? 'var(--accent)' : 'var(--fg)' }}>{t.name}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--fg-faint)' }}>{t.desc}</p>
                </div>
              </div>
              {sel && (
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
                  <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>Selected</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between px-1">
        <p className="text-xs" style={{ color: 'var(--fg-faint)' }}>
          {selected.size === 0 ? 'None selected — AI will choose' : `${selected.size} template${selected.size !== 1 ? 's' : ''} selected`}
        </p>
        {selected.size > 0 && (
          <button
            onClick={() => { selected.forEach((id) => project.removeTemplate(id)); }}
            className="text-xs font-medium transition-colors"
            style={{ color: 'var(--fg-muted)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--error)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--fg-muted)'; }}
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}
