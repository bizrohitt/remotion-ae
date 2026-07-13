'use client';

import { useProjectStore } from '@/store/useProjectStore';

const TEMPLATES = [
  { id: 'subtitle-pop', name: 'Pop', desc: 'Bouncy pop-in', icon: '✦' },
  { id: 'word-highlight', name: 'Highlight', desc: 'Word-by-word', icon: '▬' },
  { id: 'kinetic-typography', name: 'Kinetic', desc: 'Animated type', icon: 'Aa' },
];

const SIZES = [24, 28, 32, 36, 40, 48, 56, 64];
const FONTS = ['Inter, sans-serif', 'system-ui, sans-serif', 'Georgia, serif', 'monospace'];

export function SubtitleSettings() {
  const project = useProjectStore();
  const { fontSize, fontFamily, textColor, bgColor, bgOpacity } = project.subtitleSettings;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: 'var(--fg-faint)' }}>Animation Style</label>
        <div className="space-y-1.5">
          {TEMPLATES.map((t) => {
            const active = project.selectedTemplates.includes(t.id);
            return (
              <button
                key={t.id}
                onClick={() => project.addTemplate(t.id)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all"
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--bg-muted)',
                  color: active ? 'var(--accent)' : 'var(--fg-muted)',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                  boxShadow: active ? '0 0 0 1px var(--accent-glow)' : 'none',
                }}
                onMouseEnter={(e) => { if (!active) { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.background = 'var(--bg-hover)'; }}}
                onMouseLeave={(e) => { if (!active) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-muted)'; }}}
              >
                <span className="text-xs opacity-60">{t.icon}</span>
                <span className="font-medium">{t.name}</span>
                <span className="text-xs ml-auto" style={{ color: 'var(--fg-faint)' }}>{t.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: 'var(--fg-faint)' }}>Font Size</label>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => project.updateSubtitleSettings({ fontSize: s })}
              className="h-9 min-w-[2.25rem] rounded-lg text-xs font-medium tabular-nums transition-all"
              style={{
                background: fontSize === s ? 'var(--accent)' : 'var(--bg-muted)',
                color: fontSize === s ? 'white' : 'var(--fg-muted)',
                border: `1px solid ${fontSize === s ? 'var(--accent)' : 'var(--border)'}`,
                boxShadow: fontSize === s ? '0 2px 8px var(--accent-glow)' : 'none',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="sub-font" className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: 'var(--fg-faint)' }}>Font Family</label>
        <select
          id="sub-font"
          value={fontFamily}
          onChange={(e) => project.updateSubtitleSettings({ fontFamily: e.target.value })}
          className="w-full px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer"
          style={{ background: 'var(--bg-muted)', color: 'var(--fg)', border: '1px solid var(--border)' }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--border-focus)'; e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-glow)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
        >
          {FONTS.map((f) => <option key={f} value={f}>{f.split(',')[0]}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="sub-color" className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: 'var(--fg-faint)' }}>Text Color</label>
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
            <input id="sub-color" type="color" value={textColor} onChange={(e) => project.updateSubtitleSettings({ textColor: e.target.value })} className="h-8 w-8 rounded-lg cursor-pointer border-0" style={{ border: 'none' }} />
            <span className="text-xs font-mono" style={{ color: 'var(--fg-faint)' }}>{textColor}</span>
          </div>
        </div>
        <div>
          <label htmlFor="sub-bg" className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: 'var(--fg-faint)' }}>Background</label>
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
            <input id="sub-bg" type="color" value={bgColor} onChange={(e) => project.updateSubtitleSettings({ bgColor: e.target.value })} className="h-8 w-8 rounded-lg cursor-pointer border-0" style={{ border: 'none' }} />
            <span className="text-xs font-mono" style={{ color: 'var(--fg-faint)' }}>{bgColor}</span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="sub-opacity" className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-faint)' }}>Background Opacity</label>
          <span className="text-xs font-mono font-medium tabular-nums px-2 py-0.5 rounded" style={{ background: 'var(--bg-muted)', color: 'var(--fg-muted)' }}>{bgOpacity}%</span>
        </div>
        <input
          id="sub-opacity"
          type="range"
          min={0}
          max={100}
          value={bgOpacity}
          onChange={(e) => project.updateSubtitleSettings({ bgOpacity: Number(e.target.value) })}
          className="w-full h-2 rounded-full appearance-none cursor-pointer"
          style={{ background: `linear-gradient(to right, var(--accent) ${bgOpacity}%, var(--bg-muted) ${bgOpacity}%)` }}
        />
      </div>
    </div>
  );
}
