'use client';

import { useState, useRef } from 'react';
import { useGenerate } from '@/hooks/useGenerate';

export function PromptInput() {
  const [prompt, setPrompt] = useState('');
  const [autoSave, setAutoSave] = useState(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { generate, isLoading, error, message } = useGenerate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    try { await generate(prompt, { autoSave }); } catch (err) { console.error('Generation failed:', err); }
  };

  const pct = Math.round((prompt.length / 500) * 100);
  const isNearLimit = pct > 80;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="relative">
        <label htmlFor="prompt" className="sr-only">Animation prompt</label>
        <textarea
          id="prompt"
          ref={inputRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value.slice(0, 500))}
          placeholder="e.g., 'Create a YouTube intro with kinetic typography showing React.js'"
          rows={4}
          disabled={isLoading}
          className="w-full px-4 py-3 rounded-xl text-sm resize-y transition-all font-mono leading-relaxed"
          style={{
            background: 'var(--bg-muted)',
            color: 'var(--fg)',
            border: '1px solid var(--border)',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--border-focus)'; e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-glow)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <div className="h-1 w-12 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(pct, 100)}%`, background: isNearLimit ? 'var(--warning)' : 'var(--accent)' }} />
          </div>
          <span className="text-xs tabular-nums" style={{ color: isNearLimit ? 'var(--warning)' : 'var(--fg-faint)' }}>
            {prompt.length}/500
          </span>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm animate-fade-in" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid color-mix(in srgb, var(--accent) 20%, transparent)' }} role="status">
          <span className="h-2 w-2 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
          {message}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm animate-fade-in" style={{ background: 'var(--error-soft)', color: 'var(--error)', border: '1px solid color-mix(in srgb, var(--error) 20%, transparent)' }} role="alert">
          <span>⚠</span>
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 cursor-pointer text-sm select-none" style={{ color: 'var(--fg-muted)' }}>
          <div className="relative">
            <input type="checkbox" checked={autoSave} onChange={(e) => setAutoSave(e.target.checked)} disabled={isLoading} className="peer sr-only" />
            <div className="h-4 w-4 rounded border transition-colors peer-checked:bg-[var(--accent)] peer-checked:border-[var(--accent)]" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-muted)' }} />
            <svg className="absolute inset-0 h-4 w-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
          </div>
          Auto-save
        </label>

        <div className="flex gap-2 ml-auto">
          <button
            type="button"
            onClick={() => { setPrompt(''); inputRef.current?.focus(); }}
            disabled={isLoading || !prompt}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{
              background: 'var(--bg-muted)',
              color: 'var(--fg-alt)',
              border: '1px solid var(--border)',
              opacity: isLoading || !prompt ? 0.5 : 1,
              cursor: isLoading || !prompt ? 'not-allowed' : 'pointer',
            }}
            onMouseEnter={(e) => { if (!e.currentTarget.disabled) { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
          >
            Clear
          </button>
          <button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            className="px-5 py-2 rounded-xl text-sm font-medium text-white transition-all"
            style={{
              background: isLoading ? 'var(--fg-muted)' : 'var(--accent)',
              opacity: !prompt.trim() || isLoading ? 0.7 : 1,
              cursor: !prompt.trim() || isLoading ? 'not-allowed' : 'pointer',
              boxShadow: !isLoading && prompt.trim() ? '0 2px 8px var(--accent-glow)' : 'none',
            }}
            onMouseEnter={(e) => { if (!e.currentTarget.disabled) { e.currentTarget.style.background = 'var(--accent-hover)'; e.currentTarget.style.boxShadow = '0 4px 12px var(--accent-glow)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}}
            onMouseLeave={(e) => { e.currentTarget.style.background = isLoading ? 'var(--fg-muted)' : 'var(--accent)'; e.currentTarget.style.boxShadow = !isLoading && prompt.trim() ? '0 2px 8px var(--accent-glow)' : 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin-slow" />
                Generating…
              </span>
            ) : (
              'Generate'
            )}
          </button>
        </div>
      </div>

      <div className="rounded-xl p-4" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider mb-2.5" style={{ color: 'var(--fg-faint)' }}>Tips</p>
        <ul className="grid grid-cols-1 gap-1.5">
          {[
            'Mention template types (fade, zoom, kinetic typography)',
            'Include text, colors, timing details',
            'Specify duration in seconds or frames',
          ].map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--fg-muted)' }}>
              <span className="mt-0.5 h-1 w-1 rounded-full flex-shrink-0" style={{ background: 'var(--accent)' }} />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </form>
  );
}
