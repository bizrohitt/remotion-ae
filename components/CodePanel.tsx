'use client';

import { useState, useMemo, useCallback } from 'react';
import { useProjectStore } from '@/store/useProjectStore';

export function CodePanel({ maxHeight = '500px' }: { maxHeight?: string }) {
  const project = useProjectStore();
  const [copied, setCopied] = useState(false);
  const json = project.getJSON();
  const lineCount = useMemo(() => json.split('\n').length, [json]);

  const handleCopy = useCallback(async () => {
    try { await navigator.clipboard.writeText(json); } catch {
      const t = document.createElement('textarea'); t.value = json; document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t);
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }, [json]);

  const handleDownload = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = `${project.title || 'scene'}.json`; a.click();
  };

  const highlight = (line: string, idx: number) => {
    const tokens: { text: string; color?: string }[] = [];
    let r = line;
    while (r.length > 0) {
      const ws = r.match(/^(\s+)/); if (ws) { tokens.push({ text: ws[1] }); r = r.slice(ws[1].length); continue; }
      const str = r.match(/^("([^"\\]|\\.)*")/); if (str) { const a = r.slice(str[1].length); tokens.push({ text: str[1], color: /^\s*:/.test(a) ? 'var(--accent)' : 'var(--success)' }); r = a; continue; }
      const num = r.match(/^(-?\d+\.?\d*)/); if (num) { tokens.push({ text: num[1], color: 'var(--warning)' }); r = r.slice(num[1].length); continue; }
      const bl = r.match(/^(true|false|null)/); if (bl) { tokens.push({ text: bl[1], color: bl[1] === 'null' ? 'var(--error)' : 'var(--accent-hover)' }); r = r.slice(bl[1].length); continue; }
      tokens.push({ text: r[0], color: 'var(--fg-faint)' }); r = r.slice(1);
    }
    return (
      <div key={idx} className="hover:bg-[var(--bg-hover)] rounded-sm transition-colors">
        <span className="select-none inline-block w-7 text-right text-xs mr-3" style={{ color: 'var(--fg-faint)' }}>{idx + 1}</span>
        {tokens.map((t, i) => <span key={i} style={t.color ? { color: t.color } : undefined}>{t.text}</span>)}
      </div>
    );
  };

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>Scene JSON</span>
          <span className="text-xs font-mono" style={{ color: 'var(--fg-faint)' }}>{lineCount} lines</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={handleCopy} className="px-2 py-1 rounded-md text-xs font-medium transition-colors" style={{ color: 'var(--accent)' }}>{copied ? '✓ Copied' : 'Copy'}</button>
          <button onClick={handleDownload} className="px-2 py-1 rounded-md text-xs font-medium transition-colors" style={{ color: 'var(--accent)' }}>Download</button>
        </div>
      </div>
      <div className="overflow-y-auto p-4 font-mono text-sm leading-relaxed" style={{ background: 'var(--bg-muted)', maxHeight, minHeight: '150px' }}>
        <pre className="whitespace-pre-wrap break-words">{json.split('\n').map((l, i) => highlight(l, i))}</pre>
      </div>
      <div className="px-4 py-2 text-xs" style={{ borderTop: '1px solid var(--border)', color: project.isDirty ? 'var(--warning)' : 'var(--success)' }}>
        {project.isDirty ? '● Unsaved' : '✓ Saved'}
      </div>
    </div>
  );
}
